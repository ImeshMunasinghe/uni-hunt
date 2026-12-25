import { useEffect, useRef, useState } from 'react';
import { Mesh, MeshBasicMaterial, PerspectiveCamera, PlaneGeometry, Scene, SRGBColorSpace, TextureLoader, WebGLRenderer } from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import posterUrl from './assets/target.png';
import { createChest } from './chest';
import { addLights, disposeStage, seconds } from './stage';

/** The chest on its poster without a camera: drag to rotate, scroll or pinch to zoom. */
export default function Preview() {
  const container = useRef<HTMLDivElement>(null);
  const [replay, setReplay] = useState(0);

  useEffect(() => {
    const box = container.current!;
    const renderer = new WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    box.append(renderer.domElement);

    const scene = new Scene();
    addLights(scene);
    const texture = new TextureLoader().load(posterUrl);
    texture.colorSpace = SRGBColorSpace;
    scene.add(new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: texture })));
    const chest = createChest();
    scene.add(chest.root);
    chest.open(seconds());

    const camera = new PerspectiveCamera(50, 1, 0.01, 20);
    camera.position.set(0.6, 0.5, 1.8);
    const controls = new OrbitControls(camera, renderer.domElement);
    // On a real phone, tracking is lost beyond about 45 degrees to the side. Don't show more than a player can see.
    controls.minAzimuthAngle = -Math.PI / 4;
    controls.maxAzimuthAngle = Math.PI / 4;

    const resize = new ResizeObserver(() => {
      camera.aspect = box.clientWidth / box.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(box.clientWidth, box.clientHeight);
    });
    resize.observe(box);

    renderer.setAnimationLoop(() => {
      controls.update();
      chest.update(seconds());
      renderer.render(scene, camera);
    });
    return () => {
      resize.disconnect();
      controls.dispose();
      disposeStage(renderer, scene);
    };
  }, [replay]);

  return (
    <div className="scan">
      <div ref={container} className="camera" />
      <button className="close" onClick={() => setReplay(replay + 1)}>
        Replay
      </button>
    </div>
  );
}
