import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import app from './app-name.json';

// Hot reload needs an inline script, which is allowed only during development.
const devSecurity = {
  name: 'dev-security',
  apply: 'serve',
  transformIndexHtml: (html) => html.replace("default-src 'self';", "default-src 'self'; script-src 'self' 'unsafe-inline';"),
};

const appName = {
  name: 'app-name',
  transformIndexHtml: (html) => html.replace('%APP_NAME%', app.name),
};

export default defineConfig({
  base: './', // the app loads the files from disk
  plugins: [appName, devSecurity, react(), tailwindcss()],
});
