# PARMS — GitHub Copilot Development Instructions

## 1. Project Overview

Project Name: PARMS

Full Name: Postgraduate Academic Review Management System

Technology Stack:
- React
- Vite
- JavaScript (JSX)
- React Router
- Context API
- HTML5
- CSS3
- localStorage
- Vitest
- React Testing Library

PARMS is a university academic review management application designed to help university administration manage postgraduate students, supervisors, academic programs, academic reviews, committee members, feedback, review schedules, and academic progress.

The application will initially operate as a fully functional frontend demonstration using localStorage for persistent data storage.

There is currently no backend, database server, or real authentication system.

IMPORTANT: Never describe the current application as a production-grade university management system. All authentication and authorization are demonstration-level frontend implementations.

---

## 2. Primary Development Objective

Develop a professional, functional, maintainable, and responsive React application.

The application must:
- Have a consistent user interface.
- Follow a clean and organized architecture.
- Use reusable React components.
- Maintain centralized and consistent application state.
- Persist data using localStorage.
- Implement role-based navigation and permissions.
- Support CRUD operations.
- Provide proper form validation.
- Include functional search, filtering, sorting, and pagination where appropriate.
- Display realistic university-related sample data.
- Support meaningful testing.

Do not develop isolated pages that are disconnected from the rest of the application.

Every module must integrate with the existing application architecture.

---

## 3. Project Architecture

Follow the existing feature-based architecture.

### Main directories

- `src/app/`: Application initialization, routing, and providers.
- `src/components/common/`: Reusable UI components.
- `src/components/layout/`: Application layout, sidebar, header, and navigation.
- `src/features/`: Individual application modules.
- `src/context/`: Shared application state.
- `src/hooks/`: Reusable custom React hooks.
- `src/services/`: Data access and application services.
- `src/data/`: Initial sample data.
- `src/utils/`: Formatting, date handling, and helper functions.
- `src/styles/`: Global styles, design tokens, and CSS variables.
- `tests/`: Unit and integration tests.
- `docs/SQA/`: Software quality assurance documentation.

Each feature should maintain its own internal structure.

Example:

`src/features/students/`

- `pages/`: Main student screens.
- `components/`: Student-specific components.
- `services/`: Student-related data operations.
- `validation/`: Student form validation.

Follow the same pattern for other modules.

Do not place all application code inside App.jsx.

Do not create unnecessary folders or duplicate existing components.

---

## 4. Application Modules

The application contains the following modules:

1. Dashboard
2. Student Management
3. Programs
4. Supervisors
5. Review Scheduling
6. Review Management
7. Feedback
8. Reports & Analytics
9. Notifications
10. User Management
11. Settings

Each module must be implemented within its corresponding feature directory.

Do not merge unrelated modules into a single component.

---

## 5. User Roles and Permissions

PARMS has three user roles.

### Administrator

Full system access.

Permissions:
- Manage users and permissions.
- Manage students.
- Manage supervisors.
- Manage programs.
- Manage all academic reviews.
- Access reports and analytics.
- Access application settings.

### Academic Coordinator

Academic operations access.

Permissions:
- Register, update, and delete students.
- Manage student records.
- Assign supervisors.
- Manage programs where permitted.
- Schedule academic reviews.
- Assign committee members.
- Record review outcomes.
- Generate reports.

### Committee Member

Review and evaluation access.

Permissions:
- View assigned reviews.
- View relevant student information.
- Submit review feedback.
- Record recommendations.
- View relevant review history.

### Permission Rules

- Implement centralized permission definitions.
- Use reusable permission-checking functions.
- Implement protected routes.
- Hide unauthorized navigation items.
- Prevent unauthorized actions at the component and service levels.
- Do not rely only on hiding buttons or sidebar items.
- Keep permission definitions in one centralized location.

Remember: frontend permissions are for demonstration only and are not secure against browser manipulation.

---

## 6. React Development Standards

Follow these rules throughout development.

### Components

- Use functional React components.
- Use React hooks appropriately.
- Keep components focused on one responsibility.
- Break large components into smaller reusable components.
- Use meaningful component names.
- Avoid unnecessary nested components.
- Avoid putting the entire page implementation inside one JSX file.

### JSX

- Use valid JSX syntax.
- Use className instead of class.
- Use proper React keys when rendering lists.
- Avoid unnecessary inline styles.
- Keep JSX readable and properly formatted.

### State Management

- Use Context API for shared application state.
- Use local component state for temporary UI state.
- Avoid unnecessary prop drilling.
- Avoid duplicating the same data in multiple state locations.
- Ensure state updates immediately reflect throughout relevant screens.

### Hooks

- Create reusable custom hooks when appropriate.
- Never call hooks conditionally.
- Avoid unnecessary useEffect hooks.
- Clean up subscriptions and event listeners where required.

### Code Quality

- Avoid duplicate code.
- Avoid unnecessary dependencies.
- Do not use hardcoded data inside presentation components.
- Use descriptive variable and function names.
- Remove unused imports and variables.
- Avoid excessively complicated logic.
- Do not introduce unnecessary abstractions.

---

