import { useState } from "react";
import { DEFAULT_QUESTIONNAIRE_ANSWERS, QUESTION_KEYS, QUESTION_LABELS, type QuestionnaireAnswers } from "@asd/shared";
import type { AuthState } from "../App";
import { SliderField } from "../components/SliderField";
import { apiSignup } from "../services/api";

interface SignupPageProps {
  authContext: {
    auth: AuthState | null;
    setAuth: (auth: AuthState | null) => void;
  };
}

export function SignupPage(_props: SignupPageProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [questionnaire, setQuestionnaire] = useState<QuestionnaireAnswers>(DEFAULT_QUESTIONNAIRE_ANSWERS);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  return (
    <form
      className="card"
      onSubmit={async (event) => {
        event.preventDefault();
        setError(null);
        setSuccess(null);
        try {
          const result = await apiSignup({ email, password, questionnaire });
          localStorage.setItem(
            "asd_signup_snapshot",
            JSON.stringify({ questionnaire, normalizedVector: result.normalizedVector })
          );
          setSuccess(`Signup complete for user ${result.userId}. Snapshot saved for Demo page.`);
        } catch (err) {
          setError(err instanceof Error ? err.message : "Signup failed");
        }
      }}
    >
      <h2>Signup + Questionnaire</h2>
      <p>Sliders are 0-100 and normalized server-side to [0,1] in fixed dimension order.</p>

      <label>
        Email
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </label>

      <label>
        Password
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} />
      </label>

      {QUESTION_KEYS.map((key) => (
        <SliderField
          key={key}
          label={QUESTION_LABELS[key]}
          value={questionnaire[key]}
          onChange={(value) => setQuestionnaire((prev) => ({ ...prev, [key]: value }))}
        />
      ))}

      {error && <p className="error">{error}</p>}
      {success && <p className="good">{success}</p>}
      <button type="submit">Create Account and Protect Vector</button>
    </form>
  );
}
