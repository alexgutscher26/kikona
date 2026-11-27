/**
 * Canvas capture for the preview toolbar.
 *
 * Only canvas-rendered demos can be captured from the page: DOM demos would
 * need a rasteriser. The UI disables the actions when no canvas is present.
 */

import { downloadBlob } from './exportPreset.js';

const slugify = value =>
  String(value || 'component')
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();

export const findDemoCanvas = root => {
  if (!root || typeof root.querySelector !== 'function') return null;
  return root.querySelector('.demo-container canvas') || root.querySelector('canvas');
};

/** Captures the canvas at `scale` times its pixel size. */
export async function captureCanvasPng(canvas, { scale = 2, name = 'component' } = {}) {
  if (!canvas || typeof document === 'undefined') return false;

  const width = Math.max(1, Math.round((canvas.width || 1) * scale));
  const height = Math.max(1, Math.round((canvas.height || 1) * scale));
  const target = document.createElement('canvas');
  target.width = width;
  target.height = height;

  const context = target.getContext('2d');
  if (!context) return false;
  context.drawImage(canvas, 0, 0, width, height);

  const blob = await new Promise(resolve => target.toBlob(resolve, 'image/png'));
  if (!blob) return false;

  return downloadBlob(`kinora-${slugify(name)}-${width}x${height}.png`, blob);
}

const pickMimeType = () => {
  if (typeof MediaRecorder === 'undefined') return '';
  const candidates = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
  return candidates.find(type => MediaRecorder.isTypeSupported(type)) || '';
};

export const canRecordCanvas = canvas =>
  Boolean(canvas && typeof canvas.captureStream === 'function' && pickMimeType());

/** Records the live canvas for `duration` ms and downloads a WebM. */
export async function recordCanvas(canvas, { duration = 5000, fps = 30, name = 'component' } = {}) {
  const mimeType = pickMimeType();
  if (!canvas || !mimeType || typeof canvas.captureStream !== 'function') return false;

  let stream;
  try {
    stream = canvas.captureStream(fps);
  } catch {
    return false;
  }

  const chunks = [];
  let recorder;
  try {
    recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 8_000_000 });
  } catch {
    stream.getTracks().forEach(track => track.stop());
    return false;
  }

  const finished = new Promise(resolve => {
    recorder.onstop = () => resolve(new Blob(chunks, { type: mimeType }));
  });

  recorder.ondataavailable = event => {
    if (event.data && event.data.size > 0) chunks.push(event.data);
  };

  recorder.start();
  await new Promise(resolve => setTimeout(resolve, duration));

  if (recorder.state !== 'inactive') recorder.stop();
  stream.getTracks().forEach(track => track.stop());

  const blob = await finished;
  if (!blob.size) return false;

  return downloadBlob(`kinora-${slugify(name)}-${Math.round(duration / 1000)}s.webm`, blob);
}
