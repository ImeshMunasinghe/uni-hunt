import { type Controller, MindARThree } from 'mind-ar/dist/mindar-image-three.prod.js';
import { ArError } from './ArError';
import targetUrl from './assets/target.mind?url';
import { createChest } from './chest';
import { addLights, disposeStage, seconds } from './stage';

const START_TIMEOUT_MS = 45_000;

const CAMERA_ERRORS: Record<string, string> = {
  NotAllowedError: 'Camera access is blocked. Allow the camera for this page in your browser settings, then try again.',
  NotFoundError: 'No camera was found on this device.',
  NotReadableError: 'Another app is using the camera. Close it, then try again.',
};

function stopCamera(stream: MediaProvider | null | undefined) {
  if (stream instanceof MediaStream) stream.getTracks().forEach((track) => track.stop());
}

// MindAR hides why the camera failed, so ask for it once ourselves to give a useful message.
async function checkCamera() {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new ArError(
      isSecureContext
        ? 'This browser cannot open the camera. Open the link in Chrome or Safari instead.'
        : 'The camera only works on an https:// link.',
    );
  }
  try {
    stopCamera(await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }));
  } catch (error) {
    const name = error instanceof DOMException ? error.name : '';
    throw new ArError(CAMERA_ERRORS[name] ?? 'The camera could not start. Reload the page and try again.');
  }
}

// MindAR never reports a failed download, so fetch the tracking file ourselves.
async function loadTarget(signal: AbortSignal) {
  try {
    const res = await fetch(targetUrl, { signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.blob();
  } catch {
    throw new ArError('The poster data could not be downloaded. Check your connection and try again.');
  }
}

// Browsers don't tell us how wide the camera sees. This is typical for phones and webcams.
const LONG_SIDE_VIEW = (65 * Math.PI) / 180;

/**
 * MindAR assumes every camera sees 45 degrees vertically. An upright phone sees far more, which made
 * the chest look squashed. There is no option for it, so correct the lens as soon as MindAR creates
 * its controller, before tracking starts.
 */
function correctLens(ar: MindARThree) {
  let controller: Controller | undefined;
  Object.defineProperty(ar, 'controller', {
    get: () => controller,
    set(created: Controller) {
      const { inputWidth, inputHeight, projectionTransform, projectionMatrix } = created;
      const focalLength = Math.max(inputWidth, inputHeight) / 2 / Math.tan(LONG_SIDE_VIEW / 2);
      projectionTransform[0][0] = projectionTransform[1][1] = focalLength;
      projectionMatrix[0] = (2 * focalLength) / inputWidth;
      projectionMatrix[5] = (2 * focalLength) / inputHeight;
      controller = created;
    },
  });
}

/**
 * Opens the camera and shows the chest on the poster.
 * Aborting the signal turns everything off, at any point, even halfway through starting.
 */
export async function startAr(
  container: HTMLElement,
  { onFound, onLost }: { onFound: () => void; onLost: () => void },
  signal: AbortSignal,
) {
  const [target] = await Promise.all([loadTarget(signal), checkCamera()]);
  signal.throwIfAborted();

  const url = URL.createObjectURL(target);
  const ar = new MindARThree({
    container,
    imageTargetSrc: url,
    uiLoading: 'no',
    uiScanning: 'no',
    uiError: 'no',
    // Smooths out jitter; values from the prototype.
    filterMinCF: 0.0005,
    filterBeta: 0.01,
    missTolerance: 10,
  });

  correctLens(ar);

  // MindAR's own stop() crashes when it is still starting and leaves its worker and 3D memory behind.
  const stop = () => {
    ar.controller?.dispose();
    stopCamera(ar.video?.srcObject);
    disposeStage(ar.renderer, ar.scene);
    container.replaceChildren();
  };
  signal.addEventListener('abort', stop, { once: true });

  addLights(ar.scene);
  ar.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const chest = createChest();
  const anchor = ar.addAnchor(0);
  anchor.group.add(chest.root);
  anchor.onTargetFound = () => {
    chest.open(seconds());
    onFound();
  };
  anchor.onTargetLost = onLost;

  let timer: ReturnType<typeof setTimeout> | undefined;
  const starting = ar.start().finally(() => {
    URL.revokeObjectURL(url);
    // MindAR cannot be interrupted, so it may have opened the camera after we stopped. Stop it again.
    if (signal.aborted) stop();
  });
  try {
    await Promise.race([
      starting,
      new Promise((_, reject) => {
        timer = setTimeout(reject, START_TIMEOUT_MS, new ArError('AR took too long to start. Try again.'));
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
  signal.throwIfAborted();

  ar.renderer.setAnimationLoop(() => {
    chest.update(seconds());
    ar.renderer.render(ar.scene, ar.camera);
  });
}
