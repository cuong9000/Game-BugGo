const velvet = `  vec3 fiberCoord = vSurfacePosition * 191.0;
  vec3 fiberWidth = fwidth(fiberCoord);
  float footprint = max(fiberWidth.x, max(fiberWidth.y, fiberWidth.z));
  // Fade fibers as they become smaller than a pixel, avoiding shimmer in the overview.
  float nap = 1.0 - smoothstep(.55, 1.55, footprint);
  if (nap > .01) {
    float fiber = surfaceNoise(fiberCoord) - .5;
    diffuseColor.rgb *= 1.0 + fiber * .49 * nap;
  }`;

const wood = `
  vec3 timberCoord = vSurfacePosition * vec3(32.0, 5.5, 1.7);
  float grainWidth = max(fwidth(timberCoord.x), fwidth(timberCoord.z));
  float detail = 1.0 - smoothstep(.8, 2.1, grainWidth);
  if (detail > .01) {
    float band = surfaceNoise(timberCoord * vec3(.18, .4, .45));
    float grain = surfaceNoise(timberCoord + band * .62);
    diffuseColor.rgb *= 1.0 + (.32 * (grain - .5) + .14 * (band - .5)) * detail;
  }
`;

const mineral = `{
  vec3 p = vSurfacePosition;
  float fleck = surfaceNoise(p * 59.0) - .5;
  float cloud = surfaceNoise(p * 4.2) - .5;
  diffuseColor.rgb *= 1. + cloud * .115 + fleck * .19 * (1. - smoothstep(.02,.06,length(fwidth(p)))); }
`;

// Local room coordinates are retained when batching each GLB shell.
// Bake the skirting, wall corners and the warm window pool into the surface.
const room = `
  vec3 p = vSurfacePosition;
  float wallDist = abs(p.z+2.23);
  float floorDist = abs(p.y);
  float ao = min(2.13-abs(p.x), max(floorDist,wallDist));
  float glow = exp(-.68*dot(p.xy-vec2(-.72,2.25),p.xy-vec2(-.72,2.25)));
  diffuseColor.rgb *= (.78+.22*smoothstep(.0,.48,ao)) * (vec3(.87,.89,.94) + vec3(.38,.28,.13)*glow);
  if(p.y<.01 && p.y>-.02){
    vec2 plank = vec2(p.x*2.4,p.z*.74);
    plank.y += .5*mod(floor(plank.x),2.);
    vec2 seam = abs(fract(plank)-.5);
    diffuseColor.rgb *= 1.-.22*smoothstep(.472,.5,max(seam.x,seam.y));
  }
`;
const finishes = {
  "BugGO plaster": mineral,
  "BugGO stone": mineral,
  "BugGO shell": room + mineral,
  "BugGO flooring": room + wood,
  "BugGO velvet": velvet,
  "BugGO wood": wood,
  "BugGO door wood": wood
};

const cueUniforms = `
uniform float gateSweep;
uniform float gateStrength;
uniform float gateAttention;
uniform float hingeOffset;
`;
const doorShimmer = `
  float lateral = vSurfacePosition.x + hingeOffset;
  float distanceToLight = lateral + (vSurfacePosition.y - 1.75) * .43 - gateSweep;
  float sweepGlow = exp2(-4.2 * distanceToLight * distanceToLight) * gateStrength;
  vec2 handleDirection = vec2(abs(lateral) - .493, vSurfacePosition.y - 1.54);
  float handleGlow = exp2(-8.0 * dot(handleDirection, handleDirection)) * gateAttention;
  float front = smoothstep(.045, .102, vSurfacePosition.z);
  diffuseColor.rgb += vec3(.52, .292, .096) * (sweepGlow + handleGlow * .66) * front;
`;

export function finishSurface(material, cue) {
  const finish = finishes[material.name];
  if (!finish) return;
  material.customProgramCacheKey = () => material.name + (cue ? " with gate lighting" : "");
  material.onBeforeCompile = shader => {
    if (cue) {
      shader.uniforms.gateSweep = cue.sweep;
      shader.uniforms.gateStrength = cue.strength;
      shader.uniforms.gateAttention = cue.attention;
      shader.uniforms.hingeOffset = { value: cue.offset };
    }
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vSurfacePosition;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvSurfacePosition = position;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>
varying vec3 vSurfacePosition;
${cue ? cueUniforms : ""}
float fiberGrain(vec3 p) {
  p = fract(p * vec3(.1013, .1031, .0973));
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}

float surfaceNoise(vec3 p) {
  vec3 cell = floor(p);
  vec3 f = fract(p);
  vec3 w = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(fiberGrain(cell), fiberGrain(cell + vec3(1., 0., 0.)), w.x),
        mix(fiberGrain(cell + vec3(0., 1., 0.)), fiberGrain(cell + vec3(1., 1., 0.)), w.x), w.y),
    mix(mix(fiberGrain(cell + vec3(0., 0., 1.)), fiberGrain(cell + vec3(1., 0., 1.)), w.x),
        mix(fiberGrain(cell + vec3(0., 1., 1.)), fiberGrain(cell + vec3(1., 1., 1.)), w.x), w.y), w.z);
}
`)
      .replace("#include <color_fragment>", "#include <color_fragment>\n" + finish + (cue ? doorShimmer : ""));
  };
}
