import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e',
  timeout: 90_000,
  workers: 1, // AR without a graphics card is heavy; parallel tests would slow each other down
  use: {
    baseURL: 'http://localhost:4173',
    channel: 'chrome', // the installed Chrome, so there is no extra browser to download
    launchOptions: {
      args: [
        // A fake camera that films the poster. The file is one JPEG frame, which Chrome repeats.
        '--use-fake-device-for-media-stream',
        '--use-fake-ui-for-media-stream',
        `--use-file-for-fake-video-capture=${import.meta.dirname}/e2e/poster.mjpeg`,
        // Draw 3D in software, because CI machines have no graphics card.
        '--use-angle=swiftshader',
        '--enable-unsafe-swiftshader',
      ],
    },
  },
  webServer: { command: 'npx vite preview --port 4173 --strictPort', url: 'http://localhost:4173', reuseExistingServer: false },
});
