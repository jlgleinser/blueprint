import { useState, type FormEvent } from "react";
import { ApiError, api } from "../api";
import { Button, Field } from "../components/ui";

export function ProfilePage(props: {
  name: string;
  email: string;
  onSaved: () => Promise<void>;
  onLogout: () => void;
}) {
  const [name, setName] = useState(props.name);
  const [email, setEmail] = useState(props.email);
  const [currentPassword, setCurrentPassword] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function saveProfile(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await api("/api/account", { method: "POST", body: JSON.stringify({ name: name.trim(), email: email.trim() }) });
      setMessage("Profile saved.");
      await props.onSaved();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't save your profile.");
    } finally {
      setBusy(false);
    }
  }

  async function savePassword(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await api("/api/account/password", { method: "POST", body: JSON.stringify({ currentPassword, password }) });
      setCurrentPassword("");
      setPassword("");
      setMessage("Password updated.");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't change your password.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="profile-layout">
      <section className="panel">
        <p className="kicker">Account</p>
        <h2>Profile</h2>
        <form className="stack" onSubmit={(event) => { void saveProfile(event); }}>
          <Field label="Name">
            <input autoComplete="name" value={name} maxLength={80} onChange={(event) => setName(event.target.value)} required />
          </Field>
          <Field label="Email" hint="Logging in uses this email. Changing it will ask you to confirm the new address before reminders use it.">
            <input type="email" autoComplete="email" inputMode="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
          </Field>
          <div className="row">
            <Button variant="primary" type="submit" disabled={busy}>Save profile</Button>
          </div>
        </form>
      </section>
      <section className="panel">
        <h2>Password</h2>
        <form className="stack" onSubmit={(event) => { void savePassword(event); }}>
          <Field label="Current password">
            <input type="password" autoComplete="current-password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} required />
          </Field>
          <Field label="New password" hint="At least 8 characters.">
            <input type="password" autoComplete="new-password" value={password} minLength={8} onChange={(event) => setPassword(event.target.value)} required />
          </Field>
          <div className="row">
            <Button variant="primary" type="submit" disabled={busy}>Change password</Button>
            <Button type="button" onClick={props.onLogout}>Log out</Button>
          </div>
        </form>
        {error ? <p className="error" role="alert">{error}</p> : null}
        {message ? <p className="good" role="status">{message}</p> : null}
      </section>
    </div>
  );
}
