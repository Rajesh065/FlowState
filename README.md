# FlowState — Deep Work & Digital Wellbeing OS

Modern productivity platform for the present generation, now with **authentication** and **role-based dashboards**.

## Sign In / Sign Out

Open `login.html` first (or any protected page will redirect you there).

### Demo accounts
| Role  | Email                 | Password  |
|-------|-----------------------|-----------|
| User  | user@flowstate.app    | user123   |
| Admin | admin@flowstate.app   | admin123  |

You can also create a new account (Sign Up) and choose User or Admin role.

## Two Dashboards

### User Dashboard (`index.html`)
- Focus hours, tasks, habits, energy check-in
- Focus timer, journal, insights
- Personal productivity tools

### Admin Dashboard (`pages/admin.html`)
- Platform stats (users, active users, focus hours)
- User management table (activate / deactivate)
- Export user list (CSV)
- Quick switch to User View
- Only accessible when logged in as **admin**

## Features
- Client-side auth with localStorage session
- Role-based route protection
- Sign Out on every page (sidebar)
- Admin link appears only for admin users
- All previous productivity features still work

## How to run
1. Unzip
2. Open **login.html** in a browser
3. Use a demo account or sign up
4. You will be redirected to the correct dashboard

No build step required.
