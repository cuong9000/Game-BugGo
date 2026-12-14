import { CylinderGeometry, Mesh, MeshBasicMaterial } from "./vendor.js";

function smooth(start, end, t) {
  const u = Math.max(0, Math.min(1, (t - start) / (end - start)));
  return u * u * (3 - 2 * u);
}

function tracks(root, motion) {
  const nodes = [];
  root.traverse(node => {
    if (node.userData.motion === motion) nodes.push(node);
  });
  return nodes;
}

// The tongue was authored in body space, then attached to the head. Shrink
// around the mouth socket, keeping its root attached as the head turns.
function hunt(body) {
  const [tongue] = tracks(body, "arena-static-tongue");
  const [mouth] = tracks(body, "arena-mouth");
  const [fly] = tracks(body, "fly-bob");
  const rest = tongue.position.clone();
  return t => {
    const phase = t % 8.9;
    const extend = smooth(4, 4.16, phase) - smooth(4.28, 4.56, phase);
    const approach = smooth(2.7, 4, phase) - smooth(4.6, 5, phase);
    tongue.visible = extend > .01;
    tongue.scale.setScalar(extend || .001);
    tongue.position.lerpVectors(mouth.position, rest, extend);
    fly.visible = phase < 4.26 || phase >= 5.5;
    const size = phase < 5 ? 1 : smooth(5.5, 5.85, phase);
    fly.scale.setScalar(.325 * Math.max(.001, size));
    fly.position.set(
      1.39 + (1 - approach) * (.15 + .16 * Math.sin(t * 3.1)),
      1.72 + (1 - approach) * (.31 + .23 * Math.sin(t * 2.3)),
      .65 - (1 - approach) * (.8 + .64 * Math.cos(t * 1.7))
    );
  };
}

function gait(body) {
  const feet = tracks(body, "mouse-foot");
  const legs = tracks(body, "roach-leg");
  const [tail] = tracks(body, "mouse-tail");
  return (t, speed) => {
    const stride = Math.sin(t * 24) * speed;
    for (const foot of feet) {
      const step = stride * foot.userData.direction;
      foot.position.z = .28 + step * .16;
      foot.position.y = .12 + Math.max(0, step) * .08;
    }
    if (tail) tail.rotation.y = Math.sin(t * 3.2) * .12 + stride * .09;
    for (const leg of legs) leg.rotation.x = stride * .55 * leg.userData.direction;
  };
}

