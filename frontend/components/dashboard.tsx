import { useEffect, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  ExternalLink,
  Layers,
  MapPin,
  Menu,
  Pencil,
  Plus,
  Search,
  Users,
  Wallet,
  X,
  MessageSquareText,
  RefreshCw,
  ChevronDown,
  UserPlus,
  CheckCircle2,
  Settings,
  type LucideIcon,
} from "lucide-react";
import {
  caption,
  dateText,
  download,
  Edit,
  findName,
  isOpen,
  keys,
  Kind,
  labels,
  money,
  Page,
  pages,
  Profile,
  Row,
  sections,
  total,
  api,
} from "./model";
import { Dialog, Editor } from "./editor";
import { Gathering } from "./gathering";

function Avatar({ name }: { name: string }) {
  return (
    <span className={"avatar hue" + (name.charCodeAt(0) % 4)}>
      {name
        .split(" ")
        .slice(0, 2)
        .map((x) => x[0])
        .join("")
        .toUpperCase()}
    </span>
  );
}

function Calendar({
  p,
  select,
}: {
  p: Profile;
  select: (day: string) => void;
}) {
  const [offset, setOffset] = useState(0);
  const [year, month] = p.today.split("-").map(Number);
  const first = new Date(year, month - 1 + offset, 1);
  const count = new Date(year, month + offset, 0).getDate();
  const prefix =
    first.getFullYear() +
    "-" +
    String(first.getMonth() + 1).padStart(2, "0") +
    "-";
  return (
    <section className="panel cal">
      <header>
        <h2>
          {first.toLocaleDateString("en-GB", {
            month: "long",
            year: "numeric",
          })}
        </h2>
        <div className="flex">
          <button
            className="square"
            aria-label="Previous month"
            onClick={() => setOffset(offset - 1)}
          >
            <ChevronLeft />
          </button>
          <button className="link" onClick={() => setOffset(0)}>
            Today
          </button>
          <button
            className="square"
            aria-label="Next month"
            onClick={() => setOffset(offset + 1)}
          >
            <ChevronRight />
          </button>
        </div>
      </header>
      <div className="days">
        {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((day) => (
          <small key={day}>{day}</small>
        ))}
        {Array.from({ length: count }, (_, i) => {
          const d = prefix + String(i + 1).padStart(2, "0");
          const n = p.events.filter(
            (e) => !e.cancelled && e.event_date === d
          ).length;
          return (
            <button
              key={i}
              className={(d === p.today ? "today " : "") + (n ? "marked" : "")}
              style={
                !i ? { gridColumnStart: ((first.getDay() + 6) % 7) + 1 } : {}
              }
              title={dateText(d) + " · " + n + " events"}
              onClick={() => select(d)}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
    </section>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
  onClick,
  color,
}: {
  icon: LucideIcon;
  label: string;
  value: string | number;
  onClick: () => void;
  color: string;
}) {
  return (
    <button className="stat panel" onClick={onClick}>
      <span className={"tile " + color}>
        <Icon />
      </span>
      <span>
        <small>{label}</small>
        <b>{value}</b>
      </span>
      <ArrowUpRight className="up" />
    </button>
  );
}

function Reports({ p }: { p: Profile }) {
  const [month, setMonth] = useState("");
  const entries = p.entries.filter((r) =>
    String(r.entry_date).startsWith(month)
  );
  const income = total(entries, "Contribution"),
    expenses = total(entries, "Expense");
  const byMonth = Array.from(
    new Set(entries.map((r) => String(r.entry_date).slice(0, 7)))
  )
    .sort()
    .reverse();
  return (
    <>
      <div className="tools">
        <input
          type="month"
          aria-label="Select month"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
        />
        <button className="link" onClick={() => setMonth("")}>
          All months
        </button>
        <button
          className="secondary"
          disabled={!entries.length}
          onClick={() =>
            download(entries, p.members, "association-" + (month || p.today))
          }
        >
          <Download /> Export CSV
        </button>
      </div>
      <section className="panel">
        <h2>Fund summary</h2>
        <div className="funds">
          {[
            ["Contributions", income],
            ["Expenses", expenses],
            ["Net balance", income - expenses],
          ].map(([label, value]) => (
            <div key={label}>
              <small>{label}</small>
              <h2>{money(p, Number(value))}</h2>
            </div>
          ))}
        </div>
        {byMonth.length === 0 && <p>No entries for this period.</p>}
        {byMonth.map((d) => {
          const items = entries.filter((r) =>
            String(r.entry_date).startsWith(d)
          );
          const incoming = total(items, "Contribution"),
            out = total(items, "Expense");
          return (
            <div key={d} className="monthly">
              <strong>
                {dateText(d + "-01", { month: "long", year: "numeric" })}
              </strong>
              <div className="bar">
                <span
                  style={{
                    width: (100 * incoming) / (incoming + out || 1) + "%",
                  }}
                />
                <i
                  style={{ width: (100 * out) / (incoming + out || 1) + "%" }}
                />
              </div>
              <small>
                {money(p, incoming)} received · {money(p, out)} spent
              </small>
            </div>
          );
        })}
      </section>
      <section className="panel">
        <h2>Participation</h2>
        <div className="funds">
          <div>
            <small>Active members</small>
            <h2>{p.members.filter((m) => m.active).length}</h2>
          </div>
          <div>
            <small>Upcoming RSVPs</small>
            <h2>
              {p.events
                .filter((e) => isOpen(e, p))
                .reduce((s, r) => s + Number(r.attendees), 0)}
            </h2>
          </div>
          <div>
            <small>Resolved requests</small>
            <h2>
              {p.requests.filter((r) => r.state === "Resolved").length} /{" "}
              {p.requests.length}
            </h2>
          </div>
        </div>
      </section>
    </>
  );
}

export default function Dashboard({
  p,
  update,
}: {
  p: Profile;
  update: (next: Profile) => void;
}) {
  const [page, setPage] = useState<Page>("Overview");
  const [mobile, setMobile] = useState(false);
  const [edit, setEdit] = useState<Edit | null>(null);
  const [detail, setDetail] = useState<{ kind: Kind; row: Row } | null>(null);
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState<string | null>(null);
  const [filter, setFilter] = useState("");
  const [day, setDay] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [quick, setQuick] = useState(false);
  const [voiding, setVoiding] = useState(false);
  const [seen, setSeen] = useState("");
  const noticeKey = "association-seen-" + (p.member || p.full_name);
  const openRequests = p.requests.filter((r) => r.state !== "Resolved");
  const active = p.members.filter((r) => r.active);
  const upcoming = p.events
    .filter((r) => isOpen(r, p))
    .sort((a, b) =>
      (a.event_date + String(a.start_time)).localeCompare(
        b.event_date + String(b.start_time)
      )
    );
  const notices = p.notices
    .filter((n) => !n.archived)
    .sort((a, b) => Number(b.pinned) - Number(a.pinned));
  const latest =
    notices
      .map((n) => n.modified)
      .sort()
      .pop() || "";
  const current = sections[page];
  const PageIcon = pages[page];
  const self = p.members.find((m) => m.name === p.member);
  const displayName = String(
    self?.full_name || p.employee?.employee_name || p.full_name
  );
  const role = p.admin ? "Workspace admin" : self ? "Member" : "Employee";
  const balance =
    total(p.entries, "Contribution") - total(p.entries, "Expense");
  const canAdd = (k: Kind) => p.admin || k === "Request";
  const titleFor = (item: Page) =>
    item === "Finance" && !p.admin ? "My contributions" : item;
  const pageFor = (kind: Kind) =>
    Object.keys(sections).find((x) => sections[x as Page] === kind) as Page;
  const close = () => {
    setEdit(null);
    setDetail(null);
    setQuick(false);
    setSearch(null);
    setVoiding(false);
    setError("");
  };
  function go(next: Page, date = "") {
    close();
    setPage(next);
    setMobile(false);
    setQuery("");
    setFilter("");
    setDay(date);
    window.scrollTo(0, 0);
  }
  function create(kind: Kind, row?: Row) {
    close();
    setEdit({ kind, row, date: day });
  }
  function show(kind: Kind, row: Row) {
    close();
    setDetail({ kind, row });
  }
  useEffect(() => {
    if (page === "Announcements") {
      localStorage.setItem(noticeKey, latest);
      setSeen(latest);
    } else setSeen(localStorage.getItem(noticeKey) || "");
  }, [page, latest, noticeKey]);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") setMobile(false);
      if (
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === "k" &&
        !document.querySelector("dialog[open]")
      ) {
        e.preventDefault();
        setSearch("");
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(""), 3200);
      return () => clearTimeout(timer);
    }
  }, [toast]);
  async function run(method = "", params?: object) {
    if (busy) return;
    setBusy(true);
    setError("");
    let saved = false;
    try {
      if (method) {
        await api(method, p, params);
        saved = true;
        close();
      }
      const next = await api("get_profile");
      update(next);
      setToast(method ? "Changes saved" : "Up to date");
    } catch (e) {
      setError(
        saved ? "Saved. Reload to see the latest data." : (e as Error).message
      );
    } finally {
      setBusy(false);
    }
  }
  const nav = (items: Page[]) =>
    items.map((item) => {
      const Icon = pages[item];
      return (
        <button
          key={item}
          className={page === item ? "selected" : ""}
          onClick={() => go(item)}
        >
          <Icon />
          {titleFor(item)}
          {item === "Requests" && openRequests.length > 0 && (
            <b>{openRequests.length}</b>
          )}
        </button>
      );
    });
  const add = (kind: Kind) =>
    canAdd(kind) && (
      <button className="mainBtn" onClick={() => create(kind)}>
        <Plus />
        {kind === "Member" ? "Add " : "New "}
        {labels[kind]}
      </button>
    );
  function summary(kind: Kind, r: Row) {
    switch (kind) {
      case "Member":
        return (
          [r.position, findName(p.committees, r.committee)?.title]
            .filter(Boolean)
            .join(" · ") || "Member"
        );
      case "Committee":
        return (
          active.filter((m) => m.committee === r.name).length +
          " members · Lead: " +
          (findName(active, r.lead)?.full_name || "Unassigned")
        );
      case "Event":
        return String(r.start_time) + " · " + r.venue;
      case "Entry":
        return [
          r.entry_type,
          findName(p.members, r.member)?.full_name,
          dateText(r.entry_date),
        ]
          .filter(Boolean)
          .join(" · ");
      case "Request":
        return r.category + " · " + r.author + " · " + dateText(r.creation);
      case "Notice":
        return dateText(r.creation) + " · " + r.description;
    }
  }
  function matches(kind: Kind, r: Row, q: string) {
    return [caption(r), summary(kind, r), r.description, r.response]
      .join(" ")
      .toLowerCase()
      .includes(q.trim().toLowerCase());
  }
  function line(kind: Kind, r: Row) {
    const Icon = pages[pageFor(kind)];
    const tag =
      kind === "Member"
        ? r.active
          ? "Active"
          : "Inactive"
        : kind === "Request"
        ? r.state
        : kind === "Notice"
        ? r.archived
          ? "Archived"
          : r.pinned
          ? "Pinned"
          : ""
        : kind === "Event"
        ? r.cancelled
          ? "Cancelled"
          : r.going
          ? "Going"
          : r.attendees + " going"
        : kind === "Entry"
        ? r.voided
          ? "Void"
          : (r.entry_type === "Expense" ? "−" : "+") +
            money(p, Number(r.amount))
        : "";
    return (
      <button className="row" key={kind + r.name} onClick={() => show(kind, r)}>
        {kind === "Event" ? (
          <span className="dateBox">
            <small>{dateText(r.event_date, { month: "short" })}</small>
            {String(r.event_date).slice(-2)}
          </span>
        ) : kind === "Member" ? (
          <Avatar name={caption(r)} />
        ) : (
          <span
            className={
              "tile " +
              {
                Notice: "orange",
                Entry: "green",
                Committee: "purple",
                Request: "blue",
              }[kind]
            }
          >
            <Icon />
          </span>
        )}
        <span className="cut">
          <strong>{caption(r)}</strong>
          <small>{summary(kind, r)}</small>
        </span>
        {tag && (
          <span
            className={
              "tag " +
              (r.voided || r.archived || r.cancelled || tag === "Inactive"
                ? "muted"
                : r.entry_type === "Expense"
                ? "orange"
                : r.active || r.going || r.state === "Resolved"
                ? "green"
                : "blue")
            }
          >
            {tag}
          </span>
        )}
        <ChevronRight className="chev" />
      </button>
    );
  }
  function blank(kind: Kind, filtered = false) {
    const Icon = pages[pageFor(kind)];
    const hint =
      kind === "Event"
        ? "Schedule a meetup, workshop or team activity."
        : kind === "Notice"
        ? "Share an update with everyone in the association."
        : kind === "Member"
        ? "Add a member to start your directory."
        : kind === "Committee"
        ? "Organize members into working groups."
        : kind === "Request"
        ? "Send an idea or a request to the association."
        : "Record contributions and expenses here.";
    return (
      <div className="blank">
        <span className="emptyIcon">
          <Icon />
        </span>
        <strong>
          {filtered
            ? "No matching records"
            : kind === "Event"
            ? "No upcoming events"
            : "No " +
              titleFor(pageFor(kind))
                .toLowerCase()
                .replace("my ", "")
                .replace("finance", "entries") +
              " yet"}
        </strong>
        <p>
          {filtered
            ? "Try another search or filter."
            : canAdd(kind)
            ? hint
            : "Updates will appear here."}
        </p>
        {!filtered && canAdd(kind) && (
          <button className="link" onClick={() => create(kind)}>
            <Plus />
            {kind === "Member" ? "Add " : "Create "}
            {labels[kind]}
          </button>
        )}
      </div>
    );
  }
  function preview(kind: Kind, list: Row[], label: string) {
    return (
      <section className="panel">
        <header>
          <h2>{label}</h2>
          <button className="link" onClick={() => go(pageFor(kind))}>
            View all <ArrowRight />
          </button>
        </header>
        {list.length ? list.slice(0, 3).map((r) => line(kind, r)) : blank(kind)}
      </section>
    );
  }

  function listing(kind: Kind) {
    const filters: Record<Kind, string[]> = {
      Event: day ? ["All"] : ["Upcoming", "Going", "Past", "Cancelled", "All"],
      Notice: p.admin ? ["Published", "Archived"] : ["Published"],
      Member: p.admin ? ["Active", "Inactive", "All"] : ["Active"],
      Committee: [],
      Entry: p.admin ? ["All", "Contributions", "Expenses", "Void"] : [],
      Request: ["All", "Open", "In review", "Resolved"],
    };
    const choices = filters[kind],
      f = filter || choices[0];
    let list = p[keys[kind]].filter(
      (r) => matches(kind, r, query) && (!day || r.event_date === day)
    );
    if (kind === "Event")
      list.sort((a, b) =>
        (a.event_date + String(a.start_time)).localeCompare(
          b.event_date + String(b.start_time)
        )
      );
    if (kind === "Notice")
      list.sort((a, b) => Number(b.pinned) - Number(a.pinned));
    if (kind === "Entry")
      list.sort((a, b) =>
        String(b.entry_date).localeCompare(String(a.entry_date))
      );
    list = list.filter((r) => {
      switch (f) {
        case "Upcoming":
          return isOpen(r, p);
        case "Going":
          return r.going && isOpen(r, p);
        case "Past":
          return !r.cancelled && !isOpen(r, p);
        case "Cancelled":
          return !!r.cancelled;
        case "Published":
          return !r.archived;
        case "Archived":
          return !!r.archived;
        case "Active":
          return !!r.active;
        case "Inactive":
          return !r.active;
        case "Void":
          return !!r.voided;
        case "Expenses":
        case "Contributions":
          return !r.voided && r.entry_type + "s" === f;
        default:
          return !f || f === "All" || r.state === f;
      }
    });
    return (
      <>
        {kind === "Entry" && (
          <section className="panel">
            <div className="funds">
              <div>
                <small>{p.admin ? "Contributions" : "Total contributed"}</small>
                <h2>{money(p, total(p.entries, "Contribution"))}</h2>
              </div>
              {p.admin && (
                <>
                  <div>
                    <small>Expenses</small>
                    <h2>{money(p, total(p.entries, "Expense"))}</h2>
                  </div>
                  <div>
                    <small>Balance</small>
                    <h2>{money(p, balance)}</h2>
                  </div>
                </>
              )}
            </div>
          </section>
        )}
        <section className="panel">
          <div className="tools">
            <label className="search">
              <Search />
              <input
                placeholder={"Search " + titleFor(page).toLowerCase()}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
            {choices.length > 1 && (
              <select
                value={f}
                aria-label="Filter"
                onChange={(e) => setFilter(e.target.value)}
              >
                {choices.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            )}
            {day && (
              <button className="secondary" onClick={() => setDay("")}>
                {dateText(day)}
                <X />
              </button>
            )}
            {kind === "Entry" && (
              <button
                className="secondary"
                disabled={!list.length}
                onClick={() => download(list, p.members, "entries-" + p.today)}
              >
                <Download /> CSV
              </button>
            )}
          </div>
          {list.length
            ? list.map((r) => line(kind, r))
            : blank(kind, Boolean(query || filter || day))}
        </section>
      </>
    );
  }
  function record({ kind, row: r }: { kind: Kind; row: Row }) {
    const committee = kind === "Committee";
    return (
      <Dialog title={caption(r)} close={close}>
        <div className="record">
          <small>{labels[kind].toUpperCase()}</small>
          {kind === "Event" ? (
            <>
              <p>
                <Clock /> {dateText(r.event_date)} · {r.start_time} (
                {p.timezone})
              </p>
              <p>
                <MapPin />{" "}
                {/^https?:\/\//i.test(String(r.venue)) ? (
                  <a href={String(r.venue)} target="_blank" rel="noreferrer">
                    {r.venue}
                  </a>
                ) : (
                  r.venue
                )}
              </p>
              <p>
                <Users /> {r.cancelled ? "Cancelled" : r.attendees + " going"}
              </p>
              {p.admin && !!r.attendee_names && <p>{r.attendee_names}</p>}
            </>
          ) : kind === "Notice" ? (
            <p>
              {dateText(r.creation)} {r.pinned ? " · Pinned" : ""}{" "}
              {r.archived ? " · Archived" : ""}
            </p>
          ) : (
            <p>{summary(kind, r)}</p>
          )}
          {kind === "Member" && (
            <p>
              {r.active ? "Active" : "Inactive"}{" "}
              {p.admin ? " · " + (r.account || "No account linked") : ""}
            </p>
          )}
          {kind === "Entry" && (
            <h2>
              {money(p, Number(r.amount))} {r.voided ? "· Voided" : ""}
            </h2>
          )}
          {!!r.description && <p className="note">{r.description}</p>}
          {kind === "Request" && (
            <>
              <strong>{r.state}</strong>
              <p>{r.response || "No response yet."}</p>
            </>
          )}
          {committee &&
            active
              .filter((m) => m.committee === r.name)
              .map((m) => line("Member", m))}
          {voiding && (
            <p>
              Void this entry? It will remain in the history and be excluded
              from totals.
            </p>
          )}
        </div>
        {message}
        <footer>
          {p.admin && kind !== "Entry" && (
            <button className="secondary" onClick={() => create(kind, r)}>
              <Pencil />
              {kind === "Request" ? "Review" : "Edit"}
            </button>
          )}
          {p.admin && kind === "Entry" && !r.voided && (
            <button
              disabled={busy}
              className="secondary danger"
              onClick={() =>
                voiding
                  ? run("save_record", {
                      kind,
                      record: r.name,
                      modified: r.modified,
                      values: { voided: 1 },
                    })
                  : setVoiding(true)
              }
            >
              {voiding ? "Confirm void" : "Void entry"}
            </button>
          )}
          {kind === "Event" && isOpen(r, p) && (
            <button
              className="mainBtn"
              disabled={busy}
              onClick={() =>
                run("attend", { event: r.name, going: r.going ? 0 : 1 })
              }
            >
              <Check />
              {r.going ? "Cancel RSVP" : "I’m going"}
            </button>
          )}
        </footer>
      </Dialog>
    );
  }
  const groups: Page[][] = [
    ["Overview", "Members", "Committees"],
    ["Events", "Announcements", "Requests"],
    p.admin ? ["Finance", "Reports"] : ["Finance"],
  ];
  const tasks: [string, boolean, Kind][] = [
    ["Add your first member", active.length > 0, "Member"],
    ["Set up a committee", !!p.committees.length, "Committee"],
    ["Schedule a team event", !!p.events.length, "Event"],
    ["Publish an announcement", !!notices.length, "Notice"],
  ];
  const done = tasks.filter((t) => t[1]).length;
  const results =
    search === null
      ? []
      : (Object.keys(keys) as Kind[]).flatMap((k) =>
          p[keys[k]]
            .filter((r) => matches(k, r, search))
            .map((row) => ({ k, row }))
        );
  const message = error && (
    <div role="alert" className="error">
      {error}
      <button aria-label="Dismiss message" onClick={() => setError("")}>
        <X />
      </button>
    </div>
  );
  return (
    <div className="shell">
      {mobile && (
        <button
          aria-label="Close navigation"
          className="scrim"
          onClick={() => setMobile(false)}
        />
      )}
      <aside className={mobile ? "visible" : ""}>
        <button className="logo" onClick={() => go("Overview")}>
          <i>
            <Layers />
          </i>
          <strong>{p.association_name}</strong>
        </button>
        <nav>
          {groups.map((items, i) => (
            <div key={i}>
              <small>{["Workspace", "Community", "Accounts"][i]}</small>
              {nav(items)}
            </div>
          ))}
        </nav>
        <div className="bottom">
          {p.admin && nav(["Settings"])}
          <button className="me" onClick={() => go("Profile")}>
            <Avatar name={displayName} />
            <span className="cut">
              <strong>{displayName}</strong>
              <small>{role}</small>
            </span>
            <ChevronRight />
          </button>
        </div>
      </aside>
      <div className="workspace">
        <div className="top">
          <button
            className="square mobile"
            aria-label="Menu"
            onClick={() => setMobile(true)}
          >
            <Menu />
          </button>
          <span className="crumb">
            <PageIcon />
            {titleFor(page)}
          </span>
          <button
            className="search"
            aria-label="Search workspace"
            onClick={() => setSearch("")}
          >
            <Search />
            <span>Search workspace</span>
            <kbd>Ctrl K</kbd>
          </button>
          <button
            className="square"
            title="Refresh"
            disabled={busy}
            onClick={() => run()}
          >
            <RefreshCw className={busy ? "spin" : ""} />
          </button>
          <button
            className="square bell"
            title="Announcements"
            onClick={() => go("Announcements")}
          >
            <Bell />
            {latest > seen && <i />}
          </button>
          <button
            className="profileButton"
            aria-label="My profile"
            onClick={() => go("Profile")}
          >
            <Avatar name={displayName} />
          </button>
        </div>
        <div className="contentArea">
          {page === "Overview" ? (
            <>
              <section className="hero">
                <Gathering />
                <div>
                  <span>
                    <CalendarDays />
                    {dateText(p.today, {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </span>
                  <h1>Welcome, {displayName.split(" ")[0]}!</h1>
                  <p>
                    {p.admin
                      ? "Here’s what’s happening in your association."
                      : "Catch up with your team and find your next event."}
                  </p>
                  <div className="flex">
                    <button
                      className="primaryWhite"
                      onClick={() => (p.admin ? setQuick(true) : go("Events"))}
                    >
                      {p.admin ? (
                        <>
                          <Plus />
                          Create new
                          <ChevronDown />
                        </>
                      ) : (
                        <>
                          Explore events
                          <ArrowRight />
                        </>
                      )}
                    </button>
                    <button
                      className="outlineWhite"
                      onClick={() =>
                        p.admin ? create("Member") : create("Request")
                      }
                    >
                      {p.admin ? (
                        <>
                          <UserPlus />
                          Add member
                        </>
                      ) : (
                        <>Send request</>
                      )}
                    </button>
                  </div>
                </div>
              </section>
              <div className="stats">
                <Stat
                  icon={Users}
                  label="Active members"
                  value={active.length}
                  color="blue"
                  onClick={() => go("Members")}
                />
                <Stat
                  icon={CalendarDays}
                  label="Upcoming events"
                  value={upcoming.length}
                  color="purple"
                  onClick={() => go("Events")}
                />
                <Stat
                  icon={Wallet}
                  label={p.admin ? "Fund balance" : "My contributions"}
                  value={money(p, balance)}
                  color="green"
                  onClick={() => go("Finance")}
                />
                <Stat
                  icon={MessageSquareText}
                  label="Open requests"
                  value={openRequests.length}
                  color="orange"
                  onClick={() => go("Requests")}
                />
              </div>
              <div className="columns">
                <div className="stack">
                  {preview("Event", upcoming, "Upcoming events")}
                  {preview("Notice", notices, "Announcements")}
                </div>
                <div className="stack">
                  <Calendar p={p} select={(d) => go("Events", d)} />
                  {p.admin && done < tasks.length ? (
                    <section className="panel steps">
                      <header>
                        <h2>Getting started</h2>
                        <span className="tag blue">{done} of 4</span>
                      </header>
                      <div className="bar">
                        <span style={{ width: done * 25 + "%" }} />
                      </div>
                      {tasks.map(([text, complete, k]) => (
                        <button
                          className={complete ? "done" : ""}
                          key={text}
                          onClick={() =>
                            complete ? go(pageFor(k)) : create(k)
                          }
                        >
                          <CheckCircle2 />
                          {text}
                          <ChevronRight />
                        </button>
                      ))}
                    </section>
                  ) : (
                    preview("Request", openRequests, "Open requests")
                  )}
                </div>
              </div>
            </>
          ) : (
            <>
              <header className="heading">
                <h1>{titleFor(page)}</h1>
                {current && add(current)}
              </header>
              {current && listing(current)}
              {page === "Reports" && <Reports p={p} />}
              {page === "Settings" && p.admin && (
                <section className="panel record">
                  <header>
                    <h2>{p.association_name}</h2>
                    <button
                      className="secondary"
                      onClick={() => setEdit({ kind: "Settings" })}
                    >
                      <Settings />
                      Edit settings
                    </button>
                  </header>
                  <p>Currency · {p.currency}</p>
                  <p>Time zone · {p.timezone}</p>
                  <p>{p.employees?.length} active employees in HRMS</p>
                  <a className="link" href="/desk">
                    Open Frappe Desk <ExternalLink />
                  </a>
                  <a className="link" href="/desk/employee">
                    Manage employees <ExternalLink />
                  </a>
                  <a className="link" href="/desk/user">
                    Manage user access <ExternalLink />
                  </a>
                </section>
              )}
              {page === "Profile" && (
                <section className="panel record">
                  <header>
                    <h2>{displayName}</h2>
                    <span className="tag blue">{role}</span>
                  </header>
                  {self && <p>{summary("Member", self)}</p>}
                  {p.employee && (
                    <p>
                      {[
                        p.employee.company,
                        p.employee.department,
                        p.employee.designation,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  )}
                  <a href="/me" className="link">
                    My Frappe account <ExternalLink />
                  </a>
                  <h2>My RSVPs</h2>
                  {upcoming.filter((e) => e.going).map((e) => line("Event", e))}
                  {!upcoming.some((e) => e.going) && (
                    <button className="link" onClick={() => go("Events")}>
                      Explore upcoming events <ArrowRight />
                    </button>
                  )}
                </section>
              )}
            </>
          )}
        </div>
      </div>
      {quick && (
        <Dialog title="Create new" close={close}>
          <div className="actions">
            {(
              [
                "Event",
                "Notice",
                "Member",
                "Committee",
                "Entry",
                "Request",
              ] as Kind[]
            ).map((k) => {
              const Icon = pages[pageFor(k)];
              return (
                <button key={k} onClick={() => create(k)}>
                  <Icon />
                  {k === "Entry"
                    ? "Finance entry"
                    : labels[k][0].toUpperCase() + labels[k].slice(1)}
                  <ChevronRight />
                </button>
              );
            })}
          </div>
        </Dialog>
      )}
      {search !== null && (
        <Dialog title="Search workspace" close={close}>
          <input
            autoFocus
            placeholder="Search names, events, requests…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {results.slice(0, 40).map(({ k, row }) => line(k, row))}
          {results.length === 0 && <p>No results found.</p>}
        </Dialog>
      )}
      {detail && record(detail)}
      {edit && (
        <Editor
          error={error}
          p={p}
          edit={edit}
          busy={busy}
          close={close}
          save={(data) => run("save_record", data)}
        />
      )}
      {error && !edit && !detail && message}
      {toast && (
        <div role="status" className="toast">
          <Check />
          {toast}
        </div>
      )}
    </div>
  );
}
