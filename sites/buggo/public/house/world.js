import { BackSide, Color, Mesh, ShaderMaterial, SphereGeometry, Vector2 } from "./vendor.js";

export function addSky(scene) {
  const material = new ShaderMaterial({
    side: BackSide,
    // Keep the gradient behind every house mesh while the first depth buffer
    // is being populated. This avoids a transient black clear area on slower
    // WebGL devices during the initial House render.
    depthTest: false,
    depthWrite: false,
    uniforms: {
      blue: { value: new Color(0x78c9f3) },
      horizon: { value: new Color(0xfff4d3) },
      sunGlow: { value: new Color(0xfff4c9) },
      night: { value: 0 },
      clock: { value: 0 },
      aspect: { value: 1 },
      moonCenter: { value: new Vector2() },
      moonRadius: { value: .05 }
    },
    vertexShader: `
      varying vec3 skyDirection;
      varying vec4 clip;
      void main() {
        skyDirection = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        clip = gl_Position;
      }`,
    fragmentShader: `
      uniform vec3 blue;
      uniform vec3 horizon;
      uniform vec3 sunGlow;
      uniform float night, clock, aspect, moonRadius;
      uniform vec2 moonCenter;
      varying vec4 clip;

      // Each patch holds one star. The angle follows the camera as it orbits.
      vec3 stars(vec2 p, float scale, float size) {
        vec2 cell = floor(p * scale);
        vec3 seed = fract(cell.xyx * vec3(.1031,.1030,.0973));
        seed += dot(seed,seed.yzx+33.33);
        vec3 r = fract((seed.xxy+seed.yzz)*seed.zyx);
        vec2 d = abs(fract(p*scale) - (.17+.66*r.xy));
        float width = max(.012, fwidth(p.y)*scale*.62);
        float radius = size*(.36+.76*r.z);
        float star = 1.-smoothstep(radius-width,radius+width,length(d));
        if (r.z>.86) {
          star += .67*exp(-51.*min(d.x,d.y)-13.*max(d.x,d.y));
          star += .29*exp(-14.*length(d));
        }
        float sparkle = .81+.19*sin(clock*(1.1+r.y*1.8)+r.x*56.);
        return mix(vec3(.48,.76,1.),vec3(1.,.86,.53),r.x)*star*sparkle*(.34+r.z);
      }

      float crater(vec2 p, float r) {
        return smoothstep(r-.05,r+.02,length(p+vec2(.02,-.035)))
             - 1.8*smoothstep(r-.04,r+.02,length(p))+.8;
      }

      vec3 moon(vec3 sky,vec2 p) {
        float d=length(p);
        sky+=vec3(.19,.32,.68)*exp(-max(0.,d-1.)*1.57);
        sky+=vec3(.53,.41,.16)*exp(-max(0.,d-1.)*6.);
        float edge=max(.008,fwidth(d));
        if(d>1.+edge)return sky;
        float dim=smoothstep(.45,1.28,length(p+vec2(.32,.32)));
        vec3 disc=mix(vec3(1.,.97,.77),vec3(1.,.74,.32),dim);
        float pits=crater(p-vec2(-.48,.14),.18)+crater(p-vec2(-.22,.36),.084)
                  +crater(p-vec2(.39,-.46),.125)+crater(p-vec2(.59,-.25),.058)
                  +crater(p-vec2(.22,.62),.098);
        disc-=vec3(.07,.145,.19)*pits;
        disc=mix(disc,vec3(1.,1.,.89),smoothstep(.91,.99,d));
        return mix(sky,disc,1.-smoothstep(1.-edge,1.+edge,d));
      }
      varying vec3 skyDirection;

      void main() {
        vec3 ray = normalize(skyDirection);
        float blend = smoothstep(-.275, .18, ray.y);
        vec3 color = mix(horizon, blue, blend);
        float facingSun = max(0., dot(ray, normalize(vec3(-.65, .44, -.69))));
        color = mix(color, sunGlow, .67 * pow(facingSun, 12.));
        if(night>0.) {
          vec2 uv = clip.xy / clip.w * vec2(.5,-.5) + .5;
          vec2 p = (uv-moonCenter)*vec2(aspect,1.) / moonRadius;
          vec3 twilight=mix(vec3(.005,.009,.063), vec3(.029,.058,.26), smoothstep(-.06,.34,uv.y));
          twilight+=vec3(.05,.02,.09)*smoothstep(.05,.3,uv.y)*(.5+.5*sin(uv.x*9.+uv.y*6.));
          vec2 field=vec2(atan(ray.x,-ray.z),ray.y);
          twilight+=stars(field,17.,.019)+stars(field,39.,.025)*.48;
          color=mix(color,moon(twilight,p),night);
        }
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
