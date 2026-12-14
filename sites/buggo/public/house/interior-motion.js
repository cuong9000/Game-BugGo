// All tracks are driven by the hub clock. No local timers or persistent state.
export function animateInterior(node,kind,t) {
  const wave = Math.sin(t * 1.52);
  switch (kind) {
    case "decor-curtain":
      node.rotation.x = -.052 + .048 * wave;
      node.rotation.z = .019 * wave * node.userData.direction;
      break;
    case "decor-leaves":
      node.rotation.z = .084 * wave;
      break;
    case "decor-clock":
      node.rotation.z = -Math.floor(t) * Math.PI / 30;
      break;
    case "decor-steam": {
      const u = t * .72 % 1;
      node.position.y = 1.405 + u * .482;
      node.rotation.z = .43 * Math.sin(t * 3);
      node.scale.setScalar(.001 + Math.sin(Math.PI * u));
      break;
    }
    case "decor-drop": {
      const u = Math.min(1,t % 2.5 / .39);
      node.position.y = 1.002 - .25 * u ** 2;
      node.scale.setScalar(u === 1 ? .001 : .35 + .65 * u);
      break;
    }
    case "decor-ripple": {
      const u = Math.max(0, Math.min(1, (t % 2.5 - .39) / .76));
      node.scale.setScalar(u > 0 && u < 1 ? .04 + u : .001);
      break;
    }
    case "decor-dust":
      node.position.y = 1.43 + .091 * wave;
      node.rotation.y = t * .17;
      break;
    case "decor-web":
      node.rotation.y = .042 * wave;
      break;
  }
}
