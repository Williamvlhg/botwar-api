import express from 'express';
import http from 'http';
import { WebSocketServer } from 'ws';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

const port = 3000;

// Servir un fichier client simple pour le test
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Gérer les connexions WebSocket
wss.on('connection', (ws) => {
  console.log('Client connected');

  ws.on('message', (message) => {
    try {
      const command = JSON.parse(message);
      console.log('Received command:', command);

      // Ici, vous traiteriez la commande et construiriez la réponse finale.
      // Pour l'instant, nous allons simplement la renvoyer à tous les clients.
      const response = {
        move: command.move || 'STAY',
        action: command.action || 'NONE',
      };

      if (command.action === 'BOMB') {
        response.bombType = command.bombType || 'proximity'; // 'proximity' par défaut
      }

      // Diffuser la commande formatée à tous les clients connectés (y compris l'expéditeur)
      wss.clients.forEach((client) => {
        if (client.readyState === client.OPEN) {
          client.send(JSON.stringify(response));
        }
      });

    } catch (error) {
      console.error('Failed to process message:', error);
    }
  });

  ws.on('close', () => {
    console.log('Client disconnected');
  });
});

// Démarrer le serveur
if (process.env.NODE_ENV !== 'test') {
  server.listen(port, () => {
    console.log(`Server with WebSocket listening on http://localhost:${port}`);
  });
}

export { app, server, wss }; // Exporter pour les tests