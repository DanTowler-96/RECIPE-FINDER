# Recipe Finder

## Overview
Recipe Finder is a responsive frontend app that helps users discover meals from TheMealDB, filter by category and cuisine, view full recipe details and save favourites in local storage.

The project focuses on clean API integration, modular JS, accessibility improvements and responsive behaviour across desktop and mobile devices

---

## Screenshots

### Desktop App
![Desktop screenshot 1](./SCREENSHOTS/Desktop-screenprint-1.png)
![Desktop screenshot 2](./SCREENSHOTS/Desktop-screenprint-2.png)
![Desktop screenshot 3](./SCREENSHOTS/Desktop-screenprint-3.png)
![Desktop screenshot 4](./SCREENSHOTS/Desktop-screenprint-4.png)
![Desktop screenshot 5](./SCREENSHOTS/Desktop-screenprint-5.png)
![Desktop screenshot 6](./SCREENSHOTS/Desktop-screenprint-6.png)

### Darkmode Desktop App
![Darkmode screenshot 1](./SCREENSHOTS/Darkmode-screenprint-1.png)
![Darkmode screenshot 2](./SCREENSHOTS/Darkmode-screenprint-2.png)
![Darkmode screenshot 3](./SCREENSHOTS/Darkmode-screenprint-3.png)
![Darkmode screenshot 4](./SCREENSHOTS/Darkmode-screenprint-4.png)
![Darkmode screenshot 5](./SCREENSHOTS/Darmode-screenprint-5.png)

### Mobile layout
![Mobile screenshot 1](./SCREENSHOTS/Mobile-screenprint-1.png)
![Mobile screenshot 2](./SCREENSHOTS/Mobile-screenprint-2.png)
![Mobile screenshot 3](./SCREENSHOTS/Mobile-screenprint-3.png)
![Mobile screenshot 4](./SCREENSHOTS/Mobile-screenprint-4.png)

---

## Pages
- Search (`index.html`)
- Saved Favourites (`favourites.html`)

---

## Key Features

### API Integration
- All requests to TheMealDB are centralised in `api.js` for consistency and reuse
- Async/await throughout with error handling passed to the UI layer
- Filter endpoints return minimal data - `hydrateMealsByIds()` fetches full details in parallel using `Promise.all`

### Search and Filtering
- Search recipes by name
- Filter by category and cuisine area
- Category and area filters can be combined with cross-filtering handled client-side
-  Active filter state is reset automatically when a new search is submitted

### Recipe Modal
- Full recipe details including ingredients, instructions and Youtube link where available
- Opened by clicking or keyboard-activating any recipe card
- Closed via close button, backdrop click or Esc key
- Focus is returned to the triggering element on close

### Favourites
- Save recipes to localStorage from the modal
- Dedicated favourites page with remove and clear-all functionality
- Saved badge displayed on cards in the search results

### Theme toggle
- Light and dark mode with preference saved to localStorage
- Theme restored on page load across both pages

### Responsive Design
- Fully responsive across mobile, table and desktop
- Card grid adapts using CSS `auto-fill` and `minmax`
- Single column layout on mobile with full-width button

### Accessibility
- Keyboard access to recipe cards using `role="button"` and `tabindex="0"`
- Visible focus states across all interactive elements
- `role="alert"` on error messages for screen reader announcement
- `aria-live` support for result count feedback
- Visually hidden heading on the favourites section for screen reader landmark support
- Modal uses `role="dialog"`, `aria-modal="true"` and `aria-labelledby`

---

## Technologies Used

- HTML5
- CSS3 (flexbox, grid, media queries, CSS custom properties)
- Javascript (ES modules, async/await, localStorage, custom events)
- TheMealDB API

---

## File Structre
```
/CSS
  styles.css
/JS
  api.js
  main.js
  ui.js
  favourites.js
/ASSETS
  favicon-16x16.png
  recipe-finder-logo.svg
/FONTS
/SCREENSHOTS
index.html
favourites.html
README.md
```

---

## Javascript Functionality

### api.js
- Centralises all requests to TheMealDB API
- Shared `fetchJson()` wrapper handles response checking and JSON parsing
- `hydrateMealsByIds()` upgrades filter results (which only include basic data) to full meal objects

### ui.js
- Shared rendering and UI state functions used by both pages
- `renderRecipes()` supports optional remove buttons and saved badges via an options object
- `renderRecipeDetails()` builds and populates the modal, extracts ingredients TheMealDB's numbered field format
- Theme initialisation and toggle with localStorage persistence
- Modal open/close with focus management
- Back-to-top button scroll detection

### main.js
- Entry point for the search page
- Manages search, category/area filter and random recipe interactions
- Listens for the custom `favourites-updated` event to re-render cards with updated saved badges

### favourites.js
- Entry point for the favourites page
- Loads saved IDs from localStorage, fetches full details in parallel and renders with remove button
- Handles individual removal and clear-all

---

## Future Improvements
- Add skeleton loading states
- Add pagination or infinite scroll for larger result sets
- Add unit tests for utility and renderng functions
- Add ingredient search or meal planning features
- Replace error messages with toast notifications

---

## Author
Dan Towler

---

## Notes
This project was developed for a frontend portfolio, demonstrating API integration, modular JS, responsive design and accessibility considerations