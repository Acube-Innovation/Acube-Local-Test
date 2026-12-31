import { FormEvent, ReactNode, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { Profile, Edit, labels, caption } from "./model";

export function Dialog({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby="modal-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="modal">
        <header>
          <h2 id="modal-title">{title}</h2>
          <button className="square" aria-label="Close" onClick={close}>
            <X />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}

export function Editor({
  edit,
  p,
  close,
  save,
  busy,
  error,
}: {
  edit: Edit;
  p: Profile;
  close: () => void;
  save: (data: object) => void;
  busy: boolean;
  error: string;
}) {
  const { kind, row } = edit;
  const [income, setIncome] = useState(true);
  const [account, setAccount] = useState(String(row?.account || ""));
  const [fullName, setName] = useState(String(row?.full_name || ""));
  const [position, setPosition] = useState(String(row?.position || ""));
  const review = kind === "Request" && !!row;
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const values: Record<string, unknown> = Object.fromEntries(
      new FormData(form)
    );
    form
      .querySelectorAll<HTMLInputElement>("input[type=checkbox]")
      .forEach((el) => (values[el.name] = Number(el.checked)));
    save({
      kind,
      values,
      record: row?.name || "",
      modified: row?.modified || "",
    });
  }
  function field(
    key: string,
    label: string,
    type = "text",
    value = "",
    optional = false
  ) {
    return (
      <label>
        {label}
        <input
          type={type}
          name={key}
          defaultValue={String(row?.[key] ?? value)}
          required={!optional}
          maxLength={140}
          max={key === "entry_date" ? p.today : undefined}
          min={key === "amount" ? "0.01" : undefined}
          step={key === "amount" ? "0.01" : undefined}
        />
      </label>
    );
  }
  const check = (key: string, label: string, initial = false) => (
    <label className="check">
      <input
        name={key}
        type="checkbox"
        defaultChecked={Boolean(row ? row[key] : initial)}
      />
      {label}
    </label>
  );
  const text = (label: string, key = "description", required = false) => (
    <label>
      {label}
      <textarea
        rows={4}
        name={key}
        required={required}
        maxLength={5000}
        defaultValue={String(row?.[key] || "")}
      />
    </label>
  );
  const members = p.members.filter((r) => r.active);
  const options = members.map((m) => (
    <option key={m.name} value={m.name}>
      {caption(m)}
    </option>
  ));
  const title =
    kind === "Settings"
      ? "Association settings"
      : review
      ? "Review request"
      : (row ? "Edit " : kind === "Member" ? "Add " : "New ") + labels[kind];
  return (
    <Dialog title={title} close={close}>
      <form onSubmit={submit}>
        {kind === "Settings" ? (
          <>
            {field(
              "association_name",
              "Association name",
              "text",
              p.association_name
            )}
            <label>
              Currency
              <select name="currency" defaultValue={p.currency}>
                {[
                  ...new Set([
                    p.currency,
                    ...(p.entries.length ? [] : p.currencies || []),
                  ]),
                ].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <small>Currency is fixed once an entry has been recorded.</small>
          </>
        ) : kind === "Member" ? (
          <>
            <label>
              Linked account
              <select
                aria-label="Linked account"
                value={account}
                disabled={!!row?.account}
                name="account"
                onChange={(e) => {
                  const user = e.target.value;
                  setAccount(user);
                  const emp = p.employees?.find((x) => x.user_id === user);
                  if (user) {
                    setName(
                      emp?.employee_name ||
                        p.accounts?.find((u) => u.name === user)?.full_name ||
                        user
                    );
                    setPosition(emp?.designation || "");
                  }
                }}
              >
                <option value="">No login linked</option>
                {p.accounts
                  ?.filter(
                    (u) =>
                      u.name === row?.account ||
                      !p.members.some((m) => m.account === u.name)
                  )
                  .map((u) => (
                    <option key={u.name} value={u.name}>
                      {u.full_name} · {u.name}
                    </option>
                  ))}
              </select>
            </label>
            <small>
              Linking gives this account access to the member’s history. A
              linked account cannot be reassigned here.
            </small>
            <label>
              Full name
              <input
                value={fullName}
                name="full_name"
                required
                maxLength={140}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label>
              Position (optional)
              <input
                value={position}
                name="position"
                maxLength={140}
                onChange={(e) => setPosition(e.target.value)}
              />
            </label>
            <label>
              Committee
              <select
                name="committee"
                defaultValue={String(row?.committee || "")}
              >
                <option value="">Unassigned</option>
                {p.committees.map((c) => (
                  <option key={c.name} value={c.name}>
                    {caption(c)}
                  </option>
                ))}
              </select>
            </label>
            {check("active", "Active member", true)}
          </>
        ) : review ? (
          <>
            <div className="note">
              <strong>{caption(row)}</strong>
              <p>
                {row.author} · {row.category}
              </p>
              <p>{row.description}</p>
            </div>
            <label>
              Status
              <select name="state" defaultValue={String(row.state)}>
                <option>Open</option>
                <option>In review</option>
                <option>Resolved</option>
              </select>
            </label>
            {text("Response to sender", "response")}
          </>
        ) : (
          <>
            {kind === "Request" && (
              <label>
                Type
                <select name="category">
                  <option>Suggestion</option>
                  <option>Request</option>
                </select>
              </label>
            )}
            {field("title", kind === "Committee" ? "Committee name" : "Title")}
            {kind === "Event" && (
              <>
                <div className="pair">
                  {field("event_date", "Date", "date", edit.date || p.today)}
                  {field("start_time", "Time", "time", "10:00")}
                </div>
                <small>Times use {p.timezone}.</small>
                {field("venue", "Location or meeting link")}
              </>
            )}
            {kind === "Committee" && (
              <label>
                Committee lead
                <select name="lead" defaultValue={String(row?.lead || "")}>
                  <option value="">Unassigned</option>
                  {options}
                </select>
              </label>
            )}
            {kind === "Entry" && (
              <>
                <label>
                  Type
                  <select
                    name="entry_type"
                    onChange={(e) =>
                      setIncome(e.target.value === "Contribution")
                    }
                  >
                    <option>Contribution</option>
                    <option>Expense</option>
                  </select>
                </label>
                {income && (
                  <label>
                    Member
                    <select aria-label="Member" name="member" required>
                      <option value="">Choose an active member</option>
                      {options}
                    </select>
                  </label>
                )}
                <div className="pair">
                  {field("amount", "Amount (" + p.currency + ")", "number")}
                  {field("entry_date", "Date", "date", p.today)}
                </div>
              </>
            )}
            {text(
              kind === "Notice" ? "Message" : "Description",
              "description",
              kind === "Request" || kind === "Notice"
            )}
            {kind === "Notice" && check("pinned", "Pin to top")}
            {row &&
              kind === "Notice" &&
              check("archived", "Archive announcement")}
            {row && kind === "Event" && check("cancelled", "Cancel event")}
          </>
        )}
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <footer>
          <button type="button" className="secondary" onClick={close}>
            Cancel
          </button>
          <button className="mainBtn" disabled={busy}>
            {busy
              ? "Saving…"
              : kind === "Notice" && !row
              ? "Publish"
              : review
              ? "Send update"
              : "Save"}
          </button>
        </footer>
      </form>
    </Dialog>
  );
}
