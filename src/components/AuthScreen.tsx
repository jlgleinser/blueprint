import { useState, type FormEvent } from "react";
import { ApiError, api } from "../api";
import { Button, Field } from "./ui";

export function AuthScreen(props: { onDone: () => Promise<void> }) {
  const [mode, setMode] = useState<"login" | "signup">("signup");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [ageMode, setAgeMode] = useState<"birthdate" | "age">("birthdate");
  const [birthdate, setBirthdate] = useState("");
  const [age, setAge] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (mode === "signup") {
        await api("/api/auth/signup", {
          method: "POST",
          body: JSON.stringify({
            username: username.trim() || undefined,
            email: email.trim() || undefined,
            password,
            birthdate: ageMode === "birthdate" ? birthdate : undefined,
            age: ageMode === "age" ? Number(age) : undefined,
          }),
        });
      } else {
        await api("/api/auth/login", {
          method: "POST",
          body: JSON.stringify({ login: username.trim() || email.trim(), password }),
        });
      }
      await props.onDone();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="app">
      <header className="topbar">
        <h1 className="brand"><span>Character builder</span>Blueprint For a Man</h1>
      </header>
      <div className="layout">
        <section className="panel grow">
          <p className="kicker">{mode === "signup" ? "Create your profile" : "Welcome back"}</p>
          <h2>A parent starts the account</h2>
          <p>You need to be 18 or older. Then you invite your son, who must be 13 or older and chooses his own password. The life map is public at <a href="/map">/map</a>, and the explanation is in <a href="/docs/index">Docs</a>.</p>
          <div className="segmented" style={{ margin: "12px 0" }}>
            <button type="button" className={mode === "signup" ? "on" : ""} onClick={() => setMode("signup")}>Sign up</button>
            <button type="button" className={mode === "login" ? "on" : ""} onClick={() => setMode("login")}>Log in</button>
          </div>
          <form className="stack" onSubmit={submit}>
            <Field label="Username">
              <input value={username} autoComplete="username" onChange={(event) => setUsername(event.target.value)} placeholder="letters, numbers, underscores" />
            </Field>
            <Field label={mode === "signup" ? "Or email" : "Or email, if that is how you signed up"}>
              <input value={email} autoComplete="email" inputMode="email" onChange={(event) => setEmail(event.target.value)} />
            </Field>
            <Field label="Password">
              <input type="password" value={password} autoComplete={mode === "signup" ? "new-password" : "current-password"} onChange={(event) => setPassword(event.target.value)} />
            </Field>
            {mode === "signup" ? (
              <>
                <div className="segmented">
                  <button type="button" className={ageMode === "birthdate" ? "on" : ""} onClick={() => setAgeMode("birthdate")}>Date of birth</button>
                  <button type="button" className={ageMode === "age" ? "on" : ""} onClick={() => setAgeMode("age")}>Age instead</button>
                </div>
                {ageMode === "birthdate" ? (
                  <Field label="Date of birth">
                    <input type="date" required value={birthdate} onChange={(event) => setBirthdate(event.target.value)} />
                  </Field>
                ) : (
                  <Field label="Age">
                    <input inputMode="numeric" required value={age} onChange={(event) => setAge(event.target.value.replace(/[^\d]/g, "").slice(0, 3))} />
                  </Field>
                )}
              </>
            ) : null}
            {error ? <p className="error" role="alert">{error}</p> : null}
            <Button variant="primary" type="submit" disabled={busy}>{busy ? "Working…" : mode === "signup" ? "Create my profile" : "Log in"}</Button>
          </form>
        </section>
      </div>
    </div>
  );
}
