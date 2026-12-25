import { BoxGeometry, Group, Mesh, MeshStandardMaterial } from 'three';

// [ME] Placeholder. Replace the inside of createChest with the real chest; keep what it returns.
// Units: 1 = poster width. x is right, y is up, z comes out of the poster towards the player.
export function createChest() {
  const root = new Group();
  const cube = new Mesh(new BoxGeometry(0.4, 0.4, 0.4), new MeshStandardMaterial({ color: 0xee5a43 }));
  cube.position.z = 0.2;
  root.add(cube);

  let openedAt: number | undefined;
  return {
    root,
    /** Starts the opening animation. Called every time the poster is found, so only the first call counts. */
    open(now: number) {
      openedAt ??= now;
    },
    /** Called before every frame. `now` is in seconds. */
    update(now: number) {
      const progress = openedAt === undefined ? 0 : Math.min(1, (now - openedAt) / 0.6);
      cube.scale.setScalar(Math.max(0.001, progress));
    },
  };
}
