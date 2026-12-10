import crypto from 'crypto';

const COOKIE_NAME = 'voter_sid';
const UUID_V4_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function hashVoterSid(voterSid) {
  return crypto.createHash('sha256').update(voterSid).digest('hex');
}

export function cookieSession(req, res, next) {
  let voterSid = req.cookies?.[COOKIE_NAME];

  if (!voterSid || typeof voterSid !== 'string' || !UUID_V4_REGEX.test(voterSid)) {
    voterSid = crypto.randomUUID();

    res.cookie(COOKIE_NAME, voterSid, {
      httpOnly: true,
      sameSite: 'Lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 1000 * 60 * 60 * 24 * 30, // 30 hari
      path: '/',
    });
  }

  req.voterSid = voterSid;
  req.voterSessionHash = hashVoterSid(voterSid);
  next();
}