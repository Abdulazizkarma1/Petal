"use client";
import { useState, useEffect, useRef } from "react";
import { Share, Join } from "./Share";
import {
  UserPlus,
  Menu,
  List as ListIcon,
  ChevronRight,
  Ellipsis,
  Pencil,
  Trash2,
} from "lucide-react";
import { Logo } from "./Logo";
import { Sidebar, Avatar } from "./Sidebar";
import { useBoard } from "./useBoard";
import { Banner } from "./Banner";
import { Changes, Change } from "./Changes";
import { Composer } from "./Composer";
import { Filters, Filter } from "./Filters";
import { Row } from "./Row";
import { First } from "./First";
import "./board.css";
export default function Board() {
  const { data, list, select, act, error, busy, refresh, fail } = useBoard();
  const [collapsed, collapse] = useState(false),
    [change, show] = useState<Change>();
  const [filter, setFilter] = useState<Filter>("All"),
    [notice, say] = useState("");
  useEffect(() => {
    setFilter("All");
    say("");
  }, [list?.id]);
  const [sharing, share] = useState<"invite" | "join">();
  const drawer = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    function close(e: Event) {
      document
        .querySelectorAll<HTMLDetailsElement>("details[open]")
        .forEach((el) => {
          if (
            e.type === "keydown" ||
            !el.querySelector("summary")?.contains(e.target as Node)
          )
            el.open = false;
        });
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") close(e);
    }
    document.addEventListener("click", close);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("click", close);
      document.removeEventListener("keydown", escape);
    };
  }, []);
  if (!data)
    return (
      <main className="center">
        <Logo />
        {error ? (
          <>
            <p role="alert">{error}</p>
            <button onClick={refresh}>Retry</button>
          </>
        ) : (
          <span role="status">Opening your lists…</span>
        )}
      </main>
    );
  const sidebar = (
    <Sidebar
      join={() => {
        drawer.current?.close();
        share("join");
      }}
      data={data}
      selected={list?.id}
      select={(id) => {
        drawer.current?.close();
        select(id);
      }}
      create={() => {
        drawer.current?.close();
        show({ action: "create" });
      }}
      collapse={() => {
        if (drawer.current?.open) drawer.current.close();
        else collapse(true);
      }}
      act={act}
    />
  );
  const visible =
    list?.tasks.filter(
      (t) => filter === "All" || t.done === (filter === "Done"),
    ) || [];
  async function reorder(from: number, to: number) {
    if (!list || to < 0 || to >= list.tasks.length || from === to || busy)
      return;
    const previous = list.tasks.map((t) => t.id),
      desired = [...previous];
    desired.splice(to, 0, desired.splice(from, 1)[0]);
    if (await act({ action: "move", list: list.id, previous, desired }))
      say("Moved task to position " + (to + 1));
  }
  const owner = list?.owner_id === data.user.id;
  return (
    <div className={"board " + (collapsed ? "collapsed" : "")}>
      <aside>{sidebar}</aside>
      <dialog
        className="drawer"
        ref={drawer}
        onClick={(e) => {
          if (e.target === drawer.current) drawer.current.close();
        }}
        aria-label="List navigation"
      >
        {sidebar}
      </dialog>
      <main className="main">
        <div className="top">
          <button
            className="icon reveal"
            aria-label="Open sidebar"
            onClick={() =>
              matchMedia("(max-width: 820px)").matches
                ? drawer.current?.showModal()
                : collapse(false)
            }
          >
            <Menu />
          </button>
          <div className="crumb">
            <ListIcon size={19} />
            {!list || owner ? "My lists" : "Shared with me"}
            {list && (
              <>
                <ChevronRight size={16} />
                <b>{list.name}</b>
              </>
            )}
          </div>
          <div className="small-logo">
            <Logo />
          </div>
          {list && (
            <div className="tools">
              <div className="avatars">
                {list.people
                  ?.filter((p) => p.accepted)
                  .slice(0, 3)
                  .map((p) => (
                    <Avatar key={p.id} name={p.name} />
                  ))}
              </div>
              {owner ? (
                <button
                  className="outline share"
                  onClick={() => share("invite")}
                  aria-label="Share"
                >
                  <UserPlus size={19} />
                  <span>Share</span>
                </button>
              ) : (
                <button
                  className="text"
                  onClick={() => {
                    if (confirm("Leave this list?"))
                      act({
                        action: "revoke",
                        list: list.id,
                        member: data.user.id,
                      });
                  }}
                >
                  Leave
                </button>
              )}
              {owner && (
                <details>
                  <summary aria-label="List options">
                    <Ellipsis />
                  </summary>
                  <div className="pop">
                    <button onClick={() => show({ action: "rename" })}>
                      <Pencil size={18} />
                      Rename list
                    </button>
                    <button onClick={() => show({ action: "remove" })}>
                      <Trash2 size={18} />
                      Delete list
                    </button>
                  </div>
                </details>
              )}
            </div>
          )}
        </div>
        {error && !change && (
          <div className="error spread" role="alert">
            {error}
            <button onClick={refresh}>Refresh</button>
          </div>
        )}
        {list ? (
          <div className="content" key={list.id}>
            <Banner list={list} />
            <Composer list={list.id} act={act} busy={busy} />
            <Filters
              list={list}
              filter={filter}
              set={setFilter}
              act={act}
              busy={busy}
              error={error}
            />
            <span className="sr" role="status">
              {notice}
            </span>
            <span id="move-help" className="sr">
              Use the up and down arrows to move the task.
            </span>
            <ul aria-label="Tasks">
              {visible.map((task, index) => (
                <Row
                  index={index}
                  count={visible.length}
                  move={filter === "All" ? (n) => reorder(index, n) : undefined}
                  key={task.id}
                  task={task}
                  act={act}
                  list={list.id}
                  change={show}
                  busy={busy}
                />
              ))}
            </ul>
            {!visible.length && (
              <p className="empty">
                {filter === "Done"
                  ? "No completed tasks yet."
                  : filter === "Open"
                    ? "No open tasks."
                    : "Add your first task to get started."}
              </p>
            )}
          </div>
        ) : (
          <First act={act} busy={busy} />
        )}
      </main>
      {sharing === "invite" && owner && list && (
        <Share
          list={list}
          busy={busy}
          error={error}
          act={act}
          close={() => {
            fail("");
            share(undefined);
          }}
        />
      )}
      {sharing === "join" && (
        <Join
          select={select}
          busy={busy}
          error={error}
          act={act}
          close={() => {
            fail("");
            share(undefined);
          }}
        />
      )}
      {change && (
        <Changes
          act={act}
          list={list}
          busy={busy}
          change={change}
          error={error}
          close={() => {
            show(undefined);
            fail("");
          }}
        />
      )}
    </div>
  );
}
