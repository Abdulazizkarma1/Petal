import { Plant, Spark } from "./Flower";
import { Lock, Plus } from "lucide-react";
import type { Act } from "./useBoard";
export function First({ act, busy }: { act: Act; busy: boolean }) {
  return (
    <form
      className="first"
      onSubmit={async (e) => {
        e.preventDefault();
        await act({
          action: "create",
          name: new FormData(e.currentTarget).get("name"),
        });
      }}
    >
      <svg aria-hidden viewBox="0 0 360 226">
        <g transform="translate(188 125) scale(1.2)">
          <Plant fraction={0} />
        </g>
        <Spark x={81} y={108} />
        <Spark x={106} y={85} r={0.5} />
        <Spark x={276} y={130} />
      </svg>
      <h1>Your first list</h1>
      <p className="muted">What would you like to get done?</p>
      <label className="field">
        List name
        <input name="name" maxLength={100} placeholder="Demo day" required />
      </label>
      <button className="primary" disabled={busy}>
        <Plus size={21} />
        Create list
      </button>
      <small className="muted">
        <Lock size={16} />
        Private by default
      </small>
    </form>
  );
}
