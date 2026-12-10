/** Versioned authoring boundary. Schema version is not a gameplay/ranking rules version. */
export const LEVEL_SCHEMA_VERSION = 1;
export const LEVEL_OBJECT_TYPES = Object.freeze(['WoodenBlock','LeafPlatform','BranchPlatform','MushroomBouncePad','MovingMushroom','Spring','WindFan','SporeDraft','RotatingGear','MovingPlatform','ConveyorBelt','Pulley','PressureSwitch','MovingDoor','FallingRock','CrystalObstacle','FloatingBubble','GravitySwitch','AntCarrier','BeetleObstacle','DragonflyWindZone','AutomaticAnchor','SpikeTrap','TeleportPortal','ElectricTrap','PatrolBee']);
export const LEVEL_FAILURE_CONDITIONS = Object.freeze(['timeout','floor','hazard','rock','order']);
const bodyTypes = ['Fly','GoldenFly','FallingRock','Counterweight'];
const ropeTypes = ['distance','elastic','fragile'];
const difficulties = ['Easy','Normal','Hard','Expert','Master','Final Challenge'];
const point = value => Array.isArray(value) && value.length === 2 && value.every(Number.isFinite);
const id = value => typeof value === 'string' && value.length > 0 && value.length <= 80;
const fail = message => { throw new TypeError('Spider level: ' + message); };

function finiteTree(value, ancestors = new Set()) {
  if (typeof value === 'number' && !Number.isFinite(value)) fail('all numeric values must be finite');
  if (!value || typeof value !== 'object') return;
  if (ancestors.has(value)) fail('cyclic level data is not supported');
  ancestors.add(value);
  for (const child of Object.values(value)) finiteTree(child, ancestors);
  ancestors.delete(value);
}

/** Add metadata to a detached clone of legacy authored data; never rewrite source assets. */
export function normalizeLegacyLevel(source) {
  if (!source || typeof source !== 'object' || Array.isArray(source)) fail('expected a level object');
  finiteTree(source);
  if (source.schemaVersion !== undefined) validateLevel(source);
  const spec = structuredClone(source);
  spec.schemaVersion ??= LEVEL_SCHEMA_VERSION;
  spec.chapter ??= spec.world;
  spec.timeLimit ??= spec.roundSeconds;
  spec.difficulty ??= spec.id === 50 ? 'Final Challenge' : difficulties[spec.world - 1];
  spec.winCondition ??= 'all-prey-caught';
  spec.failConditions ??= [...LEVEL_FAILURE_CONDITIONS];
  validateLevel(spec);
  return spec;
}

