import type { Request, Response } from 'express';

const publicClients = new Set<Response>();
const adminClients = new Set<Response>();

function initSseStream(res: Response) {
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();
  res.write(': connected\n\n');
}

export function attachPublicStream(req: Request, res: Response) {
  initSseStream(res);
  publicClients.add(res);

  const heartbeat = setInterval(() => {
    res.write(': keepalive\n\n');
  }, 25000);

  req.on('close', () => {
    clearInterval(heartbeat);
    publicClients.delete(res);
  });
}

export function attachAdminStream(req: Request, res: Response) {
  initSseStream(res);
  adminClients.add(res);

  const heartbeat = setInterval(() => {
    res.write(': keepalive\n\n');
  }, 25000);

  req.on('close', () => {
    clearInterval(heartbeat);
    adminClients.delete(res);
  });
}

export function broadcastPublic(event: string, payload: unknown) {
  const frame = `event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const client of publicClients) {
    try {
      client.write(frame);
    } catch {
      publicClients.delete(client);
    }
  }
}

export function broadcastAdmin(event: string, payload: unknown) {
  const frame = `event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const client of adminClients) {
    try {
      client.write(frame);
    } catch {
      adminClients.delete(client);
    }
  }
}
