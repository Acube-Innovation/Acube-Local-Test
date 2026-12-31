"""Session-scoped portal operations. Desk permissions are read-only by default."""

import re
from decimal import Decimal, InvalidOperation

import frappe
from frappe import _
from frappe.sessions import get_csrf_token
from frappe.utils import getdate, now_datetime, nowdate

FIELDS = {
	"Member": "full_name account committee position active",
	"Committee": "title description lead",
	"Event": "title event_date start_time venue description cancelled",
	"Notice": "title description pinned archived",
	"Entry": "title entry_type amount entry_date member description voided",
	"Request": "title description category state response",
	"Settings": "association_name currency",
}


def _access():
	user = frappe.session.user
	admin = user == "Administrator" or "System Manager" in frappe.get_roles(user)
	employee = frappe.db.get_value(
		"Employee",
		{"user_id": user, "status": "Active"},
		["employee_name", "company", "department", "designation"],
		as_dict=True,
	)
	member = frappe.db.get_value(
		"Association Member", {"account": user}, ["name", "active", "full_name"], as_dict=True
	)
	allowed = admin or bool(member.active if member else employee)
	return frappe._dict(user=user, admin=admin, employee=employee, member=member, allowed=allowed)


def _rows(kind, filters=None, extra=()):
	return frappe.get_all(
		"Association " + kind,
		filters=filters or {},
		fields=["name", "creation", "modified", *FIELDS[kind].split(), *extra],
		order_by="creation desc",
	)


@frappe.whitelist(methods=["GET"])
def get_profile():
	if frappe.session.user == "Guest":
		return {"signed_in": False}
	a = _access()
	data = dict(
		signed_in=True,
		full_name=frappe.get_cached_value("User", a.user, "full_name"),
		employee=a.employee,
		admin=a.admin,
		allowed=a.allowed,
	)
	if not a.allowed:
		return data
	settings = frappe.get_single("Association Settings")
	member = a.member.name if a.member else None
	members = _rows("Member", {} if a.admin else {"active": 1})
	if not a.admin:
		for row in members:
			row.pop("account", None)
	events = _rows("Event")
	attendance = frappe.get_all("Association RSVP", fields=["account", "event"])
	counts, mine, names = {}, set(), {}
	for item in attendance:
		counts[item.event] = counts.get(item.event, 0) + 1
		if a.admin:
			names.setdefault(item.event, []).append(
				frappe.get_cached_value("User", item.account, "full_name") or item.account
			)
		if item.account == a.user:
			mine.add(item.event)
	for event in events:
		if a.admin:
			event.attendee_names = ", ".join(names.get(event.name, []))
		event.going = event.name in mine
		event.attendees = counts.get(event.name, 0)
		event.start_time = str(event.start_time).zfill(8)[:5]
	requests = _rows("Request", {} if a.admin else {"owner": a.user}, ["owner"])
	for row in requests:
		row.author = frappe.get_cached_value("User", row.pop("owner"), "full_name")
	entries = []
	if a.admin or member:
		entries = _rows(
			"Entry", {} if a.admin else {"member": member, "entry_type": "Contribution", "voided": 0}
		)
	data.update(
		csrf=get_csrf_token(),
		member=member,
		today=nowdate(),
		clock=now_datetime().strftime("%H:%M"),
		timezone=frappe.utils.get_system_timezone(),
		association_name=settings.association_name or "Association",
		currency=settings.currency or frappe.db.get_default("currency") or "INR",
		members=members,
		committees=_rows("Committee"),
		events=events,
		requests=requests,
		entries=entries,
		notices=_rows("Notice", {} if a.admin else {"archived": 0}),
	)
	if a.admin:
		data.update(
			accounts=frappe.get_all(
				"User",
				filters={"enabled": 1, "name": ["!=", "Guest"]},
				fields=["name", "full_name"],
				order_by="full_name",
			),
			currencies=frappe.get_all("Currency", filters={"enabled": 1}, pluck="name", order_by="name"),
			employees=frappe.get_all(
				"Employee",
				filters={"status": "Active"},
				fields=["employee_name", "user_id", "designation", "department"],
			),
		)
	return data


def _require(condition, message):
	if not condition:
		frappe.throw(message)


