# Association

A shared employee association workspace for Frappe v16, ERPNext and HRMS.
Open [the portal](http://acube.localhost:8000/association) and sign in with Frappe.

## Access and first use

- Administrator and System Managers have full access without an employee record.
- Active Employees with a linked User ID can view the directory, RSVP and send
  private requests. Active Association Members linked to an enabled User also
  have access. Inactive membership overrides employee access for non-admins.
- Settings controls the association name and currency. Add members manually or
  link accounts to prefill HR details. An Employee is not automatically enrolled
  in the directory. Links cannot be reassigned through the portal.
- Create committees and assign members from their member forms. Publish
  announcements and schedule events. Select an event to RSVP.
- Members see only their own contributions and requests. Finance is a manual
  register. To correct an entry, void it and record a replacement. Reports exclude
  voids from totals. Currency is locked after the first entry. The register does
  not post accounting transactions or collect payments.
- The directory and community content are shared across companies on this site.

## Local setup

Use a Frappe v16 bench with Python 3.14, Node.js 24, npm and Yarn. From the bench
directory, with this repository in `apps/my_custom_app`, run the following steps for a
new site. Replace `acube.localhost` with your site name. Skip apps already installed.

```sh
bench get-app --branch version-16 https://github.com/frappe/erpnext.git
bench get-app --branch version-16 https://github.com/frappe/hrms.git
bench --site acube.localhost install-app erpnext
bench --site acube.localhost install-app hrms
bench --site acube.localhost install-app my_custom_app
bench --site acube.localhost migrate
cd apps/my_custom_app/frontend
npm ci
npm run build
```

Run `bench start` from the bench directory for development. Complete the setup
wizard in Desk and link an active Employee to a user. Open
[the portal](http://acube.localhost:8000/association) in that user's browser.

## Frontend

Edit `frontend/pages/association.tsx` and `frontend/portal.css`.
Run `npm run build` from `frontend` after changes and when deploying. It publishes
the static export under `my_custom_app/public/portal`. The Frappe route in
`my_custom_app/www` serves the page. No separate production Node server is needed.

For hot reload, run `npm run dev` and open `http://acube.localhost:3000/association`.
Set `FRAPPE_URL` to use a different backend. Sign in on the same host at port 8000
so both ports use the same session cookie. Login redirects to the built portal.

Run `npm run check` for TypeScript. From the bench directory, run
`env/bin/python -m unittest my_custom_app.test_api` for the profile tests.

## License

MIT
