import { useCallback, useEffect, useRef, useState } from "react";
import { Workspace } from "@/lib/types";
export type Act = (
  input: Record<string, unknown>,
) => Promise<string | undefined>;
export function useBoard() {
  const [data, setData] = useState<Workspace>(),
    [chosen, choose] = useState(""),
    [error, fail] = useState(""),
    [busy, setBusy] = useState(false);
  const seq = useRef(0),
    lock = useRef(false);
  const refresh = useCallback(async () => {
    const ticket = ++seq.current;
    try {
      const r = await fetch("/api/workspace", { cache: "no-store" });
      if (ticket !== seq.current) return;
      if (r.status === 401) {
        setData(undefined);
        location.replace("/login");
        return;
      }
      if (!r.ok) throw Error();
      const json = await r.json();
      if (ticket === seq.current) {
        setData(json);
        fail("");
      }
    } catch {
      fail("Could not update your lists. Check your connection.");
    }
  }, []);
  useEffect(() => {
    choose(location.hash.slice(1));
    const sync = () => {
      if (!lock.current && !document.hidden) void refresh();
    };
    const hash = () => choose(location.hash.slice(1));
    window.addEventListener("focus", sync);
    window.addEventListener("online", sync);
    window.addEventListener("hashchange", hash);
    const interval = setInterval(sync, 30000);
    void refresh();
    return () => {
      seq.current++;
      clearInterval(interval);
      window.removeEventListener("focus", sync);
      window.removeEventListener("online", sync);
      window.removeEventListener("hashchange", hash);
    };
  }, [refresh]);
  const select = (id: string) => {
    choose(id);
    history.replaceState(null, "", id ? "#" + id : "/");
  };
  const act: Act = async (input) => {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    fail("");
    seq.current++;
    try {
      const r = await fetch(
        input.action === "logout" ? "/api/account" : "/api/workspace",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
        },
      );
      if (r.status === 401 || (input.action === "logout" && r.ok)) {
        setData(undefined);
        location.replace("/login");
        return;
      }
      const res = await r.json();
      if (!r.ok) {
        if (r.status === 409) await refresh();
        fail(res.error || "Could not save changes.");
        return;
      }
      if (res.updated) setData(res.updated);
      else await refresh();
      if (input.action === "create") select(res.id);
      if (input.action === "remove") select("");
      return res.id || "ok";
    } catch {
      fail("Connection lost. Refresh to check your changes.");
    } finally {
      setBusy(false);
      lock.current = false;
    }
  };
  return {
    data,
    list: data?.lists.find((l) => l.id === chosen) || data?.lists[0],
    select,
    act,
    error,
    busy,
    refresh,
    fail,
  };
}
