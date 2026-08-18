import { getIssuerDidDocument } from "@/lib/issuer";

export async function GET() {
  return Response.json(await getIssuerDidDocument(), {
    headers: { "Cache-Control": "public, max-age=300" },
  });
}

