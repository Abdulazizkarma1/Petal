import { List, remaining } from "@/lib/types";
import { Garden } from "./Garden";
export function Banner({ list }: { list: List }) {
  const total = list.tasks.length,
    open = remaining(list),
    done = total - open;
  return (
    <header className="banner">
      <div className="banner-copy">
        <div className="today">
          {new Date().toLocaleDateString("en-GB", {
            weekday: "long",
            day: "numeric",
            month: "long",
          })}
        </div>
        <h1>{list.name}</h1>
        <p aria-live="polite">
          <b>
            {done} of {total} done
          </b>
          <span>{open || !total ? open + " open" : "All done!"}</span>
        </p>
      </div>
      <Garden fraction={total ? done / total : 0} />
    </header>
  );
}
