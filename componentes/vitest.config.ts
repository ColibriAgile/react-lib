import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
    plugins: [react()],
    test: {
        environment: 'jsdom',
        globals: true,
        // `.teste`, e não `.test`: o Jest do Create React App roda todo `*.test.*` dentro do src do app, e a lib entra
        // como submódulo no src dos apps da react-lib.
        include: ['src/**/*.teste.{ts,tsx}'],
    },
});
