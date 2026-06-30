# Solar Industries — Customer Portal (Frontend Prototype)

A frontend-only prototype of the Solar Industries Customer Portal, built for **JK Cement Works** (Panna, Madhya Pradesh).

## Quick Start

1. Open `index.html` in any modern browser
2. Click **Sign In** to enter the dashboard
3. Navigate between **Dashboard**, **My Deliveries**, and **Sign Dockets** using the sidebar

## Features

### Login Page (`index.html`)
- Two-panel layout with branded Solar Industries panel
- Email + password login form
- SSO login option
- Password show/hide toggle

### Dashboard (`dashboard.html`)
Three screens accessible via sidebar navigation:

- **Dashboard** — KPI cards (deliveries, invoiced amount, contract utilisation), today's deliveries, upcoming schedule, action items requiring signature
- **My Deliveries** — Filterable delivery list with search, site/category/status filters, and a slide-over detail drawer with status timeline
- **Sign Dockets** — Digital docket signing workflow with canvas signature pad, declaration checkbox, and password confirmation

## Tech Stack

- **HTML5** — Semantic markup
- **CSS3** — Vanilla CSS, no frameworks
- **JavaScript** — Vanilla JS, no dependencies
- **Fonts** — [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans) (Google Fonts)
- **Icons** — [Tabler Icons](https://tabler-icons.io/) (webfont)

## Project Structure

```
customer-portal/
├── index.html          ← Login page (landing)
├── dashboard.html      ← Dashboard (3 screens)
├── css/
│   ├── login.css       ← Login styles
│   └── dashboard.css   ← Dashboard styles
├── js/
│   ├── login.js        ← Login logic
│   └── dashboard.js    ← Dashboard logic
└── README.md
```

## Sample Data

The prototype includes 7 hardcoded delivery records with realistic Indian mining industry data (blast IDs, ANFO/Emulsion products, detonators, mine sites).

## Notes

- This is a **frontend-only prototype** — no backend, no API calls
- All data is hardcoded in JavaScript
- Sign-in accepts any credentials (no validation)
- The signature pad supports both mouse and touch input

---

© 2026 Solar Industries India Ltd.