## 7. Google Stitch HTML-to-React Conversion Rules

Google Stitch will be used to generate the initial UI designs.

HTML, CSS, and relevant assets from Stitch may be provided as references.

When converting a Stitch screen into React:

1. Carefully inspect the provided HTML and CSS.
2. Understand the complete screen structure.
3. Identify reusable UI elements.
4. Convert HTML into valid React JSX.
5. Separate page-specific components from reusable components.
6. Move styling into appropriate CSS files.
7. Use existing global styles and design tokens.
8. Preserve the original design as closely as possible.
9. Make the screen responsive.
10. Implement functional interactions.
11. Integrate the screen with the existing application architecture.

### Important conversion rules

- Never paste an entire HTML document inside a React component.
- Do not include html, head, or body tags inside JSX.
- Convert HTML attributes into their React equivalents.
- Replace static navigation links with React Router navigation where appropriate.
- Replace hardcoded repeated elements with data-driven rendering.
- Convert repeated interface patterns into reusable components.
- Do not duplicate existing buttons, modals, inputs, or table components.
- Preserve the intended spacing, typography, colors, and layout.
- Use the supplied images, icons, and assets whenever available.
- Do not replace the design with an entirely different UI.
- Do not remove existing application functionality while implementing a new design.

### Styling rules

- Prefer CSS variables for shared design values.
- Keep styles scoped to their respective features or components.
- Use the global stylesheet for shared styling.
- Avoid unnecessary !important declarations.
- Avoid conflicting global CSS selectors.
- Ensure responsive layouts for desktop, tablet, and mobile.

---

## 8. Design System

Maintain a consistent visual language throughout PARMS.

Before introducing new colors, spacing, typography, or component styles, inspect the existing design system.

Use shared CSS variables for:

- Primary colors.
- Secondary colors.
- Background colors.
- Text colors.
- Border colors.
- Border radius.
- Shadows.
- Typography.
- Spacing.
- Transitions.

Do not independently redesign each module.

All modules must look like parts of the same application.

If a new Stitch screen uses slightly different styling, adapt it to the established PARMS design system without unnecessarily changing the original layout.

---

## 9. Data Management and localStorage

localStorage is the initial persistence mechanism.

All data-related operations must be organized through the service layer.

### Storage rules

- Never access localStorage directly throughout random components.
- Use the centralized storage service.
- Use centralized storage keys.
- Handle missing data safely.
- Handle invalid or corrupted JSON safely.
- Preserve existing data when updating records.
- Use unique IDs for records.
- Prevent accidental overwriting of unrelated records.
- Update relevant application state after every successful operation.

### CRUD operations

Every applicable module must support:

- Create.
- Read.
- Update.
- Delete.

Deleting important records should require confirmation.

When a record is deleted, related records must be handled appropriately.

For example:
- Deleting a student should not silently leave invalid supervisor or review references.
- Removing a supervisor should require checking assigned students.
- Deleting a user should not silently remove historical review records.

Use appropriate safeguards and confirmation messages.

### Initial Sample Data

Provide realistic university demonstration data.

Examples:
- PhD students.
- MS/MPhil students.
- Academic supervisors.
- Departments.
- Academic programs.
- Committee members.
- Scheduled reviews.
- Completed reviews.
- Pending reviews.
- Review feedback.

Do not generate random sample data every time the application loads.

Seed data should be initialized once and must not overwrite existing user changes.

---

## 10. Authentication and Application State

Implement demonstration-level authentication.

Requirements:

- Login using predefined or registered demonstration accounts.
- Maintain login state across page refreshes.
- Provide logout functionality.
- Maintain the currently logged-in user's information.
- Load the correct navigation based on the user's role.
- Protect restricted pages.
- Redirect unauthenticated users to login.
- Redirect unauthorized users to an appropriate accessible page.

Do not store real passwords or sensitive credentials.

A frontend-only login system must never be represented as secure authentication.

---

## 11. Form Validation

Every form must have appropriate validation.

Examples:

Student registration:
- Student name is required.
- Registration number must be unique.
- Valid email address.
- Degree program must be selected.
- Enrollment date must be valid.
- Supervisor assignment must reference an existing supervisor when required.

Review scheduling:
- Student must exist.
- Review date must be valid.
- Assigned committee members must exist.
- Required fields must be completed.
- Prevent invalid review assignments.

Other modules must have their own relevant validation rules.

### Validation behavior

- Display understandable error messages.
- Highlight invalid fields.
- Prevent invalid submissions.
- Preserve valid entered information when errors occur.
- Display success messages after successful operations.

Do not use browser alert boxes as the primary form validation experience.

---

## 12. Academic Review Workflow

The following workflow must remain consistent across modules.

1. Coordinator registers a student.
2. Coordinator assigns a supervisor.
3. Coordinator schedules an academic review.
4. Coordinator assigns committee members.
5. Committee members access their assigned reviews.
6. Committee members submit feedback and recommendations.
7. Review outcome is recorded.
8. Review status is updated.
9. Dashboard and reports reflect the updated information.

Keep relationships between students, supervisors, reviews, committee members, and feedback consistent.

