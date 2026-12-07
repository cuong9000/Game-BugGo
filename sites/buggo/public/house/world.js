import { BackSide, Color, Mesh, ShaderMaterial, SphereGeometry } from "./vendor.js";

export function addSky(scene) {
  const material = new ShaderMaterial({
    side: BackSide,
    // Keep the gradient behind every house mesh while the first depth buffer
    // is being populated. This avoids a transient black clear area on slower
    // WebGL devices during the initial House render.
    depthTest: false,
    depthWrite: false,
    uniforms: {
      blue: { value: new Color(0x9ed0df) },
      horizon: { value: new Color(0xf8eac2) },
      sunGlow: { value: new Color(0xfff4c9) }
    },
    vertexShader: `
      varying vec3 skyDirection;
      void main() {
        skyDirection = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      uniform vec3 blue;
      uniform vec3 horizon;
      uniform vec3 sunGlow;
      varying vec3 skyDirection;

      void main() {
        vec3 ray = normalize(skyDirection);
        float blend = smoothstep(-.225, .26, ray.y);
        vec3 color = mix(horizon, blue, blend);
        float facingSun = max(0., dot(ray, normalize(vec3(-.65, .44, -.69))));
        color = mix(color, sunGlow, .67 * pow(facingSun, 12.));
        gl_FragColor = vec4(color, 1.);
        #include <colorspace_fragment>
      }`
  });
  // Keep enough tessellation for the gradient to remain smooth at wide
  // desktop aspect ratios; a coarse sphere can expose a single blue facet
  // behind the roof when the camera rotates after a scene transition.
  const sky = new Mesh(new SphereGeometry(105, 64, 32), material);
  sky.frustumCulled = false;
  sky.renderOrder = -10;
  scene.add(sky);
  return sky;
}
