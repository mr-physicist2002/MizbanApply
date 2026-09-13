# Mizban Apply

A responsive, multilingual front-end concept for a study-abroad guidance
service. It presents destinations, admissions support, visa guidance,
scholarship information, and consultation booking in a single-page layout.

[View the live site](https://mr-physicist2002.github.io/MizbanApply/)

## Highlights

- English, Persian, and Arabic content
- Automatic right-to-left layout for Persian and Arabic
- Responsive navigation and content sections
- Destination, service, testimonial, FAQ, and booking interfaces
- Static deployment with no framework or build step

## Run locally

Open `index.html` directly, or run a small static server:

```bash
python3 -m http.server 8000
```

Then visit <http://localhost:8000>.

## Structure

```text
index.html       page structure and content hooks
css/style.css    responsive visual system
js/i18n.js       translations
js/main.js       navigation, language, and interaction logic
assets/          favicon and static assets
```

This repository is a front-end demonstration. Service claims and form handling
should be reviewed and connected to a production backend before public use.

