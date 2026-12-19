# virginiana Bitters website

Source for [www.virginianabitters.com](https://www.virginianabitters.com), the website for *virginiana* Bitters, small-batch craft cocktail bitters and extracts made in Birmingham, AL.

## Features

- **Live inventory:** the In Stock page and the Home page extract list read a Google Sheet on every page load, so updating the sheet updates the site. Core extracts always show; bespoke extracts show only while in stock, and sold-out bespoke flavors are listed as past flavors.
- **Split-flap slogan:** an arrivals-board style animation that cycles the first word of "Explore a new world of flavor."
- **No frameworks or build step:** plain HTML, CSS, and JavaScript.

## Structure

| Path | What it is |
|---|---|
| `index.html` | Home |
| `how-to-use.html` | How to use your bitters |
| `recipes.html` | Cocktail recipes |
| `stock.html` | Live stock |
| `markets.html` | Upcoming markets |
| `faq.html` | FAQ |
| `js/inventory.js` | Reads the Inventory sheet and decides which products show |
| `js/stock.js`, `js/home-extracts.js` | Render the stock cards and the Home page extract list |
| `js/slogan.js` | Split-flap slogan animation |
| `js/menu.js` | Hamburger menu |
| `css/style.css` | All styles |

## Hosting

Hosted on Cloudflare Pages.

## Built with

Built with [Claude Code](https://claude.com/claude-code).

## Copyright

© 2026 *virginiana* Bitters. All rights reserved. The logo, text, recipes, and images may not be reused without permission.
