import { useState, type FormEvent } from "react";
import { ApiError, api } from "../api";
import { SiteNav } from "../pages/SiteNav";
import { Button, Field } from "./ui";

export function AuthScreen(props: { mode: "login" | "signup"; onDone: () => Promise<void> }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [birthdate, setBirthdate] = useState("");
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [forgot, setForgot] = useState(false);
  const [busy, setBusy] = useState(false);
  const signup = props.mode === "signup";

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNote("");
    try {
      if (signup) {
        await api("/api/auth/signup", {
          method: "POST",
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim(),
            password,
            birthdate,
          }),
        });
        await props.onDone();
      } else if (forgot) {
        const result = await api<{ message?: string }>("/api/auth/forgot", {
          method: "POST",
          body: JSON.stringify({ email: email.trim() }),
        });
        setNote(result.message || "If that email is on an account, a reset link is on its way.");
      } else {
        await api("/api/auth/login", {
          method: "POST",
          body: JSON.stringify({ login: email.trim(), password }),
        });
        await props.onDone();
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="app">
      <SiteNav />
      <section className="panel auth-card">
        <p className="kicker">{signup ? "Create a parent account" : forgot ? "Reset a password" : "Welcome back"}</p>
        <h2>{signup ? "Sign up" : forgot ? "Forgot password" : "Log in"}</h2>
        {signup ? (
          <p>This account is for a parent or guardian who is 18 or older. Your son joins later, from the invite you send, and he must be 13 or older.</p>
        ) : forgot ? (
          <p>Enter the email on the account. If it matches, a reset link is on its way.</p>
        ) : (
          <p>Email and password. A birthday is only asked when a parent signs up. A son who already accepted an invite logs in with the email on that invite.</p>
        )}
        <form className="stack" onSubmit={submit}>
          {signup ? (
            <Field label="Your name">
              <input value={name} autoComplete="name" required maxLength={80} onChange={(event) => setName(event.target.value)} />
            </Field>
          ) : null}
          <Field label="Email">
            <input type="email" value={email} autoComplete="email" inputMode="email" required onChange={(event) => setEmail(event.target.value)} />
          </Field>
          {signup || !forgot ? (
            <Field label="Password">
              <input
                type="password"
                value={password}
                autoComplete={signup ? "new-password" : "current-password"}
                required
                minLength={signup ? 8 : undefined}
                onChange={(event) => setPassword(event.target.value)}
              />
            </Field>
          ) : null}
          {signup ? (
            <Field label="Date of birth">
              <input type="date" required value={birthdate} autoComplete="bday" onChange={(event) => setBirthdate(event.target.value)} />
              <span className="faint">Only for sign up, so we can confirm you are 18 or older. Log in will not ask for this.</span>
            </Field>
          ) : null}
          {error ? <p className="error" role="alert">{error}</p> : null}
          {note ? <p className="good" role="status">{note}</p> : null}
          <Button variant="primary" type="submit" disabled={busy}>
            {busy ? "Working…" : signup ? "Create my account" : forgot ? "Send reset link" : "Log in"}
          </Button>
        </form>
        {signup ? (
          <p>Already have an account? <a href="/login">Log in</a></p>
        ) : (
          <p>
            {forgot ? (
              <button type="button" className="btn ghost" onClick={() => { setForgot(false); setError(""); setNote(""); }}>Back to log in</button>
            ) : (
              <button type="button" className="btn ghost" onClick={() => { setForgot(true); setError(""); setNote(""); }}>Forgot password?</button>
            )}
          </p>
        )}
        {signup ? (
          <p className="faint">If you are the son, do not sign up here. Open the invite link your parent sent you.</p>
        ) : (
          <p className="muted">New parent? <a href="/signup">Sign up</a></p>
        )}
      </section>
    </div>
  );
}
