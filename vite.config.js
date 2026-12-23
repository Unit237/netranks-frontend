import { defineConfig, transformWithEsbuild } from 'vite'
import react from '@vitejs/plugin-react-swc'
import { visualizer } from 'rollup-plugin-visualizer';

export default defineConfig({
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:7192',
        changeOrigin: true,
        secure: false,
        ws: true,
      },
    }
  },
  define:{
    // Inject build date at build time
    __BUILD_TIMESTAMP__: JSON.stringify((() => {
      const now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const day = String(now.getDate()).padStart(2, '0');
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      return `${year}${month}${day}_${hours}${minutes}`;
    })()),
  },
  plugins: [
    {
      name: 'treat-js-files-as-jsx',
      async transform(code, id) {
        if (!id.match(/src\/.*\.js$/)) return null

        // Use the exposed transform from vite, instead of directly
        // transforming with esbuild
        return transformWithEsbuild(code, id, {
          loader: 'jsx',
          jsx: 'automatic',
        })
      },
    },
    react(),
    visualizer(),
  ],

  optimizeDeps: {
    force: true,
    esbuildOptions: {
      loader: {
        '.js': 'jsx',
      },
    },
  },

  build: {
    rollupOptions: {
      output: {
        // inlineDynamicImports: true, // when you uncomment this, everything is bundled in a single file, which is very bad for the initial opening speed of the site, but it can be used for debugging purposes to see how big the entire site is, although it is unnecessary after rollup-plugin-visualizer...
        manualChunks: id => {
          if (id.includes("node_modules")) {
            //return "vendor";
            //return "vendor/" + id.match("node_modules/([^/]+)/")[1]; // It was for debugging purposes but thanks to rollup-plugin-visualizer this is no longer necessary
          }
          if (id.includes("translations")) {
            // TODO: Load languages ​​with dynamic import
            // -> import("./translations/en-GB.js")
            // -> import("./translations/tr-TR.js")
            //return "translations/" + id.match("translations/([^\.]+)")[1]; // group language files separately
          }
          //return "src";
          //return id.match(".*/([^/]+)/")?.[1]; // last folder // TODO: Instead, we can end the folder names with _bundle and group them that way.
          //return "src/" + id.match("src/([^/]+)/")?.[1];
        },
      },
    },
  },
})