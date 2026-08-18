import { errors, jwtVerify } from "jose";
import { getIssuerMaterial } from "@/lib/issuer";
import type { VerifyCredentialRequest } from "@/lib/types";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Methods": "POST,OPTIONS",
};

export function OPTIONS() {
  return new Response(null, { status: 204, headers: corsHeaders });
}

export async function POST(request: Request) {
  const body = (await request.json()) as Partial<VerifyCredentialRequest>;
  if (!body.credential) {
    return Response.json(
      { valid: false, reason: "credential is required" },
      { status: 400, headers: corsHeaders },
    );
  }

  try {
    const issuer = await getIssuerMaterial();
    const result = await jwtVerify(body.credential, issuer.publicKey, {
      algorithms: ["EdDSA"],
      typ: "vc+jwt",
    });

    if (result.payload.issuer !== issuer.issuerDid) {
      throw new Error("The credential issuer is not trusted by this verifier");
    }

    const validFrom = result.payload.validFrom;
    if (typeof validFrom !== "string" || Number.isNaN(Date.parse(validFrom))) {
      throw new Error("validFrom is missing or invalid");
    }
    if (Date.parse(validFrom) > Date.now()) {
      throw new Error("The credential is not valid yet");
    }

    return Response.json(
      {
        valid: true,
        protectedHeader: result.protectedHeader,
        credential: result.payload,
        checks: ["signature", "algorithm", "media type", "issuer", "validFrom"],
      },
      { headers: corsHeaders },
    );
  } catch (error) {
    const reason = error instanceof errors.JOSEError ? error.code : String(error);
    return Response.json({ valid: false, reason }, { status: 400, headers: corsHeaders });
  }
}

