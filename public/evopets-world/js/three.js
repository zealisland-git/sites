// Loads Three.js from a public CDN (exact version), with a second CDN as a fallback.
const V = '0.170.0';
let T;
try {
  T = await import(`https://cdn.jsdelivr.net/npm/three@${V}/build/three.module.min.js`);
} catch {
  T = await import(`https://unpkg.com/three@${V}/build/three.module.min.js`);
}
export default T;
