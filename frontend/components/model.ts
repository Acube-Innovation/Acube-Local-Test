import {
  LayoutDashboard,
  Users,
  Network,
  CalendarDays,
  Megaphone,
  Wallet,
  MessageSquareText,
  ChartNoAxesCombined,
  Settings,
  CircleUserRound,
} from "lucide-react";

export const pages = {
  Overview: LayoutDashboard,
  Members: Users,
  Committees: Network,
  Events: CalendarDays,
  Announcements: Megaphone,
  Requests: MessageSquareText,
  Finance: Wallet,
  Reports: ChartNoAxesCombined,
  Settings,
  Profile: CircleUserRound,
};
export type Page = keyof typeof pages;
export const keys = {
  Member: "members",
  Committee: "committees",
  Event: "events",
  Notice: "notices",
  Request: "requests",
  Entry: "entries",
} as const;
export type Kind = keyof typeof keys;
export const sections: Partial<Record<Page, Kind>> = {
  Members: "Member",
  Committees: "Committee",
  Events: "Event",
  Announcements: "Notice",
  Requests: "Request",
  Finance: "Entry",
};
export const labels = {
  Member: "member",
  Committee: "committee",
  Event: "event",
  Notice: "announcement",
  Request: "request",
  Entry: "entry",
};
export type Row = {
  name: string;
  modified: string;
  creation: string;
  [field: string]: string | number | null;
};
export type Profile = {
  signed_in: boolean;
  admin: boolean;
  allowed: boolean;
  full_name: string;
  csrf: string;
  today: string;
  clock: string;
  timezone: string;
  currency: string;
  association_name: string;
  member: string | null;
  employee?: {
    employee_name: string;
    company: string;
    department: string;
    designation: string;
  } | null;
  members: Row[];
  committees: Row[];
  events: Row[];
  notices: Row[];
  entries: Row[];
  requests: Row[];
  accounts?: { name: string; full_name: string }[];
  currencies?: string[];
  employees?: {
    employee_name: string;
    user_id: string;
    designation: string;
    department: string;
  }[];
};
export type Edit = { kind: Kind | "Settings"; row?: Row; date?: string };
export const caption = (r: Row) => String(r.full_name || r.title || "");
export const findName = (list: Row[], id: unknown) =>
  list.find((r) => r.name === id);
export const dateText = (
  d: unknown,
  opts: Intl.DateTimeFormatOptions = {
    day: "numeric",
    month: "short",
    year: "numeric",
  }
) =>
  new Date(String(d).slice(0, 10) + "T12:00:00").toLocaleDateString(
    "en-GB",
    opts
  );
export const isOpen = (r: Row, p: Profile) =>
  !r.cancelled &&
  String(r.event_date) + " " + r.start_time >= p.today + " " + p.clock;
export function money(p: Profile, n: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: p.currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(n);
}
export function total(rows: Row[], type: string) {
  return (
    rows.reduce(
      (sum, r) =>
        !r.voided && r.entry_type === type
          ? sum + Math.round(Number(r.amount) * 100)
          : sum,
      0
    ) / 100
  );
}

export async function api(
  method: string,
  profile?: Profile,
  params?: unknown
): Promise<Profile> {
  const res = await fetch("/api/method/my_custom_app.api." + method, {
    cache: "no-store",
    method: params ? "POST" : "GET",
    headers: params
      ? {
          "Content-Type": "application/json",
          "X-Frappe-CSRF-Token": profile!.csrf,
        }
      : {},
    body: params ? JSON.stringify(params) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (
    !res.ok ||
    json.exc ||
    (!params && typeof json.message?.signed_in !== "boolean")
  ) {
    let message =
      res.status === 403
        ? "Access denied or session expired. Reload and sign in again."
        : "Could not connect. Please try again.";
    try {
      const first = JSON.parse(json._server_messages)[0];
      message = JSON.parse(first).message.replace(/<[^>]+>/g, "");
    } catch {}
    throw new Error(message);
  }
  return json.message;
}

export function download(rows: Row[], list: Row[], name: string) {
  if (!rows.length) return;
  const quote = (value: unknown) => {
    let cell = String(value ?? "");
    if (/^[\s]*[=+@-]/.test(cell)) cell = "'" + cell;
    return '"' + cell.replaceAll('"', '""') + '"';
  };
  const lines = [
    ["Date", "Description", "Type", "Member", "Amount", "Status"],
    ...rows.map((r) => [
      r.entry_date,
      r.title,
      r.entry_type,
      findName(list, r.member)?.full_name,
      r.amount,
      r.voided ? "Void" : "Recorded",
    ]),
  ];
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(
      ["\uFEFF" + lines.map((l) => l.map(quote).join(",")).join("\r\n")],
      { type: "text/csv" }
    )
  );
  a.download = name + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
