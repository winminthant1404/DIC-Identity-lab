export type LearningCredential = {
  "@context": string[];
  id: string;
  type: string[];
  issuer: string;
  validFrom: string;
  credentialSubject: {
    id: string;
    name: string;
    achievement: {
      type: "Achievement";
      name: string;
      description: string;
    };
  };
};

export type IssueCredentialRequest = {
  subjectDid: string;
  name: string;
  course: string;
};

export type IssueCredentialResponse = {
  format: "application/vc+jwt";
  credential: string;
  unsecuredCredential: LearningCredential;
  normalizedSubjectDid: string;
};

export type VerifyCredentialRequest = {
  credential: string;
};
