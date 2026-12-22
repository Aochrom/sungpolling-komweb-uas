import crypto from 'crypto';

const COOKIE_NAME = 'voter_sid';
const UUID_V4_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const VALID_SAME_SITE = new Set(['lax', 'strict', 'none']);

export function hashVoterSid(voterSid) {
  return crypto.createHash('sha256').update(voterSid).digest('hex');
}

function resolveCookieOptions(req) {
  const isProduction = process.env.NODE_ENV === 'production';
  const envSecure = process.env.COOKIE_SECURE?.trim().toLowerCase();
  const envSameSite = process.env.COOKIE_SAME_SITE?.trim().toLowerCase();

  let secure =
    envSecure === 'true'
      ? true
      : envSecure === 'false'
        ? false
        : isProduction;

  let sameSite = VALID_SAME_SITE.has(envSameSite) ? envSameSite : null;

  if (!sameSite) {
    if (isProduction && secure && req.headers.origin) {
      try {
        const originHost = new URL(req.headers.origin).hostname;
        sameSite = originHost !== req.hostname ? 'none' : 'lax';
      } catch {
        sameSite = 'lax';
      }
    } else {
      sameSite = 'lax';
    }
  }

  // Browser menolak SameSite=None tanpa atribut Secure.
  if (sameSite === 'none') {
    secure = true;
  }

  return {
    httpOnly: true,
    sameSite,
    secure,
    maxAge: 1000 * 60 * 60 * 24 * 30, // 30 hari
    path: '/',
  };
}

export function cookieSession(req, res, next) {
  let voterSid = req.cookies?.[COOKIE_NAME];

  if (!voterSid || typeof voterSid !== 'string' || !UUID_V4_REGEX.test(voterSid)) {
    voterSid = crypto.randomUUID();

    res.cookie(COOKIE_NAME, voterSid, resolveCookieOptions(req));
  }

  req.voterSid = voterSid;
  req.voterSessionHash = hashVoterSid(voterSid);
  next();
}