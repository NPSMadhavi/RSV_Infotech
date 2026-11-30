import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { handleContactSubmission } from './server/contactHandler.js';
import { handleAssistantChat } from './server/assistant/chatHandler.js';

function contactApiPlugin() {
  return {
    name: 'contact-api-plugin',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = req.url.split('?')[0];
        if (url === '/api/contact/submit') {
          return handleContactSubmission(req, res);
        }
        if (url === '/api/assistant/chat') {
          return handleAssistantChat(req, res);
        }
        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), contactApiPlugin()],
});
