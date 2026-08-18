export type IssueResponse = {
  format: "application/vc+jwt";
  credential: string;
  unsecuredCredential: Record<string, unknown>;
  normalizedSubjectDid: string;
};

export type VerifyResponse = {
  valid: boolean;
  reason?: string;
  checks?: string[];
  credential?: {
    issuer?: string;
    validFrom?: string;
    credentialSubject?: {
      id?: string;
      name?: string;
      achievement?: { name?: string; description?: string };
    };
  };
};
