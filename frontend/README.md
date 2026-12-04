# ClubSync — SGT University Campus Clubs & Events Platform (MERN Frontend)

Built for SGT University, Gurugram with a minimal pastel editorial design system, light **Paper** & dark **Ink** themes, and interactive 3D scenes.

## Stack

- **React 19 + Vite** (MERN Frontend paired with `../backend`)
- **React Router DOM v7**
- **Tailwind CSS v4**
- **React Three Fiber + `@react-three/drei` + Three.js** (lazy-loaded 3D hero cluster, DPR capped at `1.5`, static fallback for mobile / reduced-motion / low-end devices)
- **Framer Motion + GSAP (ScrollTrigger) + Lenis** smooth scroll
- **Lucide React** icons

## Run Instructions

```bash
cd CLUB-SYNC/frontend
npm install
npm run dev
```

For production build check:

```bash
npm run build
npm run preview
```

## Vercel deployment

Set the Vercel project root directory to `frontend` and configure `VITE_API_ORIGIN` to the deployed backend origin before building. The included `vercel.json` rewrite serves the SPA entry point for client-side routes such as `/auth` and `/clubs`.

## Route Map

| Route | View | Description |
| :--- | :--- | :--- |
| `/` | Landing Page | Full-screen 3D R3F hero, chaos-to-order problem reveal, how it works bento, 3 role launch cards |
| `/auth` | Login & Interest Picker | `@sgtuniversity.ac.in` auth + floating 3D interest selector chips + demo role picker |
| `/home` | Student Hub | Dense scrolling feed with deadlines ticker, sticky section nav, AI Scout bar, personalized picks, weekly timeline, 3D trending clubs ring, directory preview, bulletins, and My Passes |
| `/clubs` | Club Directory | All 12 SGT University clubs with live search, category chips, and Recruiting Now filter |
| `/clubs/:slug` | Club Detail | Cover banner, core team, past highlights, Follow toggle, WhatsApp join link, Instagram link, club events & bulletins |
| `/events` | Events Calendar | All 20 SGT campus events with category + Free/Paid filters |
| `/events/:slug` | Event Detail | Poster, venue, deadline urgency, seat capacity meter, one-tap RSVP (with confetti), bookmark, `.ics` calendar export |
| `/notifications` | Notifications | Unread/all alerts inbox with one-click deep links |
| `/ai` | AI Campus Scout | Full-page AI assistant returning rich Join & RSVP cards |
| `/club-admin` | Club Admin Studio | Live club profile preview editor, event CRUD with poster preview, bulletins composer, animated charts, and CSV registrant export |
| `/super-admin` | Super Admin (DSW) | Pending club approval queue, content moderation list, category manager, and platform stats |

## Swapping Mock Data for Real Express/MongoDB APIs

All mock models (`User`, `Club`, `Event`, `Registration`, `Bookmark`, `Membership`, `Notification`, `Announcement`) live in `src/data/*.js` shaped after `../backend/models/*.model.js`. Every read/write goes through `src/lib/api.js`, making backend integration a single-file swap.
