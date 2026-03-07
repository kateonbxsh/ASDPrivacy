import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, Route, Routes } from "react-router-dom";
import { LoginPage } from "./pages/LoginPage";
import { SignupPage } from "./pages/SignupPage";
import { DashboardPage } from "./pages/DashboardPage";
import { DemoPage } from "./pages/DemoPage";
import { apiGetMe, apiLogout, type AuthMeResponse } from "./services/api";

export interface AuthState {
  userId: string;
  email: string;
  recoveredVector: number[] | null;
  matrixProof: {
    dimension: number;
    matrixKu: number[][];
    transformedVector: number[];
  } | null;
}

export interface SignupSnapshot {
  questionnaire: Record<string, number>;
  normalizedVector: number[];
}

export function App() {
  const [auth, setAuth] = useState<AuthState | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiGetMe()  
      .then((me: AuthMeResponse | null) => {
        if (me) {
          setAuth({
            userId: me.userId,
            email: me.email,
            recoveredVector: me.recoveredVector,
            matrixProof: me.matrixProof
          });
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const context = useMemo(() => ({ auth, setAuth }), [auth]);

  if (loading) {
    return <div className="centered">Loading...</div>;
  }

  return (
    <div className="layout">
      <header className="topbar">
        <h1>ASD Privacy Prototype</h1>
        <nav>
          <Link to="/signup">Signup</Link>
          <Link to="/login">Login</Link>
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/demo">Demo/Proof</Link>
          {auth && (
            <button
              type="button"
              onClick={async () => {
                await apiLogout();
                setAuth(null);
              }}
            >
              Logout
            </button>
          )}
        </nav>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<Navigate to="/signup" replace />} />
          <Route path="/signup" element={<SignupPage authContext={context} />} />
          <Route path="/login" element={<LoginPage authContext={context} />} />
          <Route path="/dashboard" element={<DashboardPage auth={auth} />} />
          <Route path="/demo" element={<DemoPage auth={auth} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}
