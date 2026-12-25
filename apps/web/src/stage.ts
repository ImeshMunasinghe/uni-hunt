import { DirectionalLight, HemisphereLight, Mesh, type Object3D, type Scene, type WebGLRenderer } from 'three';

export const seconds = () => performance.now() / 1000;

// The AR view and the preview share these lights, so the chest looks the same in both.
export function addLights(scene: Scene) {
  const sun = new DirectionalLight(0xffffff, 2.4);
  sun.position.set(0.6, 1, 1.4);
  scene.add(new HemisphereLight(0xffffff, 0x6a8a90, 2.2), sun);
}

/** Three.js never frees graphics memory by itself, so everything has to be released by hand. */
export function disposeStage(renderer: WebGLRenderer, scene: Object3D) {
  renderer.setAnimationLoop(null);
  scene.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    object.geometry.dispose();
    for (const material of [object.material].flat()) {
      material.map?.dispose();
      material.dispose();
    }
  });
  renderer.dispose();
  // Browsers allow only a few 3D contexts at once. Give this one back now, not at garbage collection.
  renderer.forceContextLoss();
  renderer.domElement.remove();
}
