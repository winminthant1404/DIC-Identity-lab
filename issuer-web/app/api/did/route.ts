import { getIssuerDidDocument } from "@/lib/issuer";

export async function GET() {
  return Response.json(await getIssuerDidDocument());
}

