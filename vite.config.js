/** Configures React compilation and relative asset paths for static hosting. */
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({ plugins: [react()], base: './' });
