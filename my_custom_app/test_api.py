from unittest import TestCase
from unittest.mock import patch

import frappe

from my_custom_app import api


class TestAccess(TestCase):
	def setUp(self):
		mock = patch.object(api, "frappe")
		self.db = mock.start()
		self.addCleanup(mock.stop)
		self.db._dict = frappe._dict
		self.db.session.user = "employee@example.com"
		self.db.get_roles.return_value = []
		self.db.db.get_value.return_value = None

	def test_guest_cannot_read_employee(self):
		self.db.session.user = "Guest"
		self.assertEqual(api.get_profile(), {"signed_in": False})
		self.db.db.get_value.assert_not_called()

	def test_employee_uses_current_user_only(self):
		self.db.db.get_value.side_effect = [frappe._dict(employee_name="Sample"), None]
		self.assertTrue(api._access().allowed)
		self.db.db.get_value.assert_any_call(
			"Employee",
			{"user_id": "employee@example.com", "status": "Active"},
			["employee_name", "company", "department", "designation"],
			as_dict=True,
		)

	def test_inactive_membership_blocks_employee(self):
		self.db.db.get_value.side_effect = [frappe._dict(employee_name="Sample"), frappe._dict(active=0)]
		self.assertFalse(api._access().allowed)

	def test_unlinked_user_cannot_read_workspace(self):
		self.assertFalse(api.get_profile()["allowed"])
		self.db.get_all.assert_not_called()

	def test_admin_does_not_need_employee(self):
		self.db.session.user = "Administrator"
		access = api._access()
		self.assertTrue(access.allowed and access.admin)

	def test_active_member_does_not_need_employee(self):
		self.db.db.get_value.side_effect = [None, frappe._dict(active=1)]
		access = api._access()
		self.assertTrue(access.allowed and not access.admin)


class TestWritePermissions(TestCase):
	def setUp(self):
		access = patch.object(api, "_access", return_value=frappe._dict(admin=False, allowed=True))
		access.start()
		self.addCleanup(access.stop)
		deny = patch.object(api.frappe, "throw", side_effect=frappe.PermissionError)
		deny.start()
		self.addCleanup(deny.stop)

	def test_member_cannot_write_finance_or_publish(self):
		for kind in ("Entry", "Member", "Notice", "Event", "Settings", "Committee"):
			with self.assertRaises(frappe.PermissionError):
				api.save_record(kind, {})

	def test_member_cannot_review_requests(self):
		with self.assertRaises(frappe.PermissionError):
			api.save_record("Request", {"state": "Resolved"}, record="another")

	def test_member_cannot_set_owner_or_response(self):
		for key in ("response", "owner", "state"):
			with self.assertRaises(frappe.PermissionError):
				api.save_record("Request", {key: "forged"})
