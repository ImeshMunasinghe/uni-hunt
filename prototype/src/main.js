import * as THREE from 'three';
import { MindARThree } from 'mind-ar/dist/mindar-image-three.prod.js';
import targetBytes from './target.mind';
import { createChest } from './scene.js';

const H = window.HUNT, $ = id => document.getElementById(id);
const show = id => document.querySelectorAll('[data-view]').forEach(e => { e.hidden = e.dataset.view !== id; });
document.title = H.eventName;
$('event').textContent = H.eventName; $('stop').textContent = H.stopName; $('clue').textContent = H.clue;

const CAMERA_ERRORS = {
  NotAllowedError: 'Camera access is blocked. Allow the camera for this page in your browser settings, then try again.',
  NotFoundError: 'No camera was found on this device.',
  NotReadableError: 'Another app is using the camera. Close it, then try again.',
};
function fail(msg) { $('error').textContent = msg; show('error'); }

async function start() {
  show('loading');
  if (!navigator.mediaDevices?.getUserMedia) {
    return fail(window.isSecureContext
      ? 'This browser cannot open the camera. Open the link in Chrome or Safari instead.'
      : 'The camera only works on an https:// link. Put this page online first.');
  }
  // Ask once ourselves, so a refusal gives a useful message.
  try { (await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })).getTracks().forEach(t => t.stop()); }
  catch (e) { return fail(CAMERA_ERRORS[e.name] || 'The camera could not start. Reload the page and try again.'); }
  try {
    const ar = new MindARThree({
      container: $('ar'), imageTargetSrc: URL.createObjectURL(new Blob([targetBytes])),
      uiLoading: 'no', uiScanning: 'no', uiError: 'no', filterMinCF: 0.0005, filterBeta: 0.01, missTolerance: 10,
    });
    const { renderer, scene, camera } = ar;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    scene.add(new THREE.HemisphereLight(0xffffff, 0x6a8a90, 2.2));
    const sun = new THREE.DirectionalLight(0xffffff, 2.4); sun.position.set(0.6, 1, 1.4); scene.add(sun);
    const chest = createChest(), anchor = ar.addAnchor(0); anchor.group.add(chest.root);
    const now = () => performance.now() / 1000;
    let solved = false;
    anchor.onTargetFound = () => { chest.open(now()); show(solved ? 'done' : 'clue'); };
    anchor.onTargetLost = () => { if (!solved && !$('answer').value) show('scan'); };
    $('form').onsubmit = e => {
      e.preventDefault();
      const ok = H.answers.includes($('answer').value.trim().toLowerCase());
      $('wrong').hidden = ok;
      if (ok) { solved = true; $('answer').blur(); $('success').textContent = H.success; chest.celebrate(now()); show('done'); }
    };
    await ar.start();
    if (!anchor.visible) show('scan');
    renderer.setAnimationLoop(() => { chest.update(now()); renderer.render(scene, camera); });
  } catch (e) { console.error(e); fail('AR could not start on this device. Try a newer phone or a laptop with a webcam.'); }
}
$('start').onclick = start; $('retry').onclick = () => location.reload();
