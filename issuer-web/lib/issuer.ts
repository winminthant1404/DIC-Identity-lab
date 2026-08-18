import {
  exportJWK,
  generateKeyPair,
  importJWK,
  type JWK,
} from "jose";

type IssuerMaterial = {
  issuerDid: string;
  keyId: string;
  privateKey: CryptoKey;
  publicKey: CryptoKey;
  publicJwk: JWK;
};

declare global {
  // The singleton prevents a new learning key from being generated for every
  // hot-reloaded route. Production systems must use persistent KMS/HSM keys.
  var __didVcIssuerMaterial: Promise<IssuerMaterial> | undefined;
}

async function loadIssuerMaterial(): Promise<IssuerMaterial> {
  const issuerDid = process.env.ISSUER_DID ?? "did:web:localhost%3A3000";
  const keyId = `${issuerDid}#key-1`;

  if (process.env.ISSUER_PRIVATE_JWK && process.env.ISSUER_PUBLIC_JWK) {
    const privateJwk = JSON.parse(process.env.ISSUER_PRIVATE_JWK) as JWK;
    const publicJwk = JSON.parse(process.env.ISSUER_PUBLIC_JWK) as JWK;
    return {
      issuerDid,
      keyId,
      privateKey: (await importJWK(privateJwk, "EdDSA")) as CryptoKey,
      publicKey: (await importJWK(publicJwk, "EdDSA")) as CryptoKey,
      publicJwk: { ...publicJwk, kid: "key-1", alg: "EdDSA", use: "sig" },
    };
  }

  const pair = await generateKeyPair("EdDSA", {
    crv: "Ed25519",
    extractable: true,
  });
  const publicJwk = await exportJWK(pair.publicKey);

  return {
    issuerDid,
    keyId,
    privateKey: pair.privateKey,
    publicKey: pair.publicKey,
    publicJwk: { ...publicJwk, kid: "key-1", alg: "EdDSA", use: "sig" },
  };
}

export function getIssuerMaterial(): Promise<IssuerMaterial> {
  globalThis.__didVcIssuerMaterial ??= loadIssuerMaterial();
  return globalThis.__didVcIssuerMaterial;
}

export async function getIssuerDidDocument() {
  const issuer = await getIssuerMaterial();

  return {
    "@context": [
      "https://www.w3.org/ns/did/v1",
      "https://w3id.org/security/suites/jws-2020/v1",
    ],
    id: issuer.issuerDid,
    verificationMethod: [
      {
        id: issuer.keyId,
        type: "JsonWebKey2020",
        controller: issuer.issuerDid,
        publicKeyJwk: issuer.publicJwk,
      },
    ],
    assertionMethod: [issuer.keyId],
  };
}