/** Accept legacy files as well as schema-v1 snapshots; unsupported semantics fail closed. */
export function validateLevel(spec) {
  if (!spec || typeof spec !== 'object' || Array.isArray(spec)) fail('expected a level object');
  finiteTree(spec);
  if (!Number.isInteger(spec.id) || spec.id < 1 || spec.id > 50) fail('ID must be 1–50');
  if (spec.schemaVersion !== undefined && spec.schemaVersion !== LEVEL_SCHEMA_VERSION) fail('unsupported schemaVersion');
  if (spec.schemaVersion === LEVEL_SCHEMA_VERSION) for (const key of ['chapter','difficulty','timeLimit','winCondition','failConditions']) if (spec[key] === undefined) fail('schema-v1 requires ' + key);
  if (spec.roundSeconds !== 20 || (spec.timeLimit !== undefined && spec.timeLimit !== spec.roundSeconds)) fail('timeLimit/roundSeconds must be 20 seconds');
  const chapter = Math.ceil(spec.id / 10);
  if (spec.world !== chapter || (spec.chapter !== undefined && spec.chapter !== chapter)) fail('chapter/world must match the level ID');
  if (spec.difficulty !== undefined && !difficulties.includes(spec.difficulty)) fail('unknown difficulty');
  if (spec.winCondition !== undefined && spec.winCondition !== 'all-prey-caught') fail('unsupported winCondition');
  if (spec.failConditions !== undefined && (!Array.isArray(spec.failConditions) || spec.failConditions.length !== LEVEL_FAILURE_CONDITIONS.length || new Set(spec.failConditions).size !== spec.failConditions.length || spec.failConditions.some(item => !LEVEL_FAILURE_CONDITIONS.includes(item)))) fail('unsupported failConditions');
  for (const key of ['bodies','targets','ropes','objects','stars']) if (!Array.isArray(spec[key])) fail(key + ' must be an array');
  if (!spec.bodies.length || !spec.targets.length || spec.stars.length !== 3) fail('need bodies, targets and exactly three stars');
  if (!spec.bodies.some(body => body.role !== 'weight')) fail('at least one prey is required');
  if (!point(spec.gravity) || spec.gravity.some(value => Math.abs(value) > 30)) fail('invalid gravity');

  const entities = [...spec.bodies,...spec.targets,...spec.objects,...spec.ropes], ids = new Set();
  for (const item of entities) {
    if (!item || !id(item.id) || ids.has(item.id)) fail('entity IDs must be nonempty, unique and at most 80 characters');
    ids.add(item.id);
  }
  for (const item of [...spec.bodies,...spec.targets,...spec.objects]) if (!point(item.position)) fail('invalid object position');
  for (const star of spec.stars) if (!point(star)) fail('invalid star position');
  // Deprecated preview aliases are informational. Editor geometry can change before refreshing them.
  for (const key of ['prey','target']) if (spec[key] !== undefined && !point(spec[key])) fail('invalid preview alias ' + key);
  const bodies = new Map(spec.bodies.map(body => [body.id,body]));
  const prey = spec.bodies.filter(body => body.role !== 'weight');
  for (const body of spec.bodies) {
    if (!bodyTypes.includes(body.type)) fail('unknown body type');
    if (body.role !== undefined && body.role !== 'weight') fail('unknown body role');
    if (['Counterweight','FallingRock'].includes(body.type) !== (body.role === 'weight')) fail('weight body type/role mismatch');
  }
  for (const rope of spec.ropes) if (!point(rope.anchor) || !bodies.has(rope.body) || !(rope.length > 0) || (rope.type !== undefined && !ropeTypes.includes(rope.type))) fail('invalid rope definition');
  for (const object of spec.objects) {
    if (!LEVEL_OBJECT_TYPES.includes(object.type)) fail('unknown interactive object: ' + object.type);
    if (object.ropeType !== undefined && !ropeTypes.includes(object.ropeType)) fail('unknown automatic rope type');
  }
  for (const item of entities) {
    for (const key of ['w','h','radius','length','stiffness','damping','boost','restitution','spin','speed','after','breakAfter','lift','linkX','linkY','range','rotation','openSpeed']) if (item[key] !== undefined && (!Number.isFinite(item[key]) || Math.abs(item[key]) > 150)) fail('invalid numeric property ' + key);
    for (const key of ['w','h','radius','length','stiffness','range']) if (item[key] !== undefined && item[key] <= 0) fail(key + ' must be positive');
    for (const key of ['force','velocity','offset','gravity']) if (item[key] !== undefined && (!point(item[key]) || item[key].some(value => Math.abs(value) > 40))) fail('invalid vector ' + key);
    if (item.motion !== undefined && (!item.motion || typeof item.motion !== 'object' || Array.isArray(item.motion) || Object.values(item.motion).some(value => !Number.isFinite(value) || Math.abs(value) > 12))) fail('invalid motion');
  }
  const objects = new Map(spec.objects.map(object => [object.id,object]));
  for (const object of spec.objects) {
    if(object.type==='TeleportPortal'){
      if(!(object.radius>0))fail('portal needs an explicit radius');
      if(object.pair===object.id||objects.get(object.pair)?.type!=='TeleportPortal')fail('portal pair must reference another portal');
      if(object.cooldownSeconds!==undefined&&(!Number.isFinite(object.cooldownSeconds)||object.cooldownSeconds<=0||object.cooldownSeconds>5))fail('invalid portal cooldown');
      if(object.exitOffset!==undefined&&(!point(object.exitOffset)||object.exitOffset.some(v=>Math.abs(v)>10)))fail('invalid portal exitOffset');
      if(object.velocityRotation!==undefined&&(!Number.isFinite(object.velocityRotation)||Math.abs(object.velocityRotation)>Math.PI*2))fail('invalid portal velocityRotation');
    }
    if(object.type==='ElectricTrap'){
      const period=object.period??3,active=object.activeSeconds??.6,warning=object.warningSeconds??.6;
      if(!Number.isFinite(period)||period<=0||period>20||!Number.isFinite(active)||active<1/60||!Number.isFinite(warning)||warning<.1||period-active-warning<1/60-1e-12)fail('electric trap needs warning>=0.1s, active>=1tick and safe>=1tick');
      if(object.phase!==undefined&&(!Number.isFinite(object.phase)||Math.abs(object.phase)>20))fail('invalid electric phase');
    }
    if(['SpikeTrap','ElectricTrap'].includes(object.type)&&(!(object.w>0)||!(object.h>0)||object.radius!==undefined))fail('trap collider must use explicit rectangular width/height');
    if(object.type==='PatrolBee'&&!(object.radius>0))fail('patrol bee needs an explicit circle radius');
    if(object.type==='PatrolBee'&&(!object.motion||!Math.hypot(object.motion.x??0,object.motion.y??0)||(object.motion.speed??1)<=0))fail('patrol bee needs deterministic motion');
    if (object.requires !== undefined && (!objects.has(object.requires) || object.requires === object.id)) fail('unknown/self activation source');
    if (object.activates !== undefined && (!Array.isArray(object.activates) || new Set(object.activates).size !== object.activates.length || object.activates.some(key => !objects.has(key) || key === object.id))) fail('unknown/duplicate/self activation target');
    if (object.linkWeight !== undefined && bodies.get(object.linkWeight)?.role !== 'weight') fail('unknown counterweight');
  }
  const visited = new Set(), active = new Set();
  function activationVisit(key) {
    if (active.has(key)) fail('cyclic activation links');
    if (visited.has(key)) return;
    active.add(key);
    const nextIds = new Set(objects.get(key).activates ?? []);
    for (const object of spec.objects) if (object.requires === key) nextIds.add(object.id);
    for (const next of nextIds) activationVisit(next);
    active.delete(key); visited.add(key);
  }
  for (const key of objects.keys()) activationVisit(key);
  if(spec.starWindows!==undefined){
    if(!Array.isArray(spec.starWindows)||spec.starWindows.length>3)fail('invalid timed star windows');
    const indices=new Set();
    for(const window of spec.starWindows){
      if(!window||!Number.isInteger(window.index)||window.index<0||window.index>2||indices.has(window.index))fail('timed star index must be unique0–2');
      indices.add(window.index);const from=window.from??0;
      if(!Number.isFinite(from)||from<0||!Number.isFinite(window.until)||window.until<=from||window.until>20)fail('invalid timed star interval');
    }
  }
  for (const target of spec.targets) if (target.accepts !== undefined && (!Array.isArray(target.accepts) || !target.accepts.length || target.accepts.some(key => !prey.some(body => body.id === key || body.type === key)))) fail('target accepts references unknown prey');
  if (spec.captureOrder !== undefined && (!Array.isArray(spec.captureOrder) || spec.captureOrder.length !== prey.length || new Set(spec.captureOrder).size !== prey.length || spec.captureOrder.some(key => !prey.some(body => body.id === key)))) fail('captureOrder must list every prey once');
  if (spec.optimalCuts !== undefined && (!Number.isInteger(spec.optimalCuts) || spec.optimalCuts < 0)) fail('optimalCuts must be a nonnegative integer');
  const autoRopes = new Set(spec.objects.filter(object => object.type === 'AutomaticAnchor').map(object => 'auto-' + object.id));
  for (const key of autoRopes) if (ids.has(key) || !id(key)) fail('generated rope ID conflicts with an authored entity');
  const ropes = new Set([...spec.ropes.map(rope => rope.id),...autoRopes]);
  if (spec.solution !== undefined) {
    if (!spec.solution || !Array.isArray(spec.solution.actions) || spec.solution.actions.length > 1200) fail('invalid reference solution');
    let previous = -1;
    const actions = new Set();
    for (const action of spec.solution.actions) {
      if (!action || !Number.isInteger(action.tick) || action.tick < previous || action.tick < 0 || action.tick >= 1200 || !['cut','pop'].includes(action.kind) || !id(action.id)) fail('invalid or unsorted reference input');
      if (Object.keys(action).some(key => !['tick','kind','id'].includes(key))) fail('unknown reference input field');
      if (action.kind === 'cut' ? !ropes.has(action.id) : objects.get(action.id)?.type !== 'FloatingBubble') fail('reference input has unknown target');
      const key = action.kind + ':' + action.id;
      if (actions.has(key)) fail('reference input repeats an irreversible action');
      actions.add(key); previous = action.tick;
    }
    if (spec.solution.durationTicks !== undefined && (!Number.isInteger(spec.solution.durationTicks) || spec.solution.durationTicks < 1 || spec.solution.durationTicks >= 1200 || spec.solution.durationTicks <= previous)) fail('invalid reference duration');
    if (spec.solution.verifiedStars !== undefined && (!Number.isInteger(spec.solution.verifiedStars) || spec.solution.verifiedStars < 0 || spec.solution.verifiedStars > 3)) fail('invalid verifiedStars');
  }
  return true;
}

/** Validate a complete chapter first, so an invalid import never partially updates the catalog. */
export function normalizeChapter(levels, chapter) {
  if (!Number.isInteger(chapter) || chapter < 1 || chapter > 5 || !Array.isArray(levels) || levels.length !== 10) fail('expected ten levels in a chapter');
  const normalized = levels.map(normalizeLegacyLevel);
  const expected = Array.from({length:10},(_,index)=>(chapter-1)*10+index+1);
  if (normalized.some((level,index) => level.id !== expected[index] || level.chapter !== chapter)) fail('chapter IDs must be contiguous, ordered and unique');
  return normalized;
}
