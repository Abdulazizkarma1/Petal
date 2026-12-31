import { List, Task } from "@/lib/types";
import { Dialog } from "./Dialog";
import { Act } from "./useBoard";
export type Change = {
  action: "create" | "rename" | "remove" | "edit" | "delete";
  task?: Task;
};
export function Changes({
  change,
  close,
  list,
  act,
  error,
  busy,
}: {
  change: Change;
  list?: List;
  act: Act;
  error: string;
  close: () => void;
  busy: boolean;
}) {
  const { action, task } = change;
  const title = {
    create: "New list",
    rename: "Rename list",
    remove: "Delete list?",
    edit: "Edit task",
    delete: "Delete task?",
  }[action];
  const deleting = action === "remove" || action === "delete";
  const content = task?.body || (action === "create" ? "" : list?.name);
  return (
    <Dialog title={title} close={close} error={error}>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          if (
            await act({
              action,
              list: list?.id,
              id: task?.id,
              ...Object.fromEntries(form),
            })
          )
            close();
        }}
      >
        {deleting ? (
          <p className="question">
            Delete “{content}”{task ? "" : " and all its tasks"}? This cannot be
            undone.
          </p>
        ) : (
          <label className="field">
            {task ? "Task" : "List name"}
            <input
              required
              maxLength={task ? 500 : 100}
              name={task ? "body" : "name"}
              defaultValue={content}
            />
          </label>
        )}
        {action === "edit" && (
          <label className="field">
            Due date
            <input name="due" type="date" defaultValue={task?.due || ""} />
          </label>
        )}
        <div className="actions">
          <button type="button" className="outline" onClick={close}>
            Cancel
          </button>
          <button disabled={busy} className={deleting ? "danger" : "primary"}>
            {deleting ? "Delete" : action === "create" ? "Create list" : "Save"}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
