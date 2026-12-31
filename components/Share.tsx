import { useState } from "react";
import { UserPlus } from "lucide-react";
import type { List } from "@/lib/types";
import { Dialog } from "./Dialog";
import { Avatar } from "./Sidebar";
import { Act } from "./useBoard";
type Props = { act: Act; busy: boolean; close: () => void; error: string };
export function Share({
  list,
  act,
  busy,
  close,
  error,
}: { list: List } & Props) {
  const [code, set] = useState(""),
    [copied, copy] = useState(false),
    [handle, change] = useState("");
  return (
    <Dialog title="Share list" close={close} error={error}>
      <p className="muted">{list.name}</p>
      <form
        className="sharing"
        onSubmit={async (e) => {
          e.preventDefault();
          const value = await act({ action: "invite", list: list.id, handle });
          if (value) {
            set(value);
            copy(false);
          }
        }}
      >
        <label className="field">
          Email or username
          <input
            value={handle}
            onChange={(e) => {
              change(e.target.value);
              set("");
            }}
            required
            placeholder="name@example.com"
          />
        </label>
        <button className="primary" disabled={busy}>
          <UserPlus size={20} />
          Invite to edit
        </button>
      </form>
      {code && (
        <div className="code">
          <p>
            Give this code privately to the registered user. It expires in 7
            days. They can enter it under “Join list”.
          </p>
          <input
            aria-label="Invitation code"
            readOnly
            onFocus={(e) => e.target.select()}
            value={code}
          />
          <button
            className="text"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(code);
                copy(true);
              } catch {
                document
                  .querySelector<HTMLInputElement>(".code input")
                  ?.select();
              }
            }}
          >
            {copied ? "Copied" : "Copy code"}
          </button>
        </div>
      )}
      <h3>People with access</h3>
      {list.people?.map((p) => (
        <div className="person" key={p.id}>
          <Avatar name={p.name} />
          <span>
            {p.name}
            {!p.accepted ? " (pending)" : ""}
          </span>
          {p.owner ? (
            <span className="muted">Owner</span>
          ) : (
            <button
              className="text"
              disabled={busy}
              onClick={async () => {
                if (
                  await act({ action: "revoke", list: list.id, member: p.id })
                )
                  set("");
              }}
            >
              Remove
            </button>
          )}
        </div>
      ))}
    </Dialog>
  );
}
export function Join({
  act,
  busy,
  close,
  error,
  select,
}: Props & { select: (s: string) => void }) {
  const [code, set] = useState("");
  const submit = async (accept: boolean) => {
    const id = await act({ action: "respond", code: code.trim(), accept });
    if (id) {
      if (accept) select(id);
      close();
    }
  };
  return (
    <Dialog title="Join list" close={close} error={error}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit(true);
        }}
      >
        <label className="field">
          Invitation code
          <input
            required
            value={code}
            onChange={(e) => set(e.target.value)}
            placeholder="Paste the code from the list owner"
          />
        </label>
        <div className="actions">
          <button
            type="button"
            className="outline"
            disabled={busy || !code}
            onClick={() => submit(false)}
          >
            Decline
          </button>
          <button className="primary" disabled={busy}>
            Accept invite
          </button>
        </div>
      </form>
    </Dialog>
  );
}
