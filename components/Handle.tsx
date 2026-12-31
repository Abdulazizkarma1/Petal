import { GripVertical } from "lucide-react";
import { useRef } from "react";
export function Handle({
  label,
  index,
  move,
  disabled,
}: {
  label: string;
  index: number;
  move: (n: number) => void;
  disabled: boolean;
}) {
  const target = useRef<HTMLElement | null>(null);
  function clear() {
    target.current?.classList.remove("drop");
    target.current = null;
  }
  return (
    <button
      type="button"
      className="grip"
      aria-label={"Move " + label}
      aria-describedby="move-help"
      disabled={disabled}
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        e.currentTarget.closest("li")?.classList.add("dragging");
      }}
      onPointerMove={(e) => {
        if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
        clear();
        const row = document
          .elementFromPoint(e.clientX, e.clientY)
          ?.closest("li");
        if (row && row.parentElement === e.currentTarget.closest("ul")) {
          target.current = row;
          row.classList.add("drop");
        }
        if (e.clientY > window.innerHeight - 60) window.scrollBy(0, 20);
        if (e.clientY < 60) window.scrollBy(0, -20);
      }}
      onPointerUp={(e) => {
        const hit = target.current;
        if (hit && hit.parentElement) {
          const to = Array.from(hit.parentElement.children).indexOf(hit);
          if (index !== to) move(to);
        }
        clear();
        e.currentTarget.closest("li")?.classList.remove("dragging");
      }}
      onLostPointerCapture={(e) => {
        clear();
        e.currentTarget.closest("li")?.classList.remove("dragging");
      }}
      onKeyDown={(e) => {
        if (["ArrowUp", "ArrowDown"].includes(e.key)) {
          e.preventDefault();
          move(index + (e.key === "ArrowUp" ? -1 : 1));
        }
      }}
    >
      <GripVertical size={19} />
    </button>
  );
}
