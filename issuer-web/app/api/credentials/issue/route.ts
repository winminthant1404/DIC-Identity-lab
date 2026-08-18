import { randomUUID } from "node:crypto";
import { SignJWT, type JWTPayload } from "jose";
import { getIssuerMaterial } from "@/lib/issuer";
import type { IssueCredentialRequest, LearningCredential } from "@/lib/types";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Methods": "POST,OPTIONS",
};

export function OPTIONS() {
  return new Response(null, { status: 204, headers: corsHeaders });
}

function normalizeSubjectDid(value: string): string | null {
  const input = value.trim();
  if (!input) return null;

  // A full DID is accepted as-is. For a friendly learning flow, a short value
  // such as "holder2" is converted to "did:example:holder2".
  if (input.startsWith("did:")) {
    return /^did:[a-z0-9]+:[^\s]+$/i.test(input) ? input : null;
  }

  const friendlyId = input
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9._-]/g, "")
    .replace(/^-+|-+$/g, "");

  return friendlyId ? `did:example:${friendlyId}` : null;
}

export async function POST(request: Request) {
  let body: Partial<IssueCredentialRequest>;
  try {
    body = (await request.json()) as Partial<IssueCredentialRequest>;
  } catch {
    return Response.json(
      { error: "The request body must be valid JSON." },
      { status: 400, headers: corsHeaders },
    );
  }

  const subjectDid = normalizeSubjectDid(body.subjectDid ?? "");
  if (!subjectDid) {
    return Response.json(
      {
        error:
          "Enter a holder identifier such as holder2, or a full DID such as did:example:holder2.",
        field: "subjectDid",
      },
      { status: 400, headers: corsHeaders },
    );
  }
  if (!body.name?.trim()) {
    return Response.json(
      { error: "Enter the learner's name.", field: "name" },
      { status: 400, headers: corsHeaders },
    );
  }
  if (!body.course?.trim()) {
    return Response.json(
      { error: "Enter the course or achievement name.", field: "course" },
      { status: 400, headers: corsHeaders },
    );
  }

  const issuer = await getIssuerMaterial();
  const now = new Date();
  const credential: LearningCredential = {
    "@context": ["https://www.w3.org/ns/credentials/v2"],
    id: `urn:uuid:${randomUUID()}`,
    type: ["VerifiableCredential", "LearningCredential"],
    issuer: issuer.issuerDid,
    validFrom: now.toISOString(),
    credentialSubject: {
      id: subjectDid,
      name: body.name.trim(),
      achievement: {
        type: "Achievement",
        name: body.course.trim(),
        description: "Completed the DID and Verifiable Credential learning demo.",
      },
    },
  };

  const compactCredential = await new SignJWT(credential as unknown as JWTPayload)
    .setProtectedHeader({ alg: "EdDSA", kid: issuer.keyId, typ: "vc+jwt" })
    .setIssuedAt()
    .setJti(credential.id)
    .sign(issuer.privateKey);

  return Response.json(
    {
      format: "application/vc+jwt",
      credential: compactCredential,
      unsecuredCredential: credential,
      normalizedSubjectDid: subjectDid,
    },
    { headers: corsHeaders },
  );
}
