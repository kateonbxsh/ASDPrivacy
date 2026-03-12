import { useEffect, useMemo, useState } from "react";
import type { AuthState } from "../App";
import { QUESTION_KEYS } from "@asd/shared";
import { apiStorageProof } from "../services/api";

interface DemoPageProps {
  auth: AuthState | null;
}

function truncateBase64(value: string): string {
  if (value.length <= 24) return value;
  return `${value.slice(0, 24)}...`;
}

function formatCell(value: number): string {
  return value.toFixed(4);
}

export function DemoPage({ auth }: DemoPageProps) {
  const [proof, setProof] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const snapshot = useMemo(() => {
    const raw = localStorage.getItem("asd_signup_snapshot");
    return raw ? (JSON.parse(raw) as { questionnaire: Record<string, number>; normalizedVector: number[] }) : null;
  }, []);

  useEffect(() => {
    if (!auth) return;
    apiStorageProof().then(setProof).catch((err) => setError(err instanceof Error ? err.message : "Failed"));
  }, [auth]);

  const recovered = auth?.recoveredVector;
  const matrixProof = auth?.matrixProof;
  const original = snapshot?.normalizedVector;
  const tolerance = 1e-6;
  const comparison =
    original && recovered
      ? original.map((v, i) => ({
          dimension: QUESTION_KEYS[i],
          original: v,
          recovered: recovered[i],
          ok: Math.abs(v - recovered[i]) < tolerance
        }))
      : [];

  return (
    <div>
      <div className="card">
        <h2>Demo of data pipeline</h2>
        <p>1) Questionnaire x is normalized and ordered with a fixed shared schema.</p>
        <p>2) Server builds y = K_u * x and encrypts y with AES-256-GCM using a random DEK.</p>
        <p>3) DEK is wrapped by a server KEK; only encrypted artifacts are stored.</p>
        <p>4) On login, K_u is regenerated from password + salt, y is decrypted, then x is reconstructed in memory.</p>
      </div>

      <div className="card">
        <h3>Questionnaire Snapshot</h3>
        <pre>{JSON.stringify(snapshot?.questionnaire ?? "No local signup snapshot yet", null, 2)}</pre>
      </div>

      <div className="card">
        <h3>Normalized Vector x</h3>
        <pre>{JSON.stringify(original ?? "Not available", null, 2)}</pre>
      </div>

      <div className="card">
        <h3>Generated Basis-Change Matrix K_u (Proof)</h3>
        {!matrixProof && <p>Login to view in-memory matrix generation proof.</p>}
        {!!matrixProof && (
          <>
            <p>Matrix dimension: {matrixProof.dimension} x {matrixProof.dimension}</p>
            <div className="matrix-wrapper">
              <div
                className="matrix-grid"
                style={{ gridTemplateColumns: `repeat(${matrixProof.dimension}, minmax(78px, 1fr))` }}
              >
                {matrixProof.matrixKu.flatMap((row, rowIndex) =>
                  row.map((value, colIndex) => (
                    <div key={`${rowIndex}-${colIndex}`} className="matrix-cell">
                      {formatCell(value)}
                    </div>
                  ))
                )}
              </div>
            </div>
            <p>K_u is generated deterministically from password + salt at login.</p>
          </>
        )}
      </div>

      <div className="card">
        <h3>Full Converted Vector y = K_u * x</h3>
        {!matrixProof && <p>Login to view the converted vector.</p>}
        {!!matrixProof && <pre>{JSON.stringify(matrixProof.transformedVector, null, 2)}</pre>}
      </div>

      <div className="card">
        <h3>Encrypted Storage Representation (separated tables)</h3>
        {error && <p className="error">{error}</p>}
        {!proof && !error && <p>Login and wait for storage proof.</p>}
        {proof && (
          <pre>
            {JSON.stringify(
              {
                userTable: proof.user,
                sensitiveProfileTable: {
                  id: proof.sensitiveProfile.id,
                  vectorDimension: proof.sensitiveProfile.vectorDimension,
                  encryptedVectorB64: truncateBase64(proof.sensitiveProfile.encryptedVectorB64),
                  vectorIvB64: truncateBase64(proof.sensitiveProfile.vectorIvB64),
                  vectorAuthTagB64: truncateBase64(proof.sensitiveProfile.vectorAuthTagB64),
                  wrappedDekB64: truncateBase64(proof.sensitiveProfile.wrappedDekB64),
                  wrappedDekIvB64: truncateBase64(proof.sensitiveProfile.wrappedDekIvB64),
                  wrappedDekAuthTagB64: truncateBase64(proof.sensitiveProfile.wrappedDekAuthTagB64),
                  saltB64: truncateBase64(proof.sensitiveProfile.saltB64)
                }
              },
              null,
              2
            )}
          </pre>
        )}
        {proof?.notes && (
          <>
            <p>Raw vector stored: {String(proof.notes.rawVectorStored)}</p>
            <p>Transformation matrix stored: {String(proof.notes.transformationMatrixStored)}</p>
            <p>Raw password stored: {String(proof.notes.rawPasswordStored)}</p>
            <p>Dimension order: {proof.notes.dimensionOrder.join(", ")}</p>
          </>
        )}
      </div>

      <div className="card">
        <h3>Recovered Vector x'</h3>
        <pre>{JSON.stringify(recovered ?? "Login to reconstruct", null, 2)}</pre>
      </div>

      <div className="card">
        <h3>x vs x' (tolerance: {tolerance})</h3>
        {!comparison.length && <p>No comparison available yet.</p>}
        {!!comparison.length && (
          <pre>{JSON.stringify(comparison, null, 2)}</pre>
        )}
        {!!comparison.length && (
          <p className={comparison.every((c) => c.ok) ? "good" : "error"}>
            {comparison.every((c) => c.ok) ? "All dimensions recovered within tolerance." : "Some dimensions differ beyond tolerance."}
          </p>
        )}
      </div>
    </div>
  );
}
