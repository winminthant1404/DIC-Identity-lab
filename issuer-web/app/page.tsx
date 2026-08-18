"use client";

import { useEffect, useState } from "react";

type VerifyResult = {
  valid: boolean;
  reason?: string;
  protectedHeader?: Record<string, unknown>;
  credential?: Record<string, unknown>;
  checks?: string[];
};

type IssueResult = {
  credential: string;
  normalizedSubjectDid: string;
};

type BusyAction = "issue" | "verify" | null;

export default function Home() {
  const [subjectDid, setSubjectDid] = useState("holder-001");
  const [name, setName] = useState("Win");
  const [course, setCourse] = useState("Web3 Identity Fundamentals");
  const [credential, setCredential] = useState("");
  const [issuedTo, setIssuedTo] = useState("");
  const [issueError, setIssueError] = useState("");
  const [verification, setVerification] = useState<VerifyResult | null>(null);
  const [didDocument, setDidDocument] = useState<Record<string, unknown> | null>(null);
  const [busyAction, setBusyAction] = useState<BusyAction>(null);

  useEffect(() => {
    fetch("/api/did")
      .then((response) => response.json())
      .then(setDidDocument)
      .catch(() => setDidDocument({ error: "Unable to load the issuer DID document." }));
  }, []);

  function validateForm(): string | null {
    if (!subjectDid.trim()) return "Enter a holder identifier, for example holder2.";
    if (!name.trim()) return "Enter the learner's name.";
    if (!course.trim()) return "Enter the course or achievement name.";
    return null;
  }

  async function issueCredential() {
    const validationError = validateForm();
    setVerification(null);
    setIssuedTo("");
    setCredential("");

    if (validationError) {
      setIssueError(validationError);
      return;
    }

    setBusyAction("issue");
    setIssueError("");
    try {
      const response = await fetch("/api/credentials/issue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subjectDid, name, course }),
      });
      const result = (await response.json()) as IssueResult & { error?: string };
      if (!response.ok) throw new Error(result.error ?? "The credential could not be issued.");

      setCredential(result.credential);
      setIssuedTo(result.normalizedSubjectDid);
      setSubjectDid(result.normalizedSubjectDid);
    } catch (error) {
      setIssueError(error instanceof Error ? error.message : "The credential could not be issued.");
    } finally {
      setBusyAction(null);
    }
  }

  async function verifyCredential() {
    if (!credential.trim()) {
      setVerification({ valid: false, reason: "Issue a credential first, or paste a VC JWT." });
      return;
    }

    setBusyAction("verify");
    setVerification(null);
    try {
      const response = await fetch("/api/credentials/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ credential: credential.trim() }),
      });
      setVerification((await response.json()) as VerifyResult);
    } catch {
      setVerification({
        valid: false,
        reason: "The verifier could not be reached. Check that the development server is running.",
      });
    } finally {
      setBusyAction(null);
    }
  }

  function resetDemo() {
    setSubjectDid("holder-001");
    setName("");
    setCourse("");
    setCredential("");
    setIssuedTo("");
    setIssueError("");
    setVerification(null);
  }

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-5 py-10">
      <header className="mb-8">
        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.24em] text-sky-300">
          Friendly full-stack identity lab
        </p>
        <h1 className="text-4xl font-bold tracking-tight text-white md:text-5xl">
          Issue and verify a digital learning certificate
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-7 text-slate-300">
          Imagine a school issuing a tamper-evident certificate to a learner. The issuer signs
          it, the holder keeps it, and a verifier checks that it is authentic.
        </p>
      </header>

      <section className="mb-6 grid gap-3 md:grid-cols-3">
        {[
          ["1", "Issuer", "Creates and signs the learning credential."],
          ["2", "Holder", "Receives and stores the signed credential."],
          ["3", "Verifier", "Checks the signature and credential claims."],
        ].map(([number, title, description]) => (
          <div className="rounded-2xl border border-slate-700 bg-slate-900/70 p-4" key={title}>
            <div className="mb-2 flex items-center gap-3">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-sky-400 font-bold text-slate-950">
                {number}
              </span>
              <h2 className="font-semibold text-white">{title}</h2>
            </div>
            <p className="text-sm leading-6 text-slate-400">{description}</p>
          </div>
        ))}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-3xl border border-slate-700 bg-slate-900/75 p-6 shadow-2xl">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-sky-300">STEP 1</p>
              <h2 className="mt-1 text-xl font-semibold text-white">Create a credential</h2>
            </div>
            <button className="text-sm text-slate-400 underline hover:text-white" onClick={resetDemo}>
              Reset
            </button>
          </div>

          <div className="mt-5 space-y-4">
            <label className="block">
              <span className="mb-1 block text-sm text-slate-200">Holder identifier</span>
              <input
                className="w-full rounded-xl border border-slate-600 bg-slate-950 px-4 py-3 text-white outline-none focus:border-sky-400"
                value={subjectDid}
                onChange={(event) => {
                  setSubjectDid(event.target.value);
                  setIssueError("");
                }}
                placeholder="holder2 or did:example:holder2"
              />
              <span className="mt-1 block text-xs leading-5 text-slate-400">
                You may enter <strong className="text-slate-300">holder2</strong>. The demo will
                convert it to <strong className="text-slate-300">did:example:holder2</strong>.
              </span>
            </label>

            <label className="block">
              <span className="mb-1 block text-sm text-slate-200">Learner name</span>
              <input
                className="w-full rounded-xl border border-slate-600 bg-slate-950 px-4 py-3 text-white outline-none focus:border-sky-400"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  setIssueError("");
                }}
                placeholder="Khin TZ"
              />
            </label>

            <label className="block">
              <span className="mb-1 block text-sm text-slate-200">Course or achievement</span>
              <input
                className="w-full rounded-xl border border-slate-600 bg-slate-950 px-4 py-3 text-white outline-none focus:border-sky-400"
                value={course}
                onChange={(event) => {
                  setCourse(event.target.value);
                  setIssueError("");
                }}
                placeholder="DID Fundamentals"
              />
            </label>

            <button
              className="w-full rounded-xl bg-sky-400 px-4 py-3 font-semibold text-slate-950 hover:bg-sky-300 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={busyAction !== null}
              onClick={issueCredential}
            >
              {busyAction === "issue" ? "Creating signed credential…" : "Issue signed credential"}
            </button>

            {issueError && (
              <div role="alert" className="rounded-xl border border-rose-700 bg-rose-950/70 p-4 text-sm text-rose-200">
                <p className="font-semibold">Credential was not issued</p>
                <p className="mt-1">{issueError}</p>
              </div>
            )}

            {issuedTo && (
              <div className="rounded-xl border border-sky-700 bg-sky-950/70 p-4 text-sm text-sky-100">
                <p className="font-semibold">Credential issued successfully</p>
                <p className="mt-1 break-all">Holder DID: {issuedTo}</p>
                <p className="mt-2 text-sky-200">Next: verify it in Step 2.</p>
              </div>
            )}
          </div>
        </section>

        <section className="rounded-3xl border border-slate-700 bg-slate-900/75 p-6 shadow-2xl">
          <p className="text-sm font-semibold text-emerald-300">STEP 2</p>
          <h2 className="mt-1 text-xl font-semibold text-white">Verify the credential</h2>
          <p className="mt-2 text-sm leading-6 text-slate-400">
            The signed VC JWT appears below after Step 1. It is readable, but changing even one
            character should make signature verification fail.
          </p>
          <textarea
            aria-label="Signed verifiable credential JWT"
            className="mt-5 min-h-48 w-full rounded-xl border border-slate-600 bg-slate-950 p-4 font-mono text-xs text-slate-200 outline-none focus:border-emerald-400"
            placeholder="Issue a credential first. Its signed JWT will appear here."
            value={credential}
            onChange={(event) => {
              setCredential(event.target.value);
              setVerification(null);
            }}
          />
          <button
            className="mt-4 w-full rounded-xl bg-emerald-400 px-4 py-3 font-semibold text-slate-950 hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={busyAction !== null || !credential.trim()}
            onClick={verifyCredential}
          >
            {busyAction === "verify" ? "Checking signature…" : "Verify credential"}
          </button>

          {verification && (
            <div
              role="status"
              className={`mt-4 rounded-xl border p-4 ${
                verification.valid
                  ? "border-emerald-700 bg-emerald-950 text-emerald-100"
                  : "border-rose-700 bg-rose-950 text-rose-100"
              }`}
            >
              <p className="text-lg font-bold">
                {verification.valid ? "✓ Credential is authentic" : "✕ Verification failed"}
              </p>
              <p className="mt-1 text-sm">
                {verification.valid
                  ? "The signature and required credential claims passed verification."
                  : verification.reason ?? "The credential could not be verified."}
              </p>
              <details className="mt-3">
                <summary className="cursor-pointer text-sm font-semibold">Show technical details</summary>
                <pre className="mt-3 overflow-auto rounded-lg bg-slate-950 p-3 text-xs text-slate-200">
                  {JSON.stringify(verification, null, 2)}
                </pre>
              </details>
            </div>
          )}
        </section>
      </div>

      <section className="mt-6 rounded-3xl border border-slate-700 bg-slate-900/75 p-6">
        <details>
          <summary className="cursor-pointer text-xl font-semibold text-white">
            View issuer DID document and public key
          </summary>
          <p className="mt-3 text-sm leading-6 text-slate-400">
            This public document identifies the issuer and publishes the key used to verify its
            signatures. It does not contain the private signing key.
          </p>
          <pre className="mt-4 overflow-auto rounded-xl bg-slate-950 p-4 text-xs leading-6 text-sky-200">
            {JSON.stringify(didDocument, null, 2)}
          </pre>
        </details>
      </section>
    </main>
  );
}