Use unique IDs to connect related records.

Avoid duplicating entire student or supervisor records inside review records. Store their IDs and retrieve the related information when needed.

---

## 13. Dashboard and Reports

Dashboard statistics must be calculated from actual stored application data.

Do not hardcode statistics that should change when records are added, updated, or deleted.

Examples:

- Total postgraduate students.
- Total PhD students.
- Total MS/MPhil students.
- Total supervisors.
- Scheduled reviews.
- Completed reviews.
- Pending reviews.
- Overdue reviews.

Reports must use the same underlying data as the dashboard.

Ensure that filtering by program, date, review status, and other relevant criteria works correctly.

Export functionality should generate actual downloadable files rather than displaying decorative buttons.

---

## 14. Notifications

Implement functional demonstration notifications.

Examples:

- Upcoming academic review.
- Overdue review.
- Newly assigned review.
- New committee feedback.
- Review outcome recorded.

Notifications should be generated based on actual application events and relevant dates.

Avoid generating duplicate notifications unnecessarily.

---

## 15. User Interface Requirements

Every visible interactive element must have a working purpose.

This includes:

- Buttons.
- Dropdown menus.
- Navigation links.
- Search fields.
- Filters.
- Tables.
- Pagination controls.
- Modal dialogs.
- Form submissions.
- Action menus.
- Notification controls.

Never leave decorative or non-functional buttons.

### Page States

Every relevant page must handle:

- Normal populated state.
- Loading state when asynchronous work is involved.
- Empty state.
- Error state.

Use understandable confirmation and success feedback.

Do not introduce artificial loading delays into simple localStorage operations.

---

## 16. Responsive Design and Accessibility

The application must support:

- Desktop screens.
- Tablets.
- Mobile devices.

Use semantic HTML elements.

Ensure:
- Buttons have understandable labels.
- Inputs have associated labels.
- Forms support keyboard navigation.
- Modals manage focus appropriately.
- Text has sufficient contrast.
- Tables remain usable on smaller screens.
- Interactive elements have visible focus states.

Do not sacrifice usability to preserve desktop styling on mobile.

---

## 17. Testing and Quality Assurance

Testing is an important part of PARMS.

Use:
- Vitest for unit testing.
- React Testing Library for component testing.

Test important operations, including:

- Authentication.
- Role permissions.
- Student CRUD operations.
- Supervisor assignment.
- Review scheduling.
- Feedback submission.
- Review outcome updates.
- localStorage persistence.
- Form validation.
- Search and filtering.
- Dashboard statistics.
- Protected routes.

Never claim that a test has passed unless it has actually been executed.

Do not invent testing results, defect counts, or coverage percentages.

Keep testing code organized inside the tests directory.

SQA documentation should be maintained separately inside docs/SQA.

---

## 18. Important Development Rules

These rules must be followed throughout the project.

1. Never rewrite the entire project when implementing one feature.
2. Never delete existing functionality without explicit approval.
3. Always inspect existing files before modifying them.
4. Reuse existing components wherever appropriate.
5. Maintain the existing folder architecture.
6. Avoid unnecessary dependencies.
7. Do not introduce a backend unless explicitly requested.
8. Do not replace localStorage with another storage solution without approval.
9. Do not hardcode dynamic dashboard statistics.
10. Do not use fake interactions.
11. Do not create duplicate data sources.
12. Do not change the established design system unnecessarily.
13. Do not modify unrelated files.
14. Ensure imports and file paths are correct.
15. Keep code beginner-friendly and maintainable.
16. Do not leave incomplete implementations disguised as finished features.

---

## 19. GitHub Copilot Working Procedure

Whenever a new feature or screen is requested:

### Step 1 — Inspect

Inspect the existing project structure and related components before writing code.

### Step 2 — Understand

Understand the requested feature, its UI, data requirements, user permissions, and relationships with other modules.

### Step 3 — Plan

Identify:
- Files that need to be created.
- Existing files that need modification.
- Components that can be reused.
- Services that are required.
- State changes that are required.
- Tests that should be written.

### Step 4 — Implement

Implement the requested functionality using the existing architecture.

### Step 5 — Integrate

Connect the feature with routing, shared state, data services, permissions, and other relevant modules.

### Step 6 — Verify

Check for:
- Syntax errors.
- Incorrect imports.
- Missing components.
- Broken navigation.
- Console errors.
- Incorrect data updates.
- Responsive design problems.
- Permission issues.

Run relevant tests and report their actual results.

### Step 7 — Report

After implementation, provide a concise summary containing:

- Files created.
- Files modified.
- Features implemented.
- Any dependencies added.
- Tests executed and their actual results.
- Any remaining issues.

Do not silently skip important requirements.

---

## 20. Final Instruction

Treat PARMS as one integrated university management application, not a collection of independent UI demonstrations.

Prioritize:
1. Correct functionality.
2. Clean architecture.
3. Data consistency.
4. Reusable components.
5. Consistent UI.
6. Maintainability.
7. Testing and quality assurance.

When a requirement is unclear, ask for clarification rather than making major architectural assumptions.

Follow these instructions throughout the entire development process.