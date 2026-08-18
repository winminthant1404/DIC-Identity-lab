# DID + Verifiable Credential Friendly Full-Stack Demo

This project combines four learning topics in one flow:

- W3C Decentralized Identifiers (DIDs)
- W3C Verifiable Credentials (VCs)
- Next.js App Router with Tailwind CSS
- React Native with Expo

The `issuer-web` application acts as both a learning issuer and verifier. The
`holder-wallet` Expo application requests a credential, stores it locally, and
asks the verifier endpoint to validate it.

## Friendly behavior in this version

- A short holder identifier such as `holder2` is accepted and visibly converted
  to `did:example:holder2`.
- Issuance errors and verification results are displayed separately.
- A failed issuance clears the previous JWT so an old credential cannot be
  mistaken for the new request.
- The web page explains the issuer, holder, and verifier roles before the form.
- Successful issuance shows the exact normalized holder DID and the next step.
- Technical verification output is available under an optional details panel.

The repository root intentionally has no `package.json`; `issuer-web` and
`holder-wallet` are two separate applications. Run `npm install` inside each
application directory, not in the repository root.

## Architecture

```text
Next.js issuer UI/API             Expo holder wallet
---------------------             ------------------
Create issuer did:web             Enter holder DID
Create credential claims   --->   Request credential
Sign application/vc+jwt    --->   Store compact JWT
Publish DID document        <---   Submit JWT for verification
Verify signature + claims   --->   Display verified result
```

The issuer private key stays on the Next.js server. It must never be placed in
the browser bundle or in the Expo app.

## 1. Start the Next.js issuer

```bash
cd issuer-web
npm install
npm run dev
```

Open `http://localhost:3000`.

By default, the learning server creates an in-memory Ed25519 key pair. The key
changes when the server restarts. To keep a stable development key:

```bash
node scripts/generate-issuer-key.mjs
```

Copy the printed variables into `.env.local`. The generated key is for local
learning only. A production issuer should use a KMS or HSM, controlled key
rotation, audit logs, authentication, authorization, and a persistent
credential/status database.

## 2. Start the Expo holder wallet

```bash
cd ../holder-wallet
npm install
npx expo install --fix
npx expo start
```

Set `EXPO_PUBLIC_ISSUER_API_URL` in `.env`:

```text
# Android emulator
EXPO_PUBLIC_ISSUER_API_URL=http://10.0.2.2:3000

# iOS simulator
EXPO_PUBLIC_ISSUER_API_URL=http://localhost:3000

# Physical phone: replace with the computer's LAN address
EXPO_PUBLIC_ISSUER_API_URL=http://192.168.1.20:3000
```

The phone and development computer must be able to reach each other. Plain HTTP
is acceptable only for local learning. Use HTTPS in real deployments.

## Demo flow

1. Open the web application and inspect the issuer DID document.
2. Enter a short holder ID such as `holder2`, or a full DID, plus the learner
   name and course.
3. Issue a signed credential from either the web UI or mobile wallet.
4. The Expo app stores the compact credential with `expo-secure-store`.
5. Submit the credential to the verification API.
6. The verifier checks the JOSE signature, issuer, media type, and validity time.

### Recommended first test

1. Start `issuer-web` and open `http://localhost:3000`.
2. Enter `holder2`, `Khin TZ`, and `DID Fundamentals`.
3. Select **Issue signed credential**. Confirm the UI shows
   `did:example:holder2`.
4. Select **Verify credential**. Confirm the result says the credential is
   authentic.
5. Change one character in the JWT and verify again. The signature check should
   fail, demonstrating tamper detection.

## Important limitations

This is an educational implementation, not a production identity platform.

- The default `did:web:localhost%3A3000` is for local demonstration.
- The fallback signing key is ephemeral.
- The verifier trusts one locally configured issuer.
- Credential status and revocation are not implemented.
- Holder authentication and proof of possession are not implemented.
- Selective disclosure and verifiable presentations are not implemented.
- The mobile app calls a remote verifier instead of resolving and verifying the
  DID document entirely on-device.
- SecureStore is intended for small values. A production wallet may encrypt a
  local database and keep only encryption keys in SecureStore.

## Standards and framework references

- https://www.w3.org/TR/did-1.0/
- https://www.w3.org/TR/vc-data-model-2.0/
- https://www.w3.org/TR/vc-jose-cose/
- https://nextjs.org/docs/app
- https://tailwindcss.com/docs/installation/framework-guides/nextjs
- https://docs.expo.dev/more/create-expo/
- https://docs.expo.dev/versions/latest/sdk/securestore/
