from pathlib import Path

import frappe

no_cache = 1
sitemap = 0


def get_context(context):
	page = Path(frappe.get_app_path("my_custom_app", "public", "portal", "association.html"))
	if not page.is_file():
		raise frappe.PageDoesNotExistError
	context.portal_html = page.read_text(encoding="utf-8")
