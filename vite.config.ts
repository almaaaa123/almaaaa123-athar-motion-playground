import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';

// base './' so the built playground works from any folder (and as a hosted artifact)
export default defineConfig({plugins: [react()], base: './', publicDir: false});
