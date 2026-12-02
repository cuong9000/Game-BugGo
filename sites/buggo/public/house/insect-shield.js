import { BoxGeometry, CylinderGeometry, Group, Mesh, MeshBasicMaterial } from "./vendor.js";
import { SHIELD } from "../gameplay/insect-config.js";
import { TICK_RATE } from "../gameplay/round-state.js";

const rim = new CylinderGeometry(.27, .27, .053, 5).rotateX(Math.PI / 2);
const crackLine = new BoxGeometry(1, 1, 1);

export function makeInsectShield(gold) {
  const shield = new Group();
  shield.name = "insect-shield";
  shield.position.set(.09, .35, .73);
  shield.visible = false;
  const edge = new Mesh(rim, new MeshBasicMaterial({color: gold ? 0xcf8214 : 0x7593a2}));
  const face = new Mesh(rim, new MeshBasicMaterial({color: gold ? 0xffd253 : 0xbdebf7}));
  edge.scale.y = 1.1;
  face.scale.set(.79, .86, .58);
  face.position.z = .035;
  shield.add(edge, face);

  const rivetGeometry = new CylinderGeometry(.038, .038, .022, 8).rotateX(Math.PI / 2);
  const rivetColor = new MeshBasicMaterial({color: gold ? 0xfff3ad : 0xf1fcff});
  for (const x of [-.13,.13]) {
    const rivet = new Mesh(rivetGeometry, rivetColor);
    rivet.position.set(x,.105,.06);
    shield.add(rivet);
  }
  const crack = new Group();
  crack.name = "shield-crack";
  crack.visible = false;
  const dark = new MeshBasicMaterial({color: gold ? 0x81531e : 0x365c6c});
  for (const [x,y,angle] of [[-.055,.102,-.6],[.005,.026,.65],[.003,-.084,-.4]]) {
    const line = new Mesh(crackLine, dark);
    line.position.set(x,y,.063);
    line.scale.set(.024,.117,.013);
    line.rotation.z = angle;
    crack.add(line);
  }
  shield.add(crack);
  return shield;
}

export function paintInsectShield(shield, crack, target, time, reduced) {
  if (!shield) return;
  shield.visible = target.hasShield === true;
  if (!shield.visible) return;
  crack.visible = target.shieldHP < target.maxShieldHP;
  const age = (time - (target.shieldTime ?? -1)) * TICK_RATE;
  shield.rotation.z = !reduced && age >= 0 && age < SHIELD.shakeTicks
    ? Math.sin(age * .73) * .20 * (1 - age / SHIELD.shakeTicks) : 0;
}
