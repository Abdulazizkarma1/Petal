import { useRef, useState } from "react";
import { Plus, CalendarDays, X } from "lucide-react";
import { Act } from "./useBoard";
export function Composer({
  list,
  act,
  busy,
}: {
  list: string;
  act: Act;
  busy: boolean;
}) {
  const [due, setDue] = useState("");
  const ref = useRef<HTMLInputElement>(null),
    [body, set] = useState("");
  return (
    <form
      className="compose"
      onSubmit={async (e) => {
        e.preventDefault();
        if (await act({ action: "add", body, list, due })) {
          setDue("");
          set((s) => (s === body ? "" : s));
          ref.current?.focus();
        }
      }}
    >
      <input
        ref={ref}
        placeholder="Add a task…"
        aria-label="Add a task"
        required
        maxLength={500}
        value={body}
        onChange={(e) => set(e.target.value)}
      />
      <label className={"datePick " + (due ? "has-date" : "")}>
        <CalendarDays size={20} />
        <span>
          {due
            ? new Date(due + "T12:00").toLocaleDateString("en-GB", {
                day: "numeric",
                month: "short",
              })
            : "Date"}
        </span>
        <input
          type="date"
          aria-label="Due date"
          value={due}
          onChange={(e) => setDue(e.target.value)}
          onClick={(e) => {
            try {
              e.currentTarget.showPicker();
            } catch {}
          }}
        />
      </label>
      {due && (
        <button
          type="button"
          className="icon"
          aria-label="Remove due date"
          onClick={() => setDue("")}
        >
          <X size={17} />
        </button>
      )}
      <button className="primary" disabled={busy}>
        <Plus size={20} />
        Add
      </button>
    </form>
  );
}
