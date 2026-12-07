# STORLYTIC Cloud — Admin Panel

The administration console for STORLYTIC Cloud, built with Next.js 16 and Tailwind CSS 4. Only accounts with the `ADMIN` role can sign in. The backend issues these accounts a separate token audience.

- **Overview:** estimated MRR, customers, projects, active free grants, workspaces by plan and total capacity in use.
- **Customers:** search customers, then open one to:
  - **Give free capacity** to that customer only. Choose Full / Business / Pro / Growth / Custom, edit any quota, add a reason and an optional expiry date.
  - Revoke free capacity.
  - Change the paid plan, suspend or reactivate the account, or promote it to admin.
- **Free capacity:** every grant, and whether it is active, expired or revoked.
- **Plan requests:** approve a request after payment to activate the plan, or reject it.
- **Audit log:** every login and administrative change.

## Setup

```bash
cp .env.example .env.local   # set BACKEND_URL
npm install
npm run dev                  # http://localhost:3001
```

Create the first admin in the backend with `npm run db:seed` (it uses `ADMIN_EMAIL` and `ADMIN_PASSWORD`).

## Deploy on Vercel

Import this repository, set `BACKEND_URL`, then deploy. Keep the admin URL private.
