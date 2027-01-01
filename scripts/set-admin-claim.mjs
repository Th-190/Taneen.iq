/**
 * Trusted operator-only script to assign or revoke Firebase Custom Claim `{ admin: true }`.
 *
 * SECURITY REQUIREMENTS:
 * - NEVER import or bundle this script in the frontend.
 * - NEVER commit service account JSON keys to Git.
 * - Run only from a trusted machine or Cloud Shell with GOOGLE_APPLICATION_CREDENTIALS set.
 * - Do NOT remove the bootstrapped email fallback in rules until after verifying
 *   every admin can sign out, sign back in, and perform Firestore + Storage operations.
 *
 * Usage (requires firebase-admin installed in a separate operator environment):
 *   GOOGLE_APPLICATION_CREDENTIALS=/path/to/service-account.json \
 *   node scripts/set-admin-claim.mjs grant <USER_UID>
 *   node scripts/set-admin-claim.mjs revoke <USER_UID>
 */

import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

const [action, uid] = process.argv.slice(2);

if (!action || !uid || (action !== 'grant' && action !== 'revoke')) {
  console.error('Usage: node scripts/set-admin-claim.mjs <grant|revoke> <USER_UID>');
  process.exit(1);
}

initializeApp({ credential: applicationDefault() });

const auth = getAuth();
const user = await auth.getUser(uid);

if (action === 'grant' && !user.emailVerified) {
  console.error('Refusing to grant admin claim to an unverified email account.');
  process.exit(1);
}

const existingClaims = user.customClaims || {};
const nextClaims =
  action === 'grant'
    ? { ...existingClaims, admin: true }
    : Object.fromEntries(Object.entries(existingClaims).filter(([k]) => k !== 'admin'));

await auth.setCustomUserClaims(uid, nextClaims);
console.log(
  `Custom claim updated (${action}) for UID ${uid}. User must sign out and back in to refresh ID token.`
);
