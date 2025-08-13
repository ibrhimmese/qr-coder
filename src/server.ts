import express, { Request, Response, NextFunction } from 'express';
import http from 'http';
import { env } from './env';
import authRoutes from './routes/auth';
import qrcodeRoutes from './routes/qrcode';
import cors from 'cors';

const app = express();

app.use(cors());
// Global middleware
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/qrcode', qrcodeRoutes);

// Healthcheck
app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({ status: 'ok' });
});

// Root route
app.get('/', (_req: Request, res: Response) => {
  res.send('Express + TypeScript is running');
});

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({ error: 'Not Found', path: req.path });
});

// Error handler
// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({ error: 'Internal Server Error' });
});

const server = http.createServer(app);

server.listen(env.port, '0.0.0.0', () => {
  console.log(`Server listening on http://192.168.1.11:${env.port}`);
});

export default app;

