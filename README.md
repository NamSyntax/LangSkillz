<h1 align="center">
  <img src="docs/images/learnskillz-cover.png" alt="LearnSkillz v2 — Guided practice across six subjects" width="100%">
</h1>

<p align="center">
  <a href="https://github.com/NamSyntax/LearnSkillz/actions/workflows/web.yml"><img alt="Linux CI" src="https://github.com/NamSyntax/LearnSkillz/actions/workflows/web.yml/badge.svg?branch=master"></a>
  <a href="https://github.com/NamSyntax/LearnSkillz/tree/v2.0.0"><img alt="Version 2.0.0" src="https://img.shields.io/badge/version-2.0.0-6955E9"></a>
</p>

<p align="center">
  <a href="#quick-start"><b>Quick start</b></a> &nbsp; · &nbsp;
  <a href="#lesson-walkthrough">Walkthrough</a> &nbsp; · &nbsp;
  <a href="#lesson-authoring">Authoring</a> &nbsp; · &nbsp;
  <a href="#architecture">Architecture</a> &nbsp; · &nbsp;
  <a href="#testing">Testing</a> &nbsp; · &nbsp;
  <a href="#deployment">Deployment</a>
</p>

**A jacket costs &#36;150. The price falls by 20%. A learner says the new price is &#36;30. What would you ask next?**

