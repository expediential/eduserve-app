import forge from 'node-forge';
import { campusProfileEmail } from './googleCampusProfile';

function decode(segment: string) {
  if (!/^[A-Za-z0-9_-]+$/.test(segment)) throw new Error('Invalid Google identity.');
  const base64 = segment.replace(/-/g, '+').replace(/_/g, '/');
  return forge.util.decode64(base64.padEnd(Math.ceil(base64.length / 4) * 4, '='));
}

export function verifyGoogleIdentity(token: string, certificates: Record<string, string>, audience: string, subject: string, now = Date.now()) {
  const segments = token.split('.');
  if (segments.length !== 3) throw new Error('Invalid Google identity.');
  const [header, payload, signature] = segments;
  const metadata = JSON.parse(forge.util.decodeUtf8(decode(header)));
  if (metadata.alg !== 'RS256' || typeof metadata.kid !== 'string' ||
      !Object.prototype.hasOwnProperty.call(certificates, metadata.kid)) throw new Error('Unrecognized Google signing key.');
  const certificate = forge.pki.certificateFromPem(certificates[metadata.kid]);
  const key = certificate.publicKey as forge.pki.rsa.PublicKey;
  const digest = forge.md.sha256.create().update(header + '.' + payload).digest().getBytes();
  if (!key.verify(digest, decode(signature))) throw new Error('Invalid Google signature.');
  const claims = JSON.parse(forge.util.decodeUtf8(decode(payload)));
  if (!audience || claims.aud !== audience || !['accounts.google.com', 'https://accounts.google.com'].includes(claims.iss) ||
      !Number.isSafeInteger(claims.exp) || claims.exp * 1000 <= now) throw new Error('Google identity expired or issued for another app.');
  const email = campusProfileEmail(claims, subject);
  return { email, expiresAt: Math.min(claims.exp * 1000, now + 15 * 60 * 1000) };
}

let cached: { keys: Record<string, string>; until: number } | undefined;

export async function googleCertificates(signal: AbortSignal) {
  if (cached && cached.until > Date.now()) return cached.keys;
  const response = await fetch('https://www.googleapis.com/oauth2/v1/certs', { signal });
  if (!response.ok) throw new Error('Google certificates unavailable.');
  const keys = await response.json();
  const maxAge = Number(response.headers.get('cache-control')?.match(/\bmax-age=(\d+)/i)?.[1] ?? 0);
  const age = Number(response.headers.get('age') ?? 0);
  cached = { keys, until: Date.now() + Math.max(0, maxAge - age) * 1000 };
  return keys as Record<string, string>;
}
