import pkg from 'agora-token';
const { RtcTokenBuilder, RtcRole } = pkg;
import dotenv from 'dotenv';
dotenv.config();

export const generateToken = (req, res) => {
  try {
    const { channelName } = req.params;
    let { uid, role, expireTime } = req.query;

    if (!channelName) {
      return res.status(400).json({ error: 'channelName is required' });
    }

    const appId = process.env.AGORA_APP_ID;
    const appCertificate = process.env.AGORA_APP_CERTIFICATE;

    if (!appId || !appCertificate) {
      return res.status(500).json({ error: 'Agora App ID and Certificate are required in .env' });
    }

    // Default values
    // Using 0 as uid means Agora will assign one automatically
    const uidNum = uid ? parseInt(uid, 10) : 0;
    
    // Role: PUBLISHER (1) or SUBSCRIBER (2)
    const roleNum = role === 'subscriber' ? RtcRole.SUBSCRIBER : RtcRole.PUBLISHER;
    
    // Default expiration: 2 hours (in seconds)
    const expireTimeNum = expireTime ? parseInt(expireTime, 10) : 7200;
    
    // Current timestamp
    const currentTime = Math.floor(Date.now() / 1000);
    const privilegeExpireTime = currentTime + expireTimeNum;

    // Generate token
    const token = RtcTokenBuilder.buildTokenWithUid(
      appId,
      appCertificate,
      channelName,
      uidNum,
      roleNum,
      expireTimeNum,
      privilegeExpireTime
    );

    res.json({ token, uid: uidNum });
  } catch (error) {
    console.error('Error generating Agora token:', error);
    res.status(500).json({ error: 'Failed to generate token' });
  }
};
