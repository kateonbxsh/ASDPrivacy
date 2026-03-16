# ASD Privacy Prototype

This project is a runnable TypeScript monorepo prototype demonstrating privacy-preserving storage and recovery of ASD preference vectors.

## Stack
- Frontend: React + TypeScript + Vite
- Backend: Node.js + Express + TypeScript
- ORM/DB: Prisma + SQLite
- Crypto:
  - Password hashing: argon2id
  - Deterministic seed derivation: `crypto.scryptSync(password, salt, 32)`
  - Vector encryption: AES-256-GCM with random DEK
  - DEK wrapping: AES-256-GCM with server KEK
- Math: mathjs (matrix multiply + inverse)

## Monorepo Structure
- `client/`: UI (Signup, Login, Dashboard, Demo/Proof)
- `server/`: API, auth/privacy pipeline, Prisma schema
- `shared/`: questionnaire schema, vector dimension ordering, shared types

## ASD Preference Vector
Questionnaire dimensions (fixed order):
1. avoidNoise
2. avoidCrowds
3. avoidBrightLight
4. avoidConstruction
5. preferSamePath
6. preferTram
7. preferMetro
8. preferBus

Each slider is `0..100` in the UI and normalized server-side to `[0,1]`.

## Privacy Pipeline (Signup)
1. Validate questionnaire and build exact numeric vector `x` in fixed shared order.
2. Hash password with argon2id.
3. Generate random `salt`.
4. Derive deterministic seed from `(password, salt)` using `scryptSync`.
5. Deterministically generate per-user invertible matrix `K_u`.
6. Compute transformed vector `y = K_u * x`.
7. Generate random DEK (32 bytes).
8. Encrypt `y` with AES-256-GCM + DEK.
9. Wrap DEK with server KEK (AES-256-GCM).
10. Store only encrypted artifacts, salt, and dimension.

Never stored:
- Raw vector `x`
- Matrix `K_u`
- Raw password

## Automatic Recovery (Login, no dedicated recover endpoint)
1. Verify password against argon2 hash.
2. Load encrypted sensitive profile and stored salt.
3. Re-derive seed from entered password + salt.
4. Regenerate `K_u` deterministically.
5. Unwrap DEK with KEK.
6. Decrypt stored transformed vector `y`.
7. Recover `x' = K_u^-1 * y`.
8. Keep `x'` in authenticated session memory (not persisted).

## Database Separation
Prisma models:
- `User`: identity (`id`, `email`, `passwordHash`, `createdAt`)
- `SensitiveProfile`: encrypted profile artifacts (`encryptedVector`, `iv/auth tags`, wrapped DEK fields, `salt`, `vectorDimension`, `createdAt`)
- `UserProfileLink`: explicit architectural link between identity and sensitive profile

This demonstrates separation of identity and sensitive encrypted data.

## Run Locally
1. Install dependencies:
```bash
npm install
```
2. Configure environment:
```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```
3. Set a real 32-byte KEK in base64:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```
4. Initialize Prisma:
```bash
npm run db:generate
npm run db:push
```
5. Start app:
```bash
npm run dev
```
- Client: `http://localhost:5173`
- Server: `http://localhost:4000`

## HTTPS/TLS Notes
- In production, terminate TLS at a reverse proxy/load balancer (recommended).
- Optional local HTTPS is supported by setting in `server/.env`:
  - `HTTPS=true`
  - `SSL_KEY_PATH=/path/to/key.pem`
  - `SSL_CERT_PATH=/path/to/cert.pem`

## Demo Page Proof
The Demo page shows:
- Questionnaire values
- Normalized vector `x`
- Transformation explanation (`y = K_u * x`)
- Stored encrypted representation (identity and sensitive data separated)
- Recovered vector `x'` after login
- Numeric comparison `|x_i - x'_i| < 1e-6`

## Privacy Limitations
- This is a prototype, not a full production-hardening package.
- Recovery is intentionally reversible for authorized authentication.
- Because reconstruction occurs server-side, the server transiently holds the recovered vector in memory during authenticated session handling.
- Session storage is in-memory Express session for demo simplicity.
