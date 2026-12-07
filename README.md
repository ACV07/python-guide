# Python Studio

Python Studio is a guest-mode Python learning website. It includes a structured roadmap, authored lessons, a browser editor and runtime, practice challenges and projects, assessments with feedback, and a dashboard with local progress.

## Start on Windows

1. Open a terminal in this folder with Node.js 22 or later available.
2. Run `npm.cmd start`.
3. Open `http://127.0.0.1:4173/`. Keep the terminal open while using the site. Press Ctrl+C to stop the server.

On macOS or Linux, use `npm start`. No package installation or API account is required. Set `PYTHON_STUDIO_PORT` before starting to change the port.

The app uses CDN-hosted CodeMirror, fonts, and the pinned Pyodide 0.28.3 runtime. Internet access to jsDelivr is required for Python execution. On a slow connection, the first run can take several seconds. Course content and learner state stay local. The operating-system installation exercises use your terminal instead of the browser runner.

## Learning flow

Start with **Home → Start learning**. Read a lesson, run its example, then try its five assessment prompts. Each submitted answer has feedback. A lesson is counted as complete after you earn full credit on each prompt. Dashboard and revision data are scoped to the current browser and origin.

Use **Practice arena** for test-driven exercises and **Projects** for step-by-step builds. Project and challenge solutions become available after the first evaluated attempt. The examination centre offers randomized multiple-choice reviews from published lessons.

## Architecture

- `dist/curriculum.js` contains the level and module hierarchy.
- `dist/lessons.js` stores authored content. The app derives assessment prompts from those lesson entries and uses dedicated rubrics on selected introductory questions.
- `dist/practice.js` contains challenges, guided projects and visible test cases.
- `dist/python-worker.js` loads Pyodide and runs each submitted program in a dedicated browser worker. It caps captured output, and the app terminates workers on cancellation, timeout, and navigation.
- `serve.mjs` serves a fixed list of static files with Content Security Policy. The Node server does not execute learner code.
- `audit.mjs` validates registry uniqueness and required fields and generates the coverage report.

## Verify

- `node --check dist/app.js`
- `node --check dist/python-worker.js`
- `npm run audit`
- `npm run audit -- --execute` with Python available. On Windows, set `$env:PYTHON_STUDIO_PYTHON = "C:\Path\To\python.exe"` if needed. This runs all authored examples and the challenge/project reference cases with local CPython.
- `npm run audit -- --require-complete` is the curriculum release gate. It exits with code 1 until every indexed topic has a lesson. Editorial review and full browser regression checks remain distinct release requirements.

## Deployment and limits

Serve `dist/` over HTTPS on a static host, with the document and worker CSP headers from `serve.mjs`. Keep the CDN origins and the worker script allowed. Use a dedicated, unprivileged origin for the browser runner. The provided Node server binds to loopback for local development.

This guest release has no accounts, cloud sync, server-side grading, protected tests, trusted certifications, or remote execution service. The browser runner has no separately enforced per-program memory ceiling. CSP restricts worker requests to the runtime CDN when using the provided headers. A production service needs a sandbox with enforced memory and network limits, authentication, and user-level database access controls before accepting untrusted submissions.

See [Implementation status](IMPLEMENTATION_STATUS.md) and [Curriculum coverage](CURRICULUM_COVERAGE.md) for the release boundary.

## Implementation references

- [Official Python 3.13 tutorial](https://docs.python.org/3.13/tutorial/index.html)
- [Pyodide 0.28.3 worker documentation](https://pyodide.org/en/0.28.3/usage/webworker.html)
