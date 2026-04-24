import express from 'express';
import http from 'http';
import cors from 'cors';
import path from 'path';
import dotenv from 'dotenv';
import { initSocket } from './utils/socket';
import routes from './routes';

dotenv.config();

const app = express();
const httpServer = http.createServer(app);

initSocket(httpServer);

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.use('/api', routes);

app.get('/health', (_req, res) => {
  res.json({ success: true, message: 'Vibe API running' });
});

const PORT = process.env.PORT || 4000;
httpServer.listen(PORT, () => {
  console.log(`Vibe API running on http://localhost:${PORT}`);
});
