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

app.use(express.json());

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

wss.on('connection', (ws) => {
  console.log('Client (WebSocket) connected');
});


app.post('/action', (req, res) => {
  const command = req.body;
  console.log('Received HTTP command:', command);

  const response = {
    move: command.move || 'STAY',
    action: command.action || 'NONE',
  };

  if (command.action === 'BOMB') {
    response.bombType = command.bombType || 'proximity';
  }
  res.json(response);
});


if (process.env.NODE_ENV !== 'test') {
  server.listen(port, () => {
    console.log(`Server listening on http://localhost:${port}`);
  });
}

export { app, server, wss };