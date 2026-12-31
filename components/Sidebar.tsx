import { useState } from "react";
import {
  Sun,
  Moon,
  Star,
  House,
  Book,
  ShoppingBag,
  ListChecks,
  PanelLeft,
  Plus,
  ChevronDown,
  LogOut,
  Users,
} from "lucide-react";
import { Logo } from "./Logo";
import { Workspace, initials, remaining } from "@/lib/types";
import type { Act } from "./useBoard";
export function Avatar({ name }: { name: string }) {
  return (
    <span aria-hidden className="avatar">
      {initials(name)}
    </span>
  );
}
export function Sidebar({
  data,
  selected,
  select,
  create,
  collapse,
  act,
  join,
}: {
  join: () => void;
  data: Workspace;
  selected?: string;
  select: (s: string) => void;
  create: () => void;
  collapse: () => void;
  act: Act;
}) {
  const [menu, set] = useState(false);
  const { user, lists } = data;
  return (
    <div
      className="navigation"
      onKeyDown={(e) => {
        if (e.key === "Escape") set(false);
      }}
    >
      <div className="spread brand">
        <Logo />
        <button className="icon" aria-label="Close sidebar" onClick={collapse}>
          <PanelLeft size={20} />
        </button>
      </div>
      <button className="primary new" onClick={create}>
        <Plus size={21} />
        New list
      </button>
      <nav aria-label="Lists">
        {["My lists", "Shared with me"].map((label, i) => {
          const group = lists.filter((l) =>
            i ? l.owner_id !== user.id : l.owner_id === user.id,
          );
          return group.length ? (
            <section key={label}>
              <h2>{label}</h2>
              {group.map((l, index) => {
                const Icon = i
                  ? Users
                  : [Star, House, Book, ShoppingBag][index] || ListChecks;
                return (
                  <button
                    key={l.id}
                    aria-current={l.id === selected ? "page" : undefined}
                    onClick={() => select(l.id)}
                  >
                    <Icon size={19} />
                    <span>{l.name}</span>
                    <small aria-label={remaining(l) + " open"}>
                      {remaining(l)}
                    </small>
                  </button>
                );
              })}
            </section>
          ) : null;
        })}
        <button className="join-list" onClick={join}>
          <Users size={18} />
          Join list
        </button>
      </nav>
      <div className="theme" role="group" aria-label="Appearance">
        {["Light", "Dark"].map((t, i) => (
          <button
            key={t}
            onClick={() => {
              document.documentElement.dataset.theme = t.toLowerCase();
              try {
                localStorage.setItem("petal-theme", t.toLowerCase());
              } catch {}
            }}
          >
            {i ? <Moon size={18} /> : <Sun size={18} />}
            {t}
          </button>
        ))}
      </div>
      <div className="sidebar-foot">
        {menu && (
          <div className="account pop">
            <p>{user.login}</p>
            <button onClick={() => act({ action: "logout" })}>
              <LogOut size={18} />
              Sign out
            </button>
          </div>
        )}
        <button
          className="profile"
          aria-expanded={menu}
          onClick={() => set(!menu)}
        >
          <Avatar name={user.name} />
          <span>{user.name}</span>
          <ChevronDown size={20} />
        </button>
      </div>
    </div>
  );
}
