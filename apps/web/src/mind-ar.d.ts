// MindAR ships no types. These cover only what we use, checked against version 1.2.5.
declare module 'mind-ar/dist/mindar-image-three.prod.js' {
  import type { Group, PerspectiveCamera, Scene, WebGLRenderer } from 'three';

  export class MindARThree {
    constructor(options: {
      container: HTMLElement;
      imageTargetSrc: string;
      uiLoading?: 'yes' | 'no';
      uiScanning?: 'yes' | 'no';
      uiError?: 'yes' | 'no';
      filterMinCF?: number;
      filterBeta?: number;
      missTolerance?: number;
    });
    scene: Scene;
    camera: PerspectiveCamera;
    renderer: WebGLRenderer;
    // Both are missing until start() gets that far.
    video?: HTMLVideoElement;
    controller?: { dispose(): void };
    start(): Promise<void>;
    addAnchor(targetIndex: number): {
      group: Group;
      onTargetFound: (() => void) | null;
      onTargetLost: (() => void) | null;
    };
  }
}
