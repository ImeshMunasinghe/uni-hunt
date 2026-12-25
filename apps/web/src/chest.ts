import {
  BoxGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PlaneGeometry,
  Shape,
  SRGBColorSpace,
} from 'three';

// Units: 1 = poster width. x is right, y is up, z comes out of the poster towards the player.
const WIDTH = 0.56;
const HEIGHT = 0.27;
const DEPTH = 0.36;
const WALL = 0.03;

const INK = 0x10283a;
const CORAL = 0xee5a43;
const SUN = 0xf8c537;
const CONFETTI_COLORS = [CORAL, SUN, 0xeaf4f0, 0x14707a, 0x7fcfb4];
const CONFETTI_COUNT = 90;

// When each part of the animation starts, in seconds after the poster is found.
const LID_AT = 0.6;
const STAR_AT = 0.9;

/** How far an animation step is, from 0 (not started) to 1 (finished). */
const progress = (time: number, start: number, duration: number) =>
  Math.min(1, Math.max(0, (time - start) / duration));

/** Turns steady 0-to-1 progress into a movement that goes slightly too far, then settles. */
const overshoot = (t: number) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;

function box(width: number, height: number, depth: number, color: number, x = 0, y = 0, z = 0) {
  const mesh = new Mesh(new BoxGeometry(width, height, depth), new MeshStandardMaterial({ color }));
  mesh.position.set(x, y, z);
  return mesh;
}

/** Half a cylinder lying on its side. */
function halfRound(radius: number, width: number, color: number, x = 0) {
  const mesh = new Mesh(
    new CylinderGeometry(radius, radius, width, 24, 1, false, 0, Math.PI),
    // DoubleSide, because the hollow inside shows when the lid is open.
    new MeshStandardMaterial({ color, side: DoubleSide }),
  );
  mesh.rotation.z = Math.PI / 2;
  // The lid group sits on the hinge, so the lid itself starts half a depth in front of it.
  mesh.position.set(x, 0, DEPTH / 2);
  return mesh;
}

function createLid() {
  const lid = new Group();
  // A group turns around its own origin. Placing that on the top back edge makes the edge a hinge.
  lid.position.set(0, HEIGHT / 2, -DEPTH / 2);
  lid.add(halfRound(DEPTH / 2, WIDTH, CORAL));
  for (const x of [-0.19, 0.19]) lid.add(halfRound(DEPTH / 2 + 0.012, 0.055, SUN, x));
  return lid;
}

function createStar() {
  const shape = new Shape();
  for (let i = 0; i < 10; i++) {
    const radius = i % 2 ? 0.06 : 0.135; // inner and outer points take turns
    const angle = Math.PI / 2 + (i * Math.PI) / 5;
    const point = [radius * Math.cos(angle), radius * Math.sin(angle)] as const;
    if (i === 0) shape.moveTo(...point);
    else shape.lineTo(...point);
  }
  const geometry = new ExtrudeGeometry(shape, { depth: 0.035, bevelSize: 0.01, bevelThickness: 0.01 });
  geometry.center();
  return new Mesh(geometry, new MeshStandardMaterial({ color: SUN, emissive: 0x7a5200, emissiveIntensity: 0.5 }));
}

/** The clue: one big character on the chest's right side, hidden from anyone standing straight in front. */
function createClue(symbol: string) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const pen = canvas.getContext('2d')!;
  pen.fillStyle = '#eaf4f0';
  pen.fillRect(0, 0, 128, 128);
  pen.fillStyle = '#10283a';
  pen.font = '900 112px system-ui, sans-serif';
  pen.textAlign = 'center';
  pen.textBaseline = 'middle';
  pen.fillText(symbol, 64, 70);

  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  const clue = new Mesh(new PlaneGeometry(0.22, 0.22), new MeshBasicMaterial({ map }));
  clue.rotation.y = Math.PI / 2; // turn to face right
  clue.position.x = WIDTH / 2 + 0.002; // just off the wall, or the two surfaces flicker
  return clue;
}

