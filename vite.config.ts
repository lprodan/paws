import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
    // The site is served from https://lprodan.github.io/paws/
    base: '/paws/',
    plugins: [react()],
    build: {outDir: 'build'},
});
