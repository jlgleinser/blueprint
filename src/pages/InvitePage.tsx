import { useState } from "react";
import { api } from "../api";
import { Button, Field } from "../components/ui";
import { SiteNav } from "./SiteNav";

export function InvitePage(props: { code: string }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  return (
    <div className="app">
      <SiteNav />
      <section className="panel">
        <h2>Accept your invite</h2>
        <p>Choose a username and password. You can correct the details your parent entered on the next screen. You need to be 13 or older.</p>
        <form className="stack" onSubmit={(event) => {
          event.preventDefault();
          void api(`/api/invites/${props.code}`, { method: "POST", body: JSON.stringify({ username, password }) })
            .then(() => { window.location.href = "/"; })
            .catch((err: Error) => setMessage(err.message));
        }}>
          <Field label="Username">
            <input autoComplete="username" value={username} onChange={(event) => setUsername(event.target.value)} />
          </Field>
          <Field label="Password" hint="At least 8 characters.">
            <input type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} />
          </Field>
          {message ? <p className="error">{message}</p> : null}
          <Button variant="primary" type="submit">Create my login</Button>
        </form>
      </section>
    </div>
  );
}
