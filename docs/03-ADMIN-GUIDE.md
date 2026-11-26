# Admin Guide

## Access
1. Start both servers (`bun run dev:all`)
2. Go to `http://localhost:3004/admin`
3. Enter password: `Welcome_Back`
4. Session persisted in `localStorage` (`admin_auth_token`)

The dashboard is a single page with URL-addressable tabs: `/admin?tab=overview`,
`?tab=projects`, `?tab=blogs`, `?tab=skills`, `?tab=journey`, `?tab=export`.
Bookmarking a tab or refreshing the page keeps you on it.

## Tabs

| Tab | What it does |
|---|---|
| **Overview** | Live counts, projects-by-category and skills-by-proficiency splits, content health checks and the latest content published. |
| **Projects** | Project table with search, category filter, sort, featured toggle, delete, **Import JSON** and the full project editor. |
| **Blog posts** | Post table with search, tag filter, sort, featured toggle, delete, **Import JSON** and the blog editor. |
| **Skills** | Skill CRUD, reordering, per-skill icons and JSON import. |
| **Journey** | Work experience, education and certifications CRUD, reordering and JSON import. |
| **Export & data** | Export everything, a whole collection, or specific records inside one (e.g. just two projects) — as one bundle or one file per collection — and restore a previous export. |

Nothing is hard-coded per tab: the sidebar, its badges, the export list and the
overview counters all derive from `src/components/admin/config/adminTabs.tsx`
and `src/components/admin/lib/exportDatasets.ts`.

## Features
- **Centralised data management**: one dashboard for all content; a single shared snapshot (`useAdminCollections`) feeds the sidebar counts, the overview and the export tab.
- **Search / filter / sort**: per-collection toolbars (title, description, tags, category, date, impact).
- **Featured flags**: toggle straight from the table or the row actions.
- **Export**: JSON (readable or compact), with or without export metadata, as a single bundle or one file per collection. Each collection is `All` by default; switch it to `Specific` to tick individual records (searchable). Generated in the browser, so it also works on the static deployment.
- **Import / restore**: merge a previous JSON export into projects, blogs, skills or journey (matched by `id`) — from the Export & data tab, from the Projects / Blog posts toolbars, or from the Skills / Journey managers.
- **Real-time**: changes are saved to `public/data/*.json` through the Bun API.

---

## Project Form Fields
| Field | Type | Required |
|---|---|---|
| Title | text | Yes |
| Description | textarea | Yes |
| Category | select (presets, existing categories, or "New category…") | Yes |
| Tags | text (comma-separated) | No |
| Cover Image | file upload or URL | Yes |
| Gallery Images | upload / URL array (order is preserved) | No |
| Videos | URL array (YouTube or direct) | No |
| Documentation | upload (PDF / deck) | No |
| Links (GitHub / Demo / Docs) | URL | No |
| Impact Score | number (1–20) | No |
| Project Type | select (case-study / client / personal / Academic / Hackathon) | No |
| Difficulty | number (1–5) | No |
| Featured | checkbox | No |
| Dates | createdAt, completedAt | No |

## Blog Form Fields
| Field | Type | Required |
|---|---|---|
| Title | text | Yes |
| Slug | text (URL-friendly) | Yes |
| Excerpt | textarea | Yes |
| Content | textarea (Markdown per line) | Yes |
| Tags | text (comma-separated) | No |
| Cover Image | file upload or URL | Yes |
| Document | file upload (PDF / DOCX / PPTX / XLSX / CSV / MD / TXT, max 32 MB) | No |
| Read Time | text | No |
| Featured | checkbox | No |

Blog images upload to `public/blog/{slug}.{ext}` via `POST /api/upload/blog`.
Blog documents upload to `public/blog/documents/{slug}.{ext}` via
`POST /api/upload/blog-document` and render as a download card under the article.

### Content / code blocks
Each non-empty line in **Content** becomes a paragraph. Fenced blocks keep their
exact layout (indentation and blank lines survive a save) and render as a
VS Code–style code window with syntax colours, line numbers and a copy button:

````
```python
import hashlib
print(hashlib.sha256(b"hi").hexdigest())
```
````

Supported fence hints: `js`, `ts`, `jsx`, `tsx`, `python`, `bash`, `sh`, `shell`,
`json`, `yaml`, `html`, `css`, `scss`, `sql`, `md`, `c`, `cpp`, `csharp`,
`java`, `kotlin`, `rust`, `go`, `php`, `ruby`, `swift`, `r`, `julia`, `matlab`,
`ini`, `toml`, `diff`, `dockerfile`, `powershell`, `makefile`, `graphql`.
An unknown or missing hint renders as plain text.

## Change Password
Edit the password check in `src/components/admin/components/AdminLogin.tsx`
and the `admin_auth_token` value it writes in the same file; the shell in
`src/components/admin/pages/AdminPage.tsx` validates that token.
