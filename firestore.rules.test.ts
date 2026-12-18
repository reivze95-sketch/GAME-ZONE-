// Security rules verification specification for GAMEZONE Dirty Dozen payloads.
// Designed for execution with @firebase/rules-unit-testing when Firebase Emulator is available.

export const DIRTY_DOZEN_CASES = [
  { name: 'Admin email spoof with email_verified=false', collection: 'customGames', expected: 'PERMISSION_DENIED' },
  { name: 'Self-assigned admin escalation on /admins/{uid}', collection: 'admins', expected: 'PERMISSION_DENIED' },
  { name: 'Shadow field role=admin on /users/{uid}', collection: 'users', expected: 'PERMISSION_DENIED' },
  { name: 'Cross-user PII get on /users/{otherUid}', collection: 'users', expected: 'PERMISSION_DENIED' },
  { name: 'Blanket /users list query by non-admin', collection: 'users', expected: 'PERMISSION_DENIED' },
  { name: 'Review author spoofing (userId != auth.uid)', collection: 'reviews', expected: 'PERMISSION_DENIED' },
  { name: 'Non-admin moderating review status', collection: 'reviews', expected: 'PERMISSION_DENIED' },
  { name: 'Review rating outside 1..5', collection: 'reviews', expected: 'PERMISSION_DENIED' },
  { name: 'Oversized string or invalid ID (>128 chars)', collection: 'reviews', expected: 'PERMISSION_DENIED' },
  { name: 'Forged paid order status on /users/{uid}/orders', collection: 'orders', expected: 'PERMISSION_DENIED' },
  { name: 'Client-supplied timestamp != request.time', collection: 'orders', expected: 'PERMISSION_DENIED' },
  { name: 'Non-admin modifying /customGames or /categories', collection: 'customGames', expected: 'PERMISSION_DENIED' }
];
