# Loadout Lab

The website for Loadout Lab, my (planned) PC service for gamers:
Windows optimization, fresh installs, upgrades, custom PC builds and advice.
The whole site has a gaming / military look: services are "missions",
the home page is the "Spawnpoint" and your account is the "HQ".

I'm building it by hand to learn web development. No frameworks, no templates.

The website text is in German.

## What's done

- Home page with header, navigation, mission cards and a "how it works" section
- HQ login panel as a popover (button opens it, no JavaScript needed for that)
- Login simulation in JavaScript: shows your name after "logging in" (design test only, nothing is checked)
- Own fonts (Black Ops One, Rajdhani), stored locally, so no Google Fonts
- Colors in CSS variables
- Responsive layout: the menu gaps shrink smoothly on laptops, the menu moves to a second row on tablets
- App feel on phones: slim top bar, bottom tab bar with icons, HQ panel slides up as a bottom sheet
- Installable on phones ("Add to Home Screen") via `manifest.webmanifest` and app icons in `img/icons/`
- Optimized images: background and logo as AVIF with WebP fallback (16 MB → about 110 KB),
  phones get their own portrait crop of the background
- The full-size master images live in `design/` (not part of the website)

Note: when building the other pages, copy the whole `<header>` from `index.html`
(including the nav icons) and move `aria-current="page"` to the right menu item.

## Coming soon

- The other pages (the files already exist, they're just empty for now)
- A real backend with login and registration (the `server` folder is waiting)
- Imprint and privacy policy before it goes online

## Built with

- HTML
- CSS
- JavaScript

## How to run

Just open `public/index.html` in your browser.

Or start a small local server in the project folder:

    python3 -m http.server 8000 --directory public

and go to http://localhost:8000

Use a current browser, the HQ panel needs the Popover API.

GG.
