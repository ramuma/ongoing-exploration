// Parameters are sampled once on the CPU. All continuous deformation runs on the GPU.
export const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uMorph;
  uniform float uReveal;
  uniform float uPixelRatio;
  uniform vec2 uPointer;
  uniform float uInfluence;
  uniform float uAspect;
  attribute float aRandom;
  varying float vAlpha;

  const float TAU = 6.28318530718;

  vec3 continuum(float u, float v, float t) {
    float r = 0.58 + 0.16 * sin(3.0 * u + 2.0 * v + t * 0.34);
    float ring = 1.46 + 0.19 * cos(3.0 * u - t * 0.18);
    float twist = v + 2.0 * u + 0.17 * sin(u * 3.0 + t * 0.22);
    vec3 p = vec3(
      (ring + r * cos(twist)) * cos(u),
      (ring + r * cos(twist)) * sin(u),
      r * sin(twist) * 1.35 + 0.35 * sin(2.0 * u + t * 0.22)
    );
    p.z += 0.055 * sin(u * 28.0 + v * 3.0 + t * 0.25);
    return p;
  }

  vec3 fold(float u, float v, float t) {
    float latitude = v * 0.5;
    float fold = sin(u * 5.0 + latitude * 3.0 + t * 0.22);
    float r = 1.51 + 0.27 * fold + 0.11 * sin(latitude * 8.0 - t * 0.3);
    return vec3(r * sin(latitude) * cos(u), r * sin(latitude) * sin(u),
      r * cos(latitude) * 1.1 + 0.2 * sin(u * 3.0) * sin(latitude));
  }

  vec3 drift(float u, float v, float t) {
    float r = 0.28 + 0.1 * sin(3.0 * u + t * 0.35);
    vec3 center = vec3(
      1.25 * sin(u) + 0.55 * sin(2.0 * u),
      1.25 * cos(u) - 0.55 * cos(2.0 * u),
      0.85 * sin(3.0 * u + t * 0.16)
    );
    return center + vec3(r * cos(v) * cos(u), r * cos(v) * sin(u), r * sin(v));
  }

  void main() {
    float u = position.x;
    float v = position.y;
    float t = uTime;
    vec3 first = continuum(u, v, t);
    vec3 second = fold(u, v, t);
    vec3 third = drift(u, v, t);
    vec3 p = mix(first, second, clamp(uMorph, 0.0, 1.0));
    p = mix(p, third, clamp(uMorph - 1.0, 0.0, 1.0));

    // Fine corrugation makes a woven, porous surface rather than a solid mesh.
    p += normalize(p + 0.001) * (position.z + 0.025 * sin(u * 63.0 + v * 13.0 + t * 0.4));
    p *= 1.0 + 0.022 * sin(t * 0.55);
    vec4 viewPosition = modelViewMatrix * vec4(p, 1.0);
    vec4 projected = projectionMatrix * viewPosition;
    vec2 screen = projected.xy / projected.w;
    vec2 delta = screen - uPointer;
    delta.x *= uAspect;
    float distanceToPointer = length(delta);
    float falloff = 1.0 - smoothstep(0.0, 0.29, distanceToPointer);
    vec2 direction = delta / max(distanceToPointer, 0.008);
    float force = falloff * falloff * uInfluence;
    viewPosition.xy += direction * force * (0.32 + aRandom * 0.27);
    viewPosition.z += force * sin(aRandom * TAU) * 0.35;

    gl_Position = projectionMatrix * viewPosition;
    float depth = smoothstep(-11.0, -5.0, viewPosition.z);
    gl_PointSize = clamp((8.5 / -viewPosition.z) * (0.72 + aRandom * 0.74) * uPixelRatio, 0.8, 3.2 * uPixelRatio);
    float light = 0.55 + 0.22 * sin(v + u * 2.0) + 0.23 * depth;
    vAlpha = (0.32 + aRandom * 0.52) * light * uReveal;
  }
`;

export const fragmentShader = /* glsl */ `
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float edge = 1.0 - smoothstep(0.32, 0.5, d);
    gl_FragColor = vec4(vec3(0.94), vAlpha * edge);
  }
`;
