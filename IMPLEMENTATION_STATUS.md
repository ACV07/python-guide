# Implementation status

## Implementation plan

1. Establish a responsive shell and guest progress storage.
2. Record the full curriculum hierarchy and distinguish core and specialization content.
3. Render authored lessons from a reusable content model.
4. Run Python in a disposable browser worker and grade exercises from observed results.
5. Connect practice, visualizations, projects, exams, dashboard and revision.
6. Audit curriculum depth, execute examples and test core journeys.
7. Add authenticated cloud storage and separate, resource-limited execution before production.

## Cloud data model

The planned PostgreSQL schema separates course content from learner records.

- Courses → levels → modules → chapters → lessons. Each public identifier and ordering key is unique within its parent.
- Lessons → code examples and questions. Questions → test cases. A restricted role owns hidden tests.
- Profiles reference provider user IDs. Submissions and assessment results refer to both the user and an immutable content revision.
- Progress, bookmarks and notes use a unique user/lesson pair. Project submissions reference a project and user.
- Achievements and revision history reference users and the relevant content. Study sessions record start/end timestamps.
- Index foreign keys and user/timestamp pairs. Apply row-level isolation to every learner table. Grade submissions on a separately privileged service and keep hidden tests out of public reads.

This schema is a design. Guest mode is implemented with browser storage.


## Delivered in the local build

- Responsive dark/light shell, navigation, search, guest profile and settings.
- A full roadmap inventory of the 478 requested topics. There are 60 authored lessons, each with an editor and a five-prompt assessment.
- CodeMirror controls and a Pyodide worker with cancellation, startup/run timeouts and capped capture.
- Five practice challenges spanning Beginner to Expert, three guided projects, five execution traces, and randomized reviews.
- Browser-local progress, bookmarks, lesson notes, goals, study time, achievements, streaks and revision scheduling.

## Verified

- JavaScript syntax checks passed for the application and worker.
- Registry uniqueness and required lesson-field checks passed.
- 85 lesson examples and reference-solution cases passed under CPython 3.12.14.
- 23 routes passed a Node render smoke check with a minimal DOM stub.
- Local loopback HTTP checks returned 200 for the home page, application script and worker, and 404 for an unknown URL.
- The desktop browser preview timed out connecting to loopback. Browser editor behavior, real-worker execution and mobile rendering remain unverified.

## Pending before a complete release

- 418 requested topics still need authored lessons. The strict coverage gate is expected to fail.
- The published lessons need editorial review against the full 21-part lesson template. Assessment variants, multi-case topic coding questions, and the full set of visualizations remain incomplete.
- The remaining guided projects, chapter/module exams, coding examinations, certifications and detailed revision analytics are pending.
- Authentication, PostgreSQL provisioning, cloud sync, server-side grading, hidden cases, and production execution isolation remain pending. Browser execution relies on per-worker timeout and output limits. A hard memory ceiling is pending.
- Hosted deployment and end-to-end browser verification remain pending.
