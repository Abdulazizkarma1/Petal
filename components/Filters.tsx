import { Trash2 } from "lucide-react";
import { useState } from "react";
import { List, remaining } from "@/lib/types";
import { Act } from "./useBoard";
import { Dialog } from "./Dialog";
export type Filter = "All" | "Open" | "Done";
export function Filters({
  list,
  filter,
  set,
  act,
  busy,
  error,
}: {
  list: List;
  filter: Filter;
  set: (f: Filter) => void;
  act: Act;
  busy: boolean;
  error: string;
}) {
  const [ids, select] = useState<string[]>([]);
  const done = list.tasks.filter((t) => t.done).map((t) => t.id);
  const counts = {
    All: list.tasks.length,
    Open: remaining(list),
    Done: done.length,
  };
  return (
    <div className="filters">
      <div role="group" aria-label="Filter tasks">
        {(["All", "Open", "Done"] as const).map((x) => (
          <button key={x} aria-pressed={filter === x} onClick={() => set(x)}>
            {x} <span>{counts[x]}</span>
          </button>
        ))}
      </div>
      <button
        className="clear"
        aria-label="Clear completed"
        disabled={!done.length || busy}
        onClick={() => select(done)}
      >
        <Trash2 size={17} />
        <span>Clear completed</span>
      </button>
      {!!ids.length && (
        <Dialog title="Clear completed?" close={() => select([])} error={error}>
          <p className="question">
            Delete {ids.length} completed {ids.length === 1 ? "task" : "tasks"}{" "}
            from “{list.name}”? This cannot be undone.
          </p>
          <div className="actions">
            <button className="outline" onClick={() => select([])}>
              Cancel
            </button>
            <button
              disabled={busy}
              className="danger"
              onClick={async () => {
                if (await act({ action: "clear", list: list.id, ids })) {
                  select([]);
                  set("All");
                }
              }}
            >
              Clear completed
            </button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
