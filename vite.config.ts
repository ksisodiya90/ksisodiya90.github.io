import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const LAZY_ASTRYX_RE =
  /CommandPalette|Typeahead|CodeBlock|Dialog|TextInput|SelectableCard|SegmentedControl|Banner|springs|SwipeActionsLayer|Kbd|Indicator|fieldParts|useTooltip/;

export default defineConfig({
  plugins: [react()],
  base: '/',
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react-dom') || id.includes('node_modules/react/')) {
            return 'react-vendor';
          }
          if (id.includes('node_modules/lucide-react')) {
            return 'icons';
          }
          if (id.includes('node_modules/@astryxdesign/theme-')) {
            return 'astryx-themes';
          }
          if (id.includes('node_modules/@astryxdesign/core/') && !LAZY_ASTRYX_RE.test(id)) {
            return 'astryx-core';
          }
          return undefined;
        },
      },
    },
  },
});
