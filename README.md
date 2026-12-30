<div align="center">

# Ankan Saha — Portfolio

**Personal developer portfolio & live infrastructure showcase.**  
Built with Next.js 15, React 19, TypeScript, and an Apple-inspired Liquid Glass UI, featuring real-time GitHub and EdgeBalancer telemetry.

[![Next.js](https://img.shields.io/badge/Next.js-15.3.4-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-blue?style=for-the-badge&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Cloudflare Workers](https://img.shields.io/badge/Deployed_on-Cloudflare_Workers-f38020?style=for-the-badge&logo=cloudflare)](https://workers.cloudflare.com/)

**[Live Site → ankan.in](https://ankan.in)** · **[Resume → resume.ankan.in](https://resume.ankan.in)**

</div>

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [API Architecture](#api-architecture)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Deployment](#deployment)
- [Customization](#customization)
- [License](#license)
- [Author](#author)

---

## Overview

A fast, responsive personal portfolio for **Ankan Saha** (Backend Engineer & Open Source Maintainer), designed with an **Apple Liquid Glass** aesthetic—frosted translucent surfaces, ambient floating background orbs, scroll-linked progress tracking, and spring-eased reveal animations.

All portfolio sections—**About**, **Open Source Projects**, **Experience**, **Technical Skills**, and **Contact**—are rendered from a single structured data source (`portfolioData.ts`) and enriched on every page load with live GitHub and EdgeBalancer metrics.

---

## Features

- **Apple Liquid Glass UI** — Frosted glass navigation bar and cards (`backdrop-filter: blur(...) saturate(180%)`), ambient drifting background orbs, and spring-eased scroll animations (`useInView`).
- **Fully Responsive** — Adaptive layouts for desktop, tablet, and mobile, including a collapsible mobile navigation drawer and top scroll-progress bar.
- **Live Infrastructure Telemetry** — Displays real-time GitHub follower/star counts (`AnkanSaha` & `nexoral`) alongside live **EdgeBalancer** metrics (Users, Load Balancers, API Gateways, Active Balancers, AI Runs, Scripts Deployed).
- **SEO & Structured Data** — Built-in `Person`, `WebSite`, and `SoftwareSourceCode` JSON-LD schemas, Open Graph / Twitter metadata, `robots.ts`, and `sitemap.ts`.

---

## API Architecture

All live data is fetched in **one single non-cacheable API call** on every page open:

- **`GET /api/portfolio`** (`force-dynamic`, `no-store`) — Fetches `AnkanSaha` GitHub stats, `nexoral` GitHub stats, and EdgeBalancer public stats (`apiedge.nexoral.in`) in parallel via `Promise.allSettled`, returning fresh data on every request with `Cache-Control: no-store, no-cache, must-revalidate, proxy-revalidate`.
- **`GET /api/github`** & **`GET /api/edge-stats`** (`force-dynamic`, `no-store`) — Individual non-cacheable endpoints also available if needed.

---

## Tech Stack

- **Framework:** [Next.js 15](https://nextjs.org/) (App Router) + React 19 + TypeScript
- **State:** [Redux Toolkit](https://redux-toolkit.js.org/) (`store/slices/githubSlice.ts`)
- **Styling:** CSS Modules + CSS custom properties (`app/globals.css`, `app/portfolio/Portfolio.module.css`)
- **Icons:** `react-icons`
- **Deployment:** Cloudflare Workers via [OpenNext](https://opennext.js.org/) (`@opennextjs/cloudflare`)
- **Analytics:** Vercel Analytics

---

## Project Structure

```text
Portfolio/
├── frontend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── portfolio/route.ts    # Unified non-cacheable API (GitHub + Edge stats)
│   │   │   ├── github/route.ts       # GitHub stats endpoint (no-store)
│   │   │   └── edge-stats/route.ts   # EdgeBalancer stats endpoint (no-store)
│   │   ├── data/
│   │   │   └── portfolioData.ts      # All portfolio content (bio, projects, experience, skills)
│   │   ├── lib/
│   │   │   └── github.ts             # Server-side GitHub API helpers
│   │   ├── portfolio/
│   │   │   ├── Portfolio.tsx         # Main portfolio UI
│   │   │   ├── Portfolio.module.css  # Apple Liquid Glass styles & responsive rules
│   │   │   └── useInView.ts          # IntersectionObserver hook for scroll animations
│   │   ├── store/                    # Redux store & slices
│   │   ├── types/                    # TypeScript interfaces
│   │   ├── globals.css               # Global styles & design tokens
│   │   ├── layout.tsx                # Root layout, metadata & JSON-LD schemas
│   │   └── page.tsx                  # Home page entry
│   ├── package.json
│   ├── next.config.ts
│   ├── open-next.config.ts
│   └── wrangler.toml                 # Cloudflare Workers config
├── config/
│   └── ankan.conf                    # Nginx configuration
├── LICENSE
└── README.md
```

---

## Getting Started

### Prerequisites

- **Node.js** `18.x` or higher
- **npm**

### Quick Start

```bash
git clone https://github.com/AnkanSaha/Portfolio.git
cd Portfolio/frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Environment Variables

None are required to run locally. Optionally:

- `GITHUB_TOKEN` — A GitHub personal access token to increase the GitHub API rate limit beyond the unauthenticated 60 req/hr limit.

---

## Deployment

### Cloudflare Workers

```bash
npm run login:cf
npm run build:cf
npm run deploy:cf
```

### Node.js / Other Platforms

```bash
npm run build
npm run start
```

---

## Customization

All portfolio content (name, bio, experience, projects, skills, achievements, and social links) lives in `frontend/app/data/portfolioData.ts`. Edit that file to update content without touching UI components.

---

## License

MIT — see [LICENSE](LICENSE).

---

## Author

**Ankan Saha** — Backend Engineer

- **GitHub:** [@AnkanSaha](https://github.com/AnkanSaha)
- **LinkedIn:** [theankansaha](https://linkedin.com/in/theankansaha)
- **Email:** `connect@ankan.in`
