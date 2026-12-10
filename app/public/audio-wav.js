export function encodeWav(samples, sampleRate) {
  const rate = 16000, length = Math.floor(samples.length * rate / sampleRate);
  const buffer = new ArrayBuffer(44 + length * 2), view = new DataView(buffer);
  const text = (offset, value) => [...value].forEach((c, i) => view.setUint8(offset + i, c.charCodeAt(0)));
  text(0, 'RIFF'); view.setUint32(4, buffer.byteLength - 8, true); text(8, 'WAVE'); text(12, 'fmt ');
  view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
  view.setUint32(24, rate, true); view.setUint32(28, rate * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true);
  text(36, 'data'); view.setUint32(40, length * 2, true);
  // Average input frames when downsampling; no remote audio processing is involved.
  for (let i = 0; i < length; i++) {
    const start = Math.floor(i * sampleRate / rate), end = Math.max(start + 1, Math.floor((i + 1) * sampleRate / rate));
    let sum = 0; for (let j = start; j < Math.min(end, samples.length); j++) sum += samples[j];
    const value = Math.max(-1, Math.min(1, sum / (end - start)));
    view.setInt16(44 + i * 2, Math.round(value * (value < 0 ? 32768 : 32767)), true);
  }
  return buffer;
}