def _validate(kind, doc, existing):
	for field in FIELDS[kind].split():
		if doc.meta.get_field(field).reqd:
			_require(doc.get(field), _("Fill in all required fields."))
	if kind == "Member":
		doc.account = doc.account or None
		if doc.account:
			_require(
				doc.account != "Guest" and frappe.db.get_value("User", doc.account, "enabled"),
				_("Choose an enabled user."),
			)
			match = frappe.db.get_value("Association Member", {"account": doc.account})
			_require(not match or match == doc.name, _("This account is already linked to a member."))
		if existing and existing.account:
			_require(existing.account == doc.account, _("A linked account cannot be reassigned."))
	elif kind == "Event":
		_require(re.fullmatch(r"([01]\d|2[0-3]):[0-5]\d", doc.start_time), _("Enter a valid start time."))
		getdate(doc.event_date)
	elif kind == "Entry":
		if existing:
			_require(not existing.voided and doc.voided, _("Saved entries can only be voided."))
			return
		try:
			amount = Decimal(str(doc.amount))
		except InvalidOperation:
			frappe.throw(_("Enter a valid amount."))
		_require(
			amount.is_finite() and 0 < amount < 10**12 and amount.as_tuple().exponent >= -2,
			_("Use a positive amount with up to two decimal places."),
		)
		_require(getdate(doc.entry_date) <= getdate(), _("Future entries are not allowed."))
		if doc.entry_type == "Contribution":
			_require(
				doc.member and frappe.db.get_value("Association Member", doc.member, "active"),
				_("Select an active member."),
			)
		else:
			doc.member = None
		doc.voided = 0
	elif kind == "Settings":
		_require(doc.association_name and doc.currency, _("Enter the association name and currency."))
		if frappe.db.count("Association Entry"):
			current = existing.currency or frappe.db.get_default("currency") or "INR"
			_require(doc.currency == current, _("Currency cannot change after recording entries."))


@frappe.whitelist(methods=["POST"])
def save_record(kind: str, values: dict, record: str = "", modified: str = ""):
	a = _access()
	if not a.allowed or (not a.admin and (kind != "Request" or record)):
		frappe.throw(_("Access denied."), frappe.PermissionError)
	_require(kind in FIELDS, _("Unknown record type."))
	doctype = "Association " + kind
	allowed = FIELDS[kind].split()
	if kind == "Request":
		allowed = ["state", "response"] if record else ["category", "title", "description"]
	if kind == "Entry" and record:
		allowed = ["voided"]
	_require(set(values) <= set(allowed), _("Unexpected field."))
	if kind == "Settings":
		doc = frappe.get_single(doctype)
	elif record:
		doc = frappe.get_doc(doctype, record, for_update=True)
		_require(str(doc.modified) == modified, _("This record changed. Refresh and try again."))
	else:
		doc = frappe.new_doc(doctype)
	existing = frappe._dict(doc.as_dict()) if not doc.is_new() or kind == "Settings" else None
	if kind == "Request" and not record:
		doc.state = "Open"
	for key, value in values.items():
		_require(type(value) in (str, int), _("Invalid field value."))
		if doc.meta.get_field(key).fieldtype == "Check":
			_require(value in (0, 1), _("Invalid checkbox value."))
		else:
			_require(isinstance(value, str) and len(value) <= 5000, _("Invalid text value."))
			value = value.strip()
		doc.set(key, value)
	_validate(kind, doc, existing)
	doc.save(ignore_permissions=True)
	return doc.name


@frappe.whitelist(methods=["POST"])
def attend(event: str, going: int):
	a = _access()
	if not a.allowed:
		frappe.throw(_("Access denied."), frappe.PermissionError)
	doc = frappe.get_doc("Association Event", event, for_update=True)
	start = f"{doc.event_date} {str(doc.start_time).zfill(8)[:5]}"
	_require(
		not doc.cancelled and start >= now_datetime().strftime("%Y-%m-%d %H:%M"), _("This event is closed.")
	)
	_require(going in (0, 1), _("Invalid RSVP."))
	match = frappe.db.get_value("Association RSVP", {"account": a.user, "event": event})
	if going and not match:
		import hashlib

		key = hashlib.sha256(f"{event}:{a.user}".encode()).hexdigest()
		frappe.get_doc(doctype="Association RSVP", event=event, account=a.user, rsvp_key=key).insert(
			ignore_permissions=True
		)
	elif not going and match:
		frappe.delete_doc("Association RSVP", match, ignore_permissions=True)