export function createResidents(model, gate) {
  // Clone only the articulated nodes. Materials and geometry stay shared with
  // the GLB, and the regular ambient pass animates the eyes, wings and legs.
  const room = id => model.getObjectByName("characters-" + id).children;
  const [mouse] = room("mouse-smash");
  const [gecko] = room("hungry-gecko");
  const [roach] = room("ninja-cat");
  const [spider] = room("jumping-box");
  const [mosquito] = room("crazy-fly");
  const ants = room("ant-smash");
  const garden = (source, scale, x, y, z) => {
    const copy = source.clone(true);
    copy.scale.setScalar(scale);
    copy.position.set(x, y, z);
    gate.add(copy);
    return copy;
  };
  const wall = garden(gecko, .49, -2.29, 1.18, .22);
  wall.rotation.z = -.18;
  const windowBug = garden(mosquito, .44, 3.65, 2, .45);
  const weaver = garden(spider, .35, 2.15, 2.5, .77);
  const silk = new Mesh(new CylinderGeometry(.009, .009, 1, 6),
    new MeshBasicMaterial({ color: 0xfff8df, transparent: true, opacity: .78, depthWrite: false }));
  gate.add(silk);
  const peek = garden(mouse, .43, -2.85, .03, 1.23);
  const dash = garden(roach, .29, 1.3, .14, 1);
  const trail = ants.map((ant, i) => garden(ant, i ? .21 : .26, .35 - i * .55, .06, 2.22));
  const antHome = ants.map(ant => ant.position.x);
  const catchFly = hunt(gecko), catchOutside = hunt(wall);
  const scurry = gait(dash), tiptoe = gait(peek);
  const sneak = gait(mouse), scatter = gait(roach);
  const [cheese] = tracks(mouse, "mouse-cheese");
  const timing = 1 + Math.random() * .055;

  function porch(t) {
    catchOutside(t);
    wall.position.y = 1.18 + .12 * Math.sin(.87 * t);
    wall.rotation.z = -.18 + .065 * Math.sin(1.44 * t);
    windowBug.position.set(3.5 + .57 * Math.sin(t * 1.6), 2.02 + .31 * Math.sin(t * 2.72),
      .55 + .22 * Math.sin(t));
    windowBug.rotation.y = -.45 + .52 * Math.cos(1.6 * t);
    const drop = .83 + .34 * Math.sin(t * .96);
    const sway = .15 * Math.sin(t * 2.36);
    silk.rotation.z = sway;
    silk.scale.y = drop;
    silk.position.set(2.15 + Math.sin(sway) * drop / 2, 3.85 - Math.cos(sway) * drop / 2, .77);
    weaver.position.set(2.15 + Math.sin(sway) * drop, 3.85 - Math.cos(sway) * drop - .38, .77);
    weaver.rotation.z = sway;
    const p = (t + 2) % 10;
    const hide = smooth(5, 5.6, p) - smooth(8, 9.4, p);
    peek.position.set(-2.95 + hide * .87, .03, 1.32 - .92 * hide);
    peek.rotation.y = .32 * Math.sin(t * 2.5) + .65 * hide;
    tiptoe(t, Math.sin(hide * Math.PI));
    const r = (t + .6) % 7.35;
    const run = smooth(1.1, 1.67, r) - smooth(4.1, 4.89, r);
    dash.position.set(.95 + 1.27 * run, .14 - smooth(.55, .76, run) * .11, .96 - .55 * run);
    dash.rotation.y = .86 * Math.cos(r * Math.PI * 4 / 7.35);
    scurry(t, Math.sin(run * Math.PI));
    const x = .95 * Math.sin(t * .68);
    for (const [i, ant] of trail.entries()) {
      ant.position.set(x + .45 - i * .53, .06 + .01 * Math.abs(Math.sin(t * 12 + i)), 2.08 + i * .11);
      ant.rotation.y = -.49 + .47 * Math.tanh(6 * Math.cos(.68 * t));
    }
  }

  let retreat = 0;
  let previous = 0;
  function indoors(t, focus) {
    const dt = Math.min(.1, Math.max(0, t - previous));
    previous = t;
    retreat += ((focus === "mouse-smash" ? 1 : 0) - retreat) * (1 - Math.exp(-dt * 6));
    const p = (t + 3.6) % 11;
    const hide = Math.max(retreat, smooth(6.2, 7.15, p) - smooth(8.4, 10, p));
    mouse.position.set(.01 + hide * .81, 0, -.31 - hide * .32);
    mouse.rotation.y = .23 * Math.sin(t * 2.2) + hide * .38;
    sneak(t, Math.sin(hide * Math.PI));
    if (cheese) cheese.position.y = .15 + .27 * (smooth(1, 1.54, p) + 1 - smooth(.15, .65, p));
    catchFly(t + 1.5);
    const alarm = focus === "ninja-cat" ? 1.42 : 1;
    const r = t % 9.7;
    const rush = smooth(2.1, 2.66, r) - smooth(4.9, 5.43, r);
    roach.position.x = -.05 + .63 * rush;
    roach.rotation.y = .22 * Math.sin(t * 3) * alarm + .38 * rush;
    scatter(t, Math.sin(rush * Math.PI));
    spider.position.y = .05 + .09 * (1 + Math.sin(2.4 * t)) * (focus === "jumping-box" ? 2 : 1);
    spider.rotation.z = .07 * Math.sin(t * 2.7);
    mosquito.position.set(.02 + .48 * Math.sin(1.4 * t), .84 + .16 * Math.sin(t * 2.8),
      -.31 + .19 * Math.cos(t * 1.5));
    mosquito.rotation.y = .12 + .48 * Math.cos(t * 1.4);
    for (const [i, ant] of ants.entries()) {
      ant.position.x = antHome[i] + .21 * Math.sin(t * 1.25 - i * .32);
      ant.rotation.y = .18 * Math.cos(t * 1.25 - i * .32);
    }
  }
  porch(0);
  return (seconds, focus, welcome) => {
    if (welcome) porch(seconds * timing);
    else indoors(seconds * timing, focus);
  };
}
