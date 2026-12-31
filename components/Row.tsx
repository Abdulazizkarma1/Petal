import { Handle } from "./Handle";
import { dueInfo } from "@/lib/dates";
import { Clock, CalendarDays } from "lucide-react";
import { Check, Ellipsis, Pencil, Trash2 } from "lucide-react";
import { Task } from "@/lib/types";
import { Change } from "./Changes";
import { Act } from "./useBoard";
export function Row({
  task,
  list,
  act,
  change,
  busy,
  index,
  count,
  move,
}: {
  index: number;
  count: number;
  move?: (n: number) => void;
  task: Task;
  list: string;
  act: Act;
  change: (v: Change) => void;
  busy: boolean;
}) {
  const date = task.due && !task.done ? dueInfo(task.due) : null;
  return (
    <li className="row">
      {move && (
        <Handle label={task.body} index={index} move={move} disabled={busy} />
      )}
      <label className="tick">
        <input
          type="checkbox"
          aria-label={task.body}
          checked={task.done}
          disabled={busy}
          onChange={(e) =>
            act({ action: "toggle", list, id: task.id, done: e.target.checked })
          }
        />
        <span>{task.done && <Check size={17} strokeWidth={2.8} />}</span>
      </label>
      <button
        className={"body " + (task.done ? "finished" : "")}
        onClick={() => change({ action: "edit", task })}
      >
        {task.body}
      </button>
      {date && (
        <span
          className={
            "due " + (date.late ? "late" : date.today ? "is-today" : "")
          }
        >
          {date.late ? <Clock size={16} /> : <CalendarDays size={16} />}
          {date.label}
        </span>
      )}
      <details>
        <summary aria-label={"Actions for " + task.body}>
          <Ellipsis size={21} />
        </summary>
        <div className="pop">
          <button onClick={() => change({ action: "edit", task })}>
            <Pencil size={17} />
            Edit task
          </button>
          {move && (
            <>
              <button disabled={!index || busy} onClick={() => move(index - 1)}>
                Move up
              </button>
              <button
                disabled={index === count - 1 || busy}
                onClick={() => move(index + 1)}
              >
                Move down
              </button>
            </>
          )}
          <button onClick={() => change({ action: "delete", task })}>
            <Trash2 size={17} />
            Delete task
          </button>
        </div>
      </details>
    </li>
  );
}
