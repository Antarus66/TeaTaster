// Bundle the same shared controls for the protected Django document.
// The shell discovers the current session at runtime and uses native navigation.
import { defineConfig } from 'vite';
import { publicBuildSnapshot } from '#identity-profile';
import { aliases } from '#verification/aliases.mjs';

export default defineConfig({
  publicDir: false,
  base: '/wheel-controls/',
  resolve: { alias: aliases },
  define: {
    'process.env.NODE_ENV': JSON.stringify('production'),
    'process.env.TEA_IDENTITY_SNAPSHOT': JSON.stringify(publicBuildSnapshot(process.env)),
  },
  build: {
    outDir: 'public/wheel-controls',
    emptyOutDir: false,
    assetsInlineLimit: 0,
    rolldownOptions: {
      input: {
        admin: 'src/features/shell/components/WheelAdministration/mount.tsx',
        base: 'src/styles/globals.css',
      },
      // A single client entry has no server/client boundary to preserve.
      onwarn(warning, report) {
        if (warning.code !== 'MODULE_LEVEL_DIRECTIVE') report(warning);
      },
      output: {
        entryFileNames: '[name].js',
        assetFileNames: '[name][extname]',
      },
    },
  },
});
