import type { AuthState } from "../App";
import { QUESTION_KEYS } from "@asd/shared";

interface DashboardPageProps {
  auth: AuthState | null;
}

export function DashboardPage({ auth }: DashboardPageProps) {
  if (!auth) {
    return <div className="card">Login to view your recovered ASD preference vector.</div>;
  }

  return (
    <div className="card">
      <h2>Dashboard</h2>
      <p>Authenticated as <strong>{auth.email}</strong>.</p>
      <p>The vector below is reconstructed automatically during login and kept in session memory.</p>
      <pre>
        {JSON.stringify(
          QUESTION_KEYS.map((key, index) => ({ dimension: key, value: auth.recoveredVector?.[index] ?? null })),
          null,
          2
        )}
      </pre>
    </div>
  );
}