function createConfetti() {
  // One InstancedMesh draws all pieces in a single call, which matters on weak phones.
  const mesh = new InstancedMesh(
    new PlaneGeometry(0.03, 0.045),
    new MeshBasicMaterial({ side: DoubleSide }),
    CONFETTI_COUNT,
  );
  mesh.frustumCulled = false; // three.js only knows where the first piece is and might hide them all
  mesh.visible = false;

  const pieces = Array.from({ length: CONFETTI_COUNT }, (_, i) => {
    mesh.setColorAt(i, new Color(CONFETTI_COLORS[i % CONFETTI_COLORS.length]));
    const angle = Math.random() * 2 * Math.PI;
    const speed = 0.2 + Math.random() * 0.6;
    return { x: Math.cos(angle) * speed, y: 1 + Math.random() * 0.7, z: Math.sin(angle) * speed, spin: Math.random() * 6 };
  });

  const helper = new Object3D(); // reused to work out each piece's position
  return {
    mesh,
    update(time: number) {
      mesh.visible = time > 0 && time < 2.4;
      if (!mesh.visible) return;
      pieces.forEach((piece, i) => {
        // Thrown upwards, then pulled down by gravity.
        helper.position.set(piece.x * time, 0.1 + piece.y * time - 0.75 * time ** 2, piece.z * time);
        helper.rotation.set(piece.spin + time * 5, piece.spin + time * 4, time * 3);
        helper.scale.setScalar(1 - progress(time, 1.9, 0.5));
        helper.updateMatrix();
        mesh.setMatrixAt(i, helper.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}

export function createChest() {
  const root = new Group();
  root.scale.setScalar(0.8); // leaves some of the poster visible around it
  const chest = new Group();
  chest.position.set(0, -0.12, 0.25);
  chest.rotation.x = 0.4; // tip it forward, so the player can see inside
  root.add(chest);

  chest.add(
    box(WIDTH, WALL, DEPTH, INK, 0, -HEIGHT / 2),
    box(WIDTH, HEIGHT, WALL, CORAL, 0, 0, DEPTH / 2),
    box(WIDTH, HEIGHT, WALL, CORAL, 0, 0, -DEPTH / 2),
    box(WALL, HEIGHT, DEPTH, CORAL, -WIDTH / 2 + WALL / 2),
    box(WALL, HEIGHT, DEPTH, CORAL, WIDTH / 2 - WALL / 2),
    box(0.055, HEIGHT, 0.02, SUN, -0.19, 0, DEPTH / 2 + 0.02),
    box(0.055, HEIGHT, 0.02, SUN, 0.19, 0, DEPTH / 2 + 0.02),
    box(0.12, 0.1, 0.03, SUN, 0, 0.06, DEPTH / 2 + 0.025),
    box(0.028, 0.05, 0.02, INK, 0, 0.055, DEPTH / 2 + 0.035),
  );
  const lid = createLid();
  const star = createStar();
  const confetti = createConfetti();
  chest.add(lid, star, createClue('7'), confetti.mesh);

  let openedAt: number | undefined;
  return {
    root,
    /** Starts the opening animation. Called every time the poster is found, so only the first call counts. */
    open(now: number) {
      openedAt ??= now;
    },
    /** Called before every frame. `now` is in seconds. */
    update(now: number) {
      // Everything is worked out from the time, not added up per frame, so slow and fast phones look the same.
      const time = openedAt === undefined ? 0 : now - openedAt;

      // Never exactly 0, because three.js cannot handle an object without any size.
      chest.scale.setScalar(Math.max(0.001, overshoot(progress(time, 0, 0.6))));
      lid.rotation.x = -1.75 * overshoot(progress(time, LID_AT, 0.6));

      const rise = progress(time, STAR_AT, 0.7);
      star.scale.setScalar(Math.max(0.001, rise));
      star.position.set(0, 0.45 * overshoot(rise) + Math.sin(now * 2.2) * 0.02, 0.1);
      star.rotation.y = now * 1.6;

      confetti.update(time - STAR_AT);
    },
  };
}
