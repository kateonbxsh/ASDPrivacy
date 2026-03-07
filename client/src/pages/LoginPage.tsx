import { useState } from "react";
import type { AuthState } from "../App";
import { apiLogin } from "../services/api";

interface LoginPageProps {
  authContext: {
    auth: AuthState | null;
    setAuth: (auth: AuthState | null) => void;
  };
}

export function LoginPage({ authContext }: LoginPageProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      className="card"
      onSubmit={async (event) => {
        event.preventDefault();
        setError(null);
        try {
          const result = await apiLogin({ email, password });
          authContext.setAuth(result);
        } catch (err) {
          setError(err instanceof Error ? err.message : "Login failed");
        }
      }}
    >
      <h2>Login</h2>
      <label>
        Email
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </label>
      <label>
        Password
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
      </label>
      {error && <p className="error">{error}</p>}
      <button type="submit">Login and Reconstruct Vector</button>
    </form>
  );
}