LearnSkillz checks how the learner read *fell by* before asking them to work out the percentage left to pay. A week later, a new problem tests the same skill. [Try the lesson](#lesson-walkthrough) in the Vietnamese interface or [open its branching rules](docs/vi-du/bai-giam-gia.json).

I built **LangSkillz** for my undergraduate **Software Engineering** course. The original language learning app used ASP.NET Web Forms and SQL Server. I later rebuilt it as LearnSkillz, a SvelteKit and PostgreSQL app with guided practice across six subjects.

<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/images/phan-hoi.png">
    <img src="docs/images/hoc-thu.gif" width="880" alt="A learner selects the discount amount, answers a follow-up question about the wording, and receives feedback.">
  </picture>
  <br>
  <sub>Recorded in the Vietnamese interface &nbsp; · &nbsp; <a href="docs/images/hoc-thu.gif">Watch the demo</a> &nbsp; · &nbsp; <a href="docs/images/phan-hoi.png">View a still frame</a></sub>
</p>

## Quick start

Use a non-root account on **x86-64 Linux with glibc**. Install Git, Make, **Node.js 26** and **pnpm 11.25.0**. The bundled PostgreSQL 18 server runs on a private Unix socket.

```sh
git clone https://github.com/NamSyntax/LearnSkillz.git
cd LearnSkillz
make install && make dev
```

Open [localhost:5173](http://localhost:5173) or the address Vite prints. Start as a guest. The first run creates the database, applies migrations and loads the sample courses.

Press **Ctrl+C** to stop Vite, then run `make db-stop` to stop PostgreSQL. Your data stays in `web/.local/`.

<details>
<summary>Run without Make or bring your own PostgreSQL server</summary>

From `web/`, run `pnpm install --frozen-lockfile` and `pnpm dev`. Stop the bundled database with `pnpm db:stop`.

On ARM64 or a system without glibc, use an external PostgreSQL instance. Set `DATABASE_URL` in `web/.env` using the [environment template](web/.env.example). Choose a dedicated development database. Startup runs migrations and seeds sample content.

</details>

## Lesson walkthrough

The sample catalog contains **12 lessons and 60 questions** across English, mathematics, physics, computer science, geography, and literature. The dashboard prioritizes reviews that are due, followed by unfinished lessons.

![Desktop dashboard with a recommended lesson, a daily goal, and course cards](docs/images/learnskillz.png)

### A discount problem

Open **Đọc số liệu bằng tiếng Anh** (Reading figures in English), select **Giảm bao nhiêu, còn bao nhiêu?** (How much off, how much left?) and choose **$30**. That amount is the discount. The lesson asks what *fell by 20%* means. On a second run, choose **$120** and compare the paths.

| Step | Learner action | Application behavior |
| --- | --- | --- |
| Initial question | Choose the new price. | The correct answer ($120) leads directly to a new problem. An incorrect answer opens a question about the wording. |
| Follow-up | Interpret *fell by 20%*. | If the interpretation is correct, the next question asks what percentage of the original price remains. Otherwise, the lesson explains the wording and the calculation together. |
| Application | Calculate the price of an $80 bag after a 25% discount. | The server grades the answer and saves the result. The learner can revisit mistakes and explanations in the notebook. |
| Scheduled review | Solve a new pricing problem from day 7 onward. | The lesson uses a question reserved for review. Repeating the original exercise leaves the review date unchanged. |

<p align="center">
  <img src="docs/images/hom-nay.png" width="31%" alt="Mobile dashboard showing three of five questions completed">
  &nbsp;
  <img src="docs/images/thu-lai.png" width="31%" alt="An incorrect answer prompts a follow-up question">
  &nbsp;
  <img src="docs/images/tra-loi-dung.png" width="31%" alt="A correct answer earns a celebration and a worked explanation">
</p>

<details>
<summary><b>Course catalog, keyboard shortcuts, and account behavior</b></summary>

![Course catalog with subject filters and all six sample courses](docs/images/kham-pha.png)

- Press <kbd>Ctrl</kbd> + <kbd>K</kbd> or <kbd>⌘</kbd> + <kbd>K</kbd> to search by subject, course, or lesson. Search accepts Vietnamese text with or without diacritics.
- Use <kbd>1</kbd> through <kbd>8</kbd> to select options and <kbd>Enter</kbd> to submit or continue. The speaker button toggles sound effects. Animations respect the operating system's reduced-motion setting.
- Reloading a lesson restores the current question or feedback. The notebook temporarily hides solutions while an attempt is in progress.
- Register a new email account in the same browser to retain guest progress, goals, and review dates. Signing in to an existing account or using OpenID Connect (OIDC) switches to that account's data. Clearing cookies can end access to an unregistered guest session.

</details>

### How review results are measured

Each learner–lesson pair contributes one observation. Day 0 is the calendar date of the first answer in Vietnam time (`Asia/Ho_Chi_Minh`). The review window spans days 7–9, inclusive. At the start of day 10, the application includes the lesson in its [review statistics](web/src/lib/server/practice/retention.ts). Learners can still review late.

For example, suppose the review window has closed for 10 lessons. The learner returned to 6 on time and solved 4 of those on the first attempt without assistance.

| Metric | Calculation | Example |
| --- | --- | ---: |
| Return rate | On-time reviews ÷ all eligible lessons | 6/10 = 60% |
| Independent accuracy | Independent correct answers ÷ on-time reviews | 4/6 ≈ 67% |
| Overall independent success | Independent correct answers ÷ all eligible lessons | 4/10 = 40% |

A learner returns by submitting an answer or deliberately revealing the solution during the window. Simply opening the page does not count. Only a correct first answer without prior assistance counts as an independent success. Lessons without an unseen review question remain in the eligible total and are reported separately.

These figures describe participation and performance on a single follow-up question. They cannot establish whether the guided practice caused an improvement in learning.

## Lesson authoring

Signed-in authors can create a course, edit a lesson in the visual editor, or import [a JSON lesson with an answer key](docs/vi-du/bai-giam-gia.json). Each lesson contains an initial question, two follow-ups, an application problem, and a reserved review question. Authors can use single-choice, multiple-select, and integer responses.

![Author previewing the question branches and explanations for a physics lesson taught through English](docs/images/soan-bai.png)

The editor validates question references, prerequisite skills, answer keys, and branching rules. Authors can preview each path before publishing. Drafts remain private to their author. If two tabs edit the same draft, the application detects the conflict. Publishing a revision preserves the questions and grading rules for attempts already in progress.

## Architecture

![The lesson player submits an answer to SvelteKit. The server checks the step, records the result in PostgreSQL and returns feedback. A second request advances the lesson.](docs/images/practice.svg)

[Editable Excalidraw diagram](docs/images/practice.excalidraw) · [Request handler](web/src/routes/api/practice/+server.ts) · [Grading rules](web/src/lib/server/practice/engine.ts) · [Transaction](web/src/lib/server/practice/service.ts)

**One answer, one score.** The browser submits `runId`, `stepId` and `answer` to `POST /api/practice`. The service locks the enrollment, loads the published lesson revision and records the grade in one transaction. An identical retry returns the current state. A different answer for the same step gets `409 Conflict`.

**Feedback comes before the next question.** The learner can reload the page and still see their result. Only an explicit `next` request advances the lesson. Repeating that request with an old step ID cannot skip a question.

| Responsibility | Implementation |
| --- | --- |
| Pages and interaction | [SvelteKit routes](web/src/routes/) and [shared Svelte components](web/src/lib/ui/) render the dashboard, lesson player, and authoring tools. |
| Identity and access | [Request hooks](web/src/hooks.server.ts) resolve [Better Auth sessions](web/src/lib/server/auth.ts) for guests, email accounts, and optional OIDC sign-in. |
| Curriculum | The [content module](web/src/lib/server/content/) validates lesson data with Zod and manages drafts and published revisions. |
| Assessment | The [practice API](web/src/routes/api/practice/+server.ts) delegates grading and scheduling to the [practice module](web/src/lib/server/practice/). Each issued step accepts one recorded answer, so a retried request cannot add a second score. |
| Persistence | Drizzle ORM and node-postgres execute queries and transactions against PostgreSQL. [Versioned SQL migrations](web/drizzle/) define the schema. |

## Testing

From the repository root, install the browser and run the same checks used for local development.

```bash
make install
(cd web && pnpm exec playwright install chromium)
make verify
```

`make verify` checks formatting and types, runs Vitest with PostgreSQL, builds the Node.js application, and runs Playwright against the production build on port 4173. The [Linux CI workflow](.github/workflows/web.yml) also runs the browser tests in Firefox and WebKit.

Database tests create and remove isolated schemas. When using external PostgreSQL, export `PRACTICE_TEST_DATABASE_URL` with a dedicated test database whose user can create schemas.

## Deployment

[Docker Compose](compose.yaml) starts PostgreSQL, runs migrations and seeding in a setup container, and starts the [Node.js image](web/Dockerfile) under a non-root user. The `GET /api/health` endpoint checks database readiness without creating a guest session.

For production, configure the public `ORIGIN`, a persistent `BETTER_AUTH_SECRET`, and HTTPS at the reverse proxy. The current release supports one scheduled review per lesson and unlimited practice replays. Password recovery by email is not configured.

## Project resources

The deployment, design and research notes are in Vietnamese.

[Deployment and backups](docs/trien-khai.md) · [Design rationale](docs/kien-truc-v2.md) · [Product research](docs/huong-di-v2.md) · [Changelog](CHANGELOG.md) · [Contributing](CONTRIBUTING.md)

<details>
<summary><b>Original university project · ASP.NET Web Forms</b></summary>

The [original source](LangSkillz/) remains available for comparison. Version 2 uses a separate PostgreSQL database. It does not automatically import SQL Server records, Membership accounts, or past results.

To run the original application on Windows, install Visual Studio with the web development workload, .NET Framework 4.8.1, and DevExpress Web 22.2.5. Review the file paths in the [SQL Server schema script](Database_LangSkillz_Script.sql) before running it against a test instance. The script creates the schema without sample courses.

Open [LearnSkillz.sln](LearnSkillz.sln), restore NuGet packages, and check `LangSkillzConnectionString` in [Web.config](LangSkillz/Web.config). Verify the `Students` and `Instructors` roles in Membership before testing registration. Start the application with IIS Express.

</details>

**Author** [NamSyntax](https://github.com/NamSyntax) · [namsyntax@gmail.com](mailto:namsyntax@gmail.com) · **Student ID** `20H1120232`
