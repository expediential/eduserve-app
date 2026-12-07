import { generateKeyPairSync, sign } from 'node:crypto';
import forge from 'node-forge';
import { describe, expect, it } from 'vitest';
import { verifyGoogleIdentity } from '../src/services/googleIdentity';

const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const cert = forge.pki.createCertificate();
cert.publicKey = forge.pki.publicKeyFromPem(publicKey.export({ format: 'pem', type: 'spki' }).toString());
cert.sign(forge.pki.privateKeyFromPem(privateKey.export({ format: 'pem', type: 'pkcs8' }).toString()), forge.md.sha256.create());
const certs = { fixture: forge.pki.certificateToPem(cert) };
const now = Date.now();
const claims = { iss: 'https://accounts.google.com', aud: 'test-app', exp: Math.floor(now / 1000) + 300,
  sub: 'student-id', email: 'student@karunya.edu', email_verified: true, hd: 'karunya.edu' };
function token(changes = {}) {
  const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString('base64url');
  const input = encode({ alg: 'RS256', kid: 'fixture' }) + '.' + encode({ ...claims, ...changes });
  return input + '.' + sign('RSA-SHA256', Buffer.from(input), privateKey).toString('base64url');
}
describe('native campus identity', () => {
  it('honors Google’s signed domain and expiry', () => {
    expect(verifyGoogleIdentity(token(), certs, 'test-app', 'student-id', now)).toEqual({ email: claims.email, expiresAt: claims.exp * 1000 });
  });
  it.each([{ hd: 'gmail.com' }, { aud: 'other' }, { iss: 'unknown' }, { exp: 1 }, { sub: 'other' }])('rejects invalid claims %o', change => {
    expect(() => verifyGoogleIdentity(token(change), certs, 'test-app', 'student-id', now)).toThrow();
  });
  it('rejects a modified signature', () => {
    const pieces = token().split('.');
    pieces[2] = (pieces[2][0] === 'A' ? 'B' : 'A') + pieces[2].slice(1);
    expect(() => verifyGoogleIdentity(pieces.join('.'), certs, 'test-app', 'student-id', now)).toThrow();
  });
});
