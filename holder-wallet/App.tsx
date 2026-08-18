import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import * as SecureStore from "expo-secure-store";
import { StatusBar } from "expo-status-bar";
import { issueCredential, issuerApiUrl, verifyCredential } from "./src/api";
import type { VerifyResponse } from "./src/types";

const credentialStorageKey = "learning-vc-jwt";

export default function App() {
  const [subjectDid, setSubjectDid] = useState("holder-001");
  const [name, setName] = useState("Win");
  const [course, setCourse] = useState("Web3 Identity Fundamentals");
  const [credential, setCredential] = useState("");
  const [verification, setVerification] = useState<VerifyResponse | null>(null);
  const [issueMessage, setIssueMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    SecureStore.getItemAsync(credentialStorageKey)
      .then((saved) => saved && setCredential(saved))
      .catch(() => undefined);
  }, []);

  async function requestCredential() {
    setBusy(true);
    setVerification(null);
    setIssueMessage("");
    try {
      const result = await issueCredential({ subjectDid, name, course });
      await SecureStore.setItemAsync(credentialStorageKey, result.credential);
      setCredential(result.credential);
      setSubjectDid(result.normalizedSubjectDid);
      setIssueMessage(`Credential saved for ${result.normalizedSubjectDid}`);
    } catch (error) {
      Alert.alert("Issuance failed", String(error));
    } finally {
      setBusy(false);
    }
  }

  async function checkCredential() {
    setBusy(true);
    try {
      setVerification(await verifyCredential(credential));
    } catch (error) {
      setVerification({ valid: false, reason: String(error) });
    } finally {
      setBusy(false);
    }
  }

  async function removeCredential() {
    await SecureStore.deleteItemAsync(credentialStorageKey);
    setCredential("");
    setVerification(null);
    setIssueMessage("");
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.eyebrow}>EXPO HOLDER WALLET</Text>
        <Text style={styles.title}>Learning Credential</Text>
        <Text style={styles.description}>
          Request a signed VC from the Next.js issuer, keep it locally, and verify it.
        </Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Holder information</Text>
          <Field label="Holder identifier" value={subjectDid} onChangeText={setSubjectDid} />
          <Text style={styles.helperText}>
            Enter holder2 or a full DID. A short ID becomes did:example:holder2.
          </Text>
          <Field label="Learner name" value={name} onChangeText={setName} />
          <Field label="Course" value={course} onChangeText={setCourse} />
          <Pressable style={styles.primaryButton} onPress={requestCredential} disabled={busy}>
            <Text style={styles.primaryButtonText}>Request and save VC</Text>
          </Pressable>
          {!!issueMessage && <Text style={styles.successText}>{issueMessage}</Text>}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Stored credential</Text>
          <Text style={styles.apiText}>Issuer API: {issuerApiUrl}</Text>
          <Text style={styles.token} numberOfLines={6}>
            {credential || "No credential stored yet."}
          </Text>
          <Pressable
            style={[styles.verifyButton, !credential && styles.disabled]}
            onPress={checkCredential}
            disabled={busy || !credential}
          >
            <Text style={styles.primaryButtonText}>Verify credential</Text>
          </Pressable>
          {!!credential && (
            <Pressable style={styles.deleteButton} onPress={removeCredential} disabled={busy}>
              <Text style={styles.deleteButtonText}>Delete local credential</Text>
            </Pressable>
          )}
        </View>

        {busy && <ActivityIndicator size="large" color="#38bdf8" />}
        {verification && (
          <View style={[styles.result, verification.valid ? styles.valid : styles.invalid]}>
            <Text style={styles.resultTitle}>
              {verification.valid ? "Credential verified" : "Verification failed"}
            </Text>
            <Text style={styles.resultText}>{JSON.stringify(verification, null, 2)}</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Field(props: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{props.label}</Text>
      <TextInput
        autoCapitalize="none"
        autoCorrect={false}
        style={styles.input}
        value={props.value}
        onChangeText={props.onChangeText}
        placeholderTextColor="#64748b"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#07111f" },
  content: { padding: 20, gap: 18 },
  eyebrow: { color: "#7dd3fc", fontSize: 12, fontWeight: "700", letterSpacing: 2 },
  title: { color: "white", fontSize: 36, fontWeight: "800" },
  description: { color: "#cbd5e1", fontSize: 16, lineHeight: 24 },
  card: { backgroundColor: "#0f172a", borderColor: "#334155", borderWidth: 1, borderRadius: 22, padding: 18, gap: 13 },
  cardTitle: { color: "white", fontSize: 20, fontWeight: "700" },
  field: { gap: 6 },
  label: { color: "#cbd5e1", fontSize: 13 },
  helperText: { color: "#94a3b8", fontSize: 12, lineHeight: 18, marginTop: -6 },
  successText: { color: "#86efac", fontSize: 13, lineHeight: 19 },
  input: { backgroundColor: "#020617", borderColor: "#475569", borderWidth: 1, borderRadius: 12, color: "white", paddingHorizontal: 13, paddingVertical: 12 },
  primaryButton: { backgroundColor: "#38bdf8", borderRadius: 12, padding: 14, alignItems: "center" },
  verifyButton: { backgroundColor: "#34d399", borderRadius: 12, padding: 14, alignItems: "center" },
  primaryButtonText: { color: "#082f49", fontWeight: "800" },
  disabled: { opacity: 0.4 },
  deleteButton: { borderColor: "#fb7185", borderWidth: 1, borderRadius: 12, padding: 12, alignItems: "center" },
  deleteButtonText: { color: "#fda4af", fontWeight: "700" },
  apiText: { color: "#94a3b8", fontSize: 11 },
  token: { color: "#bae6fd", backgroundColor: "#020617", borderRadius: 12, padding: 12, fontFamily: "monospace", fontSize: 11, lineHeight: 17 },
  result: { borderRadius: 18, padding: 16, borderWidth: 1 },
  valid: { backgroundColor: "#052e2b", borderColor: "#34d399" },
  invalid: { backgroundColor: "#4c0519", borderColor: "#fb7185" },
  resultTitle: { color: "white", fontSize: 18, fontWeight: "800", marginBottom: 8 },
  resultText: { color: "#e2e8f0", fontFamily: "monospace", fontSize: 11, lineHeight: 17 },
});
