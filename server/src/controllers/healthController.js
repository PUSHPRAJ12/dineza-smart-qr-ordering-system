import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import env from '../config/env.js';
import { isCloudinaryConfigured } from '../config/cloudinary.js';
import { getDBStatus } from '../config/db.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TUNNEL_URL_FILE = path.resolve(__dirname, '../../.tunnel-url');

const isVirtualAdapter = (name = '') =>
  /vethernet|wsl|hyper-v|virtualbox|vmware|loopback|docker|bluetooth|teredo|isatap/i.test(name);

const getLanIp = () => {
  const nets = os.networkInterfaces();
  const candidates = [];
  for (const name of Object.keys(nets)) {
    if (isVirtualAdapter(name)) continue;
    for (const net of nets[name] || []) {
      if (
        net.family === 'IPv4' &&
        !net.internal &&
        !net.address.startsWith('169.254.')
      ) {
        candidates.push({ name, address: net.address });
      }
    }
  }
  const wifi = candidates.find((c) => /wi-?fi|wlan/i.test(c.name));
  const eth = candidates.find((c) => /ethernet|lan/i.test(c.name));
  return wifi?.address || eth?.address || candidates[0]?.address || 'localhost';
};

const getPublicUrl = () => {
  if (process.env.PUBLIC_URL?.trim()) {
    return process.env.PUBLIC_URL.trim().replace(/\/$/, '');
  }
  try {
    if (fs.existsSync(TUNNEL_URL_FILE)) {
      const raw = fs.readFileSync(TUNNEL_URL_FILE, 'utf8').trim();
      if (/^https?:\/\/[a-z0-9.-]+(:\d+)?$/i.test(raw)) {
        return raw.replace(/\/$/, '');
      }
    }
  } catch {
    // Ignore unreadable tunnel file
  }
  return null;
};

export const getHealth = asyncHandler(async (_req, res) => {
  const lanIp = getLanIp();
  const publicUrl = getPublicUrl();

  const healthPayload = {
    service: 'smart-qr-ordering-api',
    status: 'ok',
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    network: {
      lanIp,
      port: env.port,
      lanUrl: lanIp !== 'localhost' ? `http://${lanIp}:${env.port}` : null,
      publicUrl,
    },
    database: {
      provider: 'MongoDB Atlas',
      state: getDBStatus(),
    },
    storage: {
      cloudinaryConfigured: isCloudinaryConfigured(),
    },
  };

  res.status(200).json(new ApiResponse(200, healthPayload, 'API is healthy'));
});
