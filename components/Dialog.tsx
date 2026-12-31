import { useEffect, useId, useRef, ReactNode } from "react";
import { X } from "lucide-react";
export function Dialog({
  title,
  close,
  children,
  error,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
  error?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null),
    id = useId();
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    d.querySelector("input")?.focus();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={close}
      aria-labelledby={id}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <section className="inside">
        <div className="spread">
          <h2 id={id}>{title}</h2>
          <button className="icon" onClick={close} aria-label="Close dialog">
            <X />
          </button>
        </div>
        {children}
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
      </section>
    </dialog>
  );
}
