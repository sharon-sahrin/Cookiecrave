# CookieCrave.

A responsive multi-page cookie recipe and baking blog website built with clean HTML5, CSS3, Bootstrap v5.3.3, and Vanilla JavaScript.

- **Live Demo:** https://sharon-sahrin.github.io/Cookiecrave/
- **Repository:** https://github.com/sharon-sahrin/Cookiecrave

## Pages

- `index.html` — Home page (hero recipe carousel, 6 cookie categories, recipe grid, home baking chef showcase, Instagram feed, extra recipes & newsletter)
- `recipe-details.html` — Dynamic recipe view (`?recipe=<slug>`) with playable baking video modal, nutrition facts, interactive ingredient/step checklists, print & share actions
- `blog.html` — Searchable and paginated baking articles listing
- `blog-post.html` — Dynamic article reader (`?post=<id>`) with share links and related recipes
- `contact.html` — Validated enquiry form with interactive message status feedback

## Key Features

- **Responsive Design:** Adapts cleanly across desktop, tablet, and mobile viewports with zero horizontal overflow.
- **Interactive UI:** Hero slider controls, category filtering (`Chocolate Chip`, `Butter`, `Red Velvet`, `Oatmeal`, `Double Chocolate`, `Assorted Cookies`), wishlist hearts, Instagram post interactions, checklists, blog search/pagination, and validated newsletter/contact forms.
- **Local Video Walkthrough:** Playable HTML5 cookie-baking video (`assets/video/cookies-baking.webm`) inside the recipe walkthrough modal with automatic play/pause handling.
- **Self-Contained Assets:** All images, video, and Bootstrap v5.3.3 assets are bundled locally under `assets/`.

## Tech Stack

- **Markup & Styling:** HTML5, CSS3, Bootstrap v5.3.3 (`assets/vendor/bootstrap/`)
- **Typography:** Google Fonts (`Inter`, `Lobster`, `Plus Jakarta Sans`)
- **Interactivity:** Vanilla JavaScript (`assets/js/data.js`, `assets/js/main.js`)

## Project Structure

```text
Cookiecrave/
├── index.html
├── recipe-details.html
├── blog.html
├── blog-post.html
├── contact.html
├── favicon.ico
├── README.md
└── assets/
    ├── css/
    │   └── styles.css
    ├── img/
    ├── js/
    │   ├── data.js
    │   └── main.js
    ├── vendor/
    │   └── bootstrap/
    └── video/
        └── cookies-baking.webm
```

## Run Locally

Start any local static server from the project root (for example with Python or VS Code Live Server):

```bash
python -m http.server 5500
```

Then open `http://127.0.0.1:5500/index.html` in your browser.
