import { Compiler } from 'mind-ar/dist/mindar-image.prod.js';
window.compileTarget = async (png) => {
  const img = new Image(); img.src = 'data:image/png;base64,' + png; await img.decode();
  const c = new Compiler();
  const data = await c.compileImageTargets([img], () => {});
  const buf = new Uint8Array(c.exportData()); let s = '';
  for (let i = 0; i < buf.length; i += 8192) s += String.fromCharCode(...buf.subarray(i, i + 8192));
  return { data: btoa(s), points: data[0].trackingData.map(t => t.points.length) };
};
