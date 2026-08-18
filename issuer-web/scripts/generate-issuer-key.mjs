import { exportJWK, generateKeyPair } from "jose";

const issuerDid = process.env.ISSUER_DID ?? "did:web:localhost%3A3000";
const { privateKey, publicKey } = await generateKeyPair("EdDSA", {
  crv: "Ed25519",
  extractable: true,
});

const privateJwk = await exportJWK(privateKey);
const publicJwk = await exportJWK(publicKey);

for (const jwk of [privateJwk, publicJwk]) {
  jwk.alg = "EdDSA";
  jwk.use = "sig";
  jwk.kid = "key-1";
}

console.log(`ISSUER_DID=${issuerDid}`);
console.log(`ISSUER_PRIVATE_JWK=${JSON.stringify(privateJwk)}`);
console.log(`ISSUER_PUBLIC_JWK=${JSON.stringify(publicJwk)}`);

