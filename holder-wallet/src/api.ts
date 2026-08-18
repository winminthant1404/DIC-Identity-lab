import type { IssueResponse, VerifyResponse } from "./types";

export const issuerApiUrl =
  process.env.EXPO_PUBLIC_ISSUER_API_URL ?? "http://10.0.2.2:3000";

async function parseResponse<T>(response: Response): Promise<T> {
  const body = await response.json();
  if (!response.ok) {
    throw new Error(body.error ?? body.reason ?? `HTTP ${response.status}`);
  }
  return body as T;
}

export async function issueCredential(input: {
  subjectDid: string;
  name: string;
  course: string;
}): Promise<IssueResponse> {
  const response = await fetch(`${issuerApiUrl}/api/credentials/issue`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return parseResponse<IssueResponse>(response);
}

export async function verifyCredential(credential: string): Promise<VerifyResponse> {
  const response = await fetch(`${issuerApiUrl}/api/credentials/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ credential }),
  });
  return parseResponse<VerifyResponse>(response);
}

