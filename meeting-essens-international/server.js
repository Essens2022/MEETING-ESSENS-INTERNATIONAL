import express from 'express';
import { AccessToken, RoomServiceClient } from 'livekit-server-sdk';
import dotenv from 'dotenv';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

// Load environment variables from .env file
dotenv.config();

const createToken = async (roomName, participantName, role) => {
  // If these are missing, ensure you have created a .env file
  const apiKey = process.env.LIVEKIT_API_KEY;
  const apiSecret = process.env.LIVEKIT_API_SECRET;
  const wsUrl = process.env.LIVEKIT_URL;

  if (!apiKey || !apiSecret || !wsUrl) {
    throw new Error("Server keys not configured");
  }

  const at = new AccessToken(apiKey, apiSecret, {
    identity: participantName,
    name: participantName,
  });

  // Permission setup based on role
  const isModerator = role === 'moderator';

  at.addGrant({
    roomJoin: true,
    room: roomName,
    canPublish: true,
    canSubscribe: true,
    canPublishData: true,
    // Moderator specific permissions
    roomAdmin: isModerator, 
  });

  return {
      token: await at.toJwt(),
      serverUrl: wsUrl
  };
};

const app = express();
const port = 3000;
const __dirname = path.dirname(fileURLToPath(import.meta.url));

app.use(cors());
app.use(express.json());

// API Endpoint to get Token
app.post('/api/token', async (req, res) => {
  const { roomName, participantName, role } = req.body;

  if (!roomName || !participantName) {
    return res.status(400).json({ error: 'Missing roomName or participantName' });
  }

  try {
    const data = await createToken(roomName, participantName, role);
    res.json(data);
  } catch (error) {
    console.error("Error generating token:", error);
    res.status(500).json({ error: error.message });
  }
});

// API Endpoint for Admin actions (Mute)
app.post('/api/admin/mute', async (req, res) => {
    const { roomName, identityToMute, mute } = req.body;
    
    const wsUrl = process.env.LIVEKIT_URL;
    const apiKey = process.env.LIVEKIT_API_KEY;
    const apiSecret = process.env.LIVEKIT_API_SECRET;

    if (!apiKey || !apiSecret || !wsUrl) {
        return res.status(500).json({ error: "Server keys not configured" });
    }

    try {
        const svc = new RoomServiceClient(wsUrl, apiKey, apiSecret);
        await svc.mutePublishedTrack(roomName, identityToMute, undefined, mute);
        res.json({ success: true });
    } catch (error) {
        console.error("Error executing admin command:", error);
        res.status(500).json({ error: "Failed to execute command" });
    }
});

// Serve static files from the 'dist' directory (Vite build output)
// Note: You must run 'npm run build' first for this folder to exist
app.use(express.static(path.join(__dirname, 'dist')));

// Handle React routing, return all requests to React app
app.get('*', (req, res) => {
    // Check if dist/index.html exists, otherwise warn user
    res.sendFile(path.join(__dirname, 'dist', 'index.html'), (err) => {
        if (err) {
            res.status(500).send("Application not built. Please run 'npm run build' first.");
        }
    });
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});