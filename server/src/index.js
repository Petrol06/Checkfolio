import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import { assertConfig, config } from './config.js';
import { handleError } from './errors.js';
import authRouter from './routes/auth.js';
import backlogRouter from './routes/backlog.js';
import gamesRouter from './routes/games.js';

assertConfig();

const app = express();

app.use(
  cors({
    origin: config.clientOrigin,
    credentials: true
  })
);
app.use(express.json());
app.use(cookieParser());

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.use('/api/auth', authRouter);
app.use('/api/backlog', backlogRouter);
app.use('/api/games', gamesRouter);
app.use(handleError);

app.listen(config.port, () => {
  console.log(`API running on http://localhost:${config.port}`);
});
