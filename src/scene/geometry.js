import { BufferGeometry, Float32BufferAttribute } from 'three';

// A deterministic PRNG keeps the work consistent between visits and screenshots.
function randomGenerator(seed) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function createParticleGeometry(count) {
  const random = randomGenerator(14721);
  const parameters = new Float32Array(count * 3);
  const variations = new Float32Array(count);
  const columns = Math.ceil(Math.sqrt(count * 2));
  const rows = Math.ceil(count / columns);

  for (let i = 0; i < count; i++) {
    parameters[i * 3] = ((i % columns) + random() * 0.85) / columns * Math.PI * 2;
    parameters[i * 3 + 1] = (Math.floor(i / columns) + random() * 0.85) / rows * Math.PI * 2;
    parameters[i * 3 + 2] = (random() - 0.5) * 0.065;
    variations[i] = random();
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(parameters, 3));
  geometry.setAttribute('aRandom', new Float32BufferAttribute(variations, 1));
  return geometry;
}
