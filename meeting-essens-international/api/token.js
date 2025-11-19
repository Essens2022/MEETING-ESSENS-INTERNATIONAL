import { AccessToken } from 'livekit-server-sdk';

// Această funcție rulează pe serverele Vercel
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const { roomName, participantName, role } = req.body;

  if (!roomName || !participantName) {
    return res.status(400).json({ error: 'Missing roomName or participantName' });
  }

  // Cheile sunt citite din Environment Variables (setate în Vercel Dashboard)
  const apiKey = process.env.LIVEKIT_API_KEY;
  const apiSecret = process.env.LIVEKIT_API_SECRET;
  const wsUrl = process.env.LIVEKIT_URL;

  if (!apiKey || !apiSecret || !wsUrl) {
    return res.status(500).json({ error: 'Server misconfigured' });
  }

  try {
    const at = new AccessToken(apiKey, apiSecret, {
      identity: participantName,
      name: participantName,
    });

    const isModerator = role === 'moderator';

    at.addGrant({
      roomJoin: true,
      room: roomName,
      canPublish: true,
      canSubscribe: true,
      canPublishData: true,
      roomAdmin: isModerator,
    });

    const token = await at.toJwt();

    return res.status(200).json({
      token,
      serverUrl: wsUrl,
    });
  } catch (error) {
    console.error("Error creating token:", error);
    return res.status(500).json({ error: 'Failed to generate token' });
  }
}