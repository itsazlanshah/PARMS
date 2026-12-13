# PARMS

PARMS (Postgraduate Academic Review Management System) is a frontend demonstration built with
React and Vite. Its Phase 1 foundation includes role-based demo sign-in, localStorage-backed seed
data, and protected navigation.

## Run locally

```sh
npm install
npm run dev
```

Run the checks with `npm run test:run`, `npm run lint`, and `npm run build`.

## Demonstration accounts

| Role | Email | Password |
| --- | --- | --- |
| Administrator | `admin@parms.demo` | `Admin123!` |
| Academic Coordinator | `coordinator@parms.demo` | `Coord123!` |
| Committee Member | `committee@parms.demo` | `Committee123!` |

These are public prototype accounts, not real university accounts. Authentication and permissions
are implemented only in the browser, and demo passwords are stored in localStorage. Do not use
real credentials or sensitive information.

Student Management supports role-gated listing, search and filters, validated CRUD, and
localStorage persistence for Administrators and Academic Coordinators. Supervisor Management
supports role-gated CRUD, search and filters, and associated-student viewing. Assigned supervisors
cannot be deleted until their students are reassigned. Student forms use the saved supervisors as
their assignment options.

Review Scheduling supports role-gated review CRUD, search and filters, student and committee
assignment, and localStorage persistence for Administrators and Academic Coordinators. Existing
seeded review identifiers and records remain compatible with the scheduling workflow.

Committee Members have a protected My Assigned Reviews page that exposes only schedules assigned
to their user ID, along with assignment-based dashboard counts and upcoming schedules. They can
submit and edit their own feedback for assigned reviews. Administrators and Academic Coordinators
can view submitted feedback in a read-only administrative view.

Administrators and Academic Coordinators can record, view, edit, and archive structured review
outcomes. Outcome decisions update the linked review's scheduling status, and committee feedback
completion and submissions are shown alongside each decision. Existing unstructured review outcome
values remain visible as legacy data and are not rewritten.

Administrators and Academic Coordinators can view filtered review summaries, student progress,
committee feedback completion, and recorded review outcomes on Reports & Analytics. The reports
are calculated from existing localStorage records and can be exported as CSV or printed. Committee
Members cannot access the reports page.

Administrators can create and edit user accounts, search and filter the user list, and deactivate or
reactivate accounts without deleting linked review or feedback history. Inactive users cannot sign
in. User Management is restricted to Administrators; the account data and passwords remain in
localStorage for demonstration purposes only.

Settings remains a role-gated placeholder; its workflow is not implemented yet.
