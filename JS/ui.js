/* UI javasscript */

// ui.js: all DOM rendering and UI state functions, shared between main.js and favourites.js
// Exported as ES module named exports, nothing runs on import
export function initialiseTheme() {
  const savedTheme = localStorage.getItem("theme") || "light";
  document.documentElement.setAttribute("data-theme", savedTheme);
  updateThemeToggleLabel(savedTheme);
}

// toggleTheme: flips the current theme, saves the new value to localStorage and updates the button label
export function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute("data-theme") || "light";
  const nextTheme = currentTheme === "dark" ? "light" : "dark";

  document.documentElement.setAttribute("data-theme", nextTheme);
  localStorage.setItem("theme", nextTheme);
  updateThemeToggleLabel(nextTheme);
}

// updateThemeToggleLabel: keeps the toggle buttons emoji and aria-label in sync with the active theme
// Not exported, only called internally by initialiseTheme() and toggleTheme()
function updateThemeToggleLabel(theme) {
  const themeToggle = document.getElementById("theme-toggle");
  if (!themeToggle) return;

  themeToggle.textContent = theme === "dark" ? "☀️" : "🌙";
  themeToggle.setAttribute(
    "aria-label",
    theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
  );
}

// renderRecipes: clears and repopulates either #results (search page) or #favourites-list (favourites page)
// options.showRemoveButton: if true, renders a remove button on each card (used on favourites page)
// options.showSavedBadge: if false, hides the saved badge (used on te favourites page to avoid redundancy)
// Each card gets role="button", tabindex="0", and aria-label for keyboard and screen reader accessibility
export function renderRecipes(meals, options = {}) {
  const container = 
    document.getElementById("results") ||
    document.getElementById("favourites-list");

  if (!container) return;  

  container.innerHTML = "";  /* This clears old results */

  const showRemoveButton = options.showRemoveButton === true;

  const showSavedBadge = options.showSavedBadge !== false;

  if (!meals || meals.length === 0) {
    container.innerHTML = `<p class="status-message">No recipes found.</p>`;
    return;
  }

  // Using a Set for 0(1) lookup when checking if each meal is already saved
  const favourites = new Set(JSON.parse(localStorage.getItem("favourites")) || []);

  meals.forEach((meal) => {
    const card = document.createElement("div");
    card.classList.add("recipe-card");
    card.dataset.id = meal.idMeal;

    card.setAttribute("role", "button");
    card.setAttribute("tabindex", "0");
    card.setAttribute("aria-label", `View details for ${meal.strMeal}`);
    
    const removeBtnHtml = showRemoveButton
      ? `<button class="remove-btn" type="button" data-id="${meal.idMeal}">Remove</button>`
      : "";

    const savedBadgeHtml =
      showSavedBadge && favourites.has(meal.idMeal) 
        ? `<span class="saved-badge">Saved</span>`
        : "";  

    card.innerHTML = `
      <img src="${meal.strMealThumb}" alt="${meal.strMeal}" />
      <h3>${meal.strMeal}</h3>
      ${savedBadgeHtml}
      ${removeBtnHtml}
      <p>${meal.strArea || "Unknown area"}${meal.strCategory ? ` • ${meal.strCategory}` : ""}</p>
    `;

    container.appendChild(card);
  });
}

export function showError(message) {
  const errorEl = document.getElementById("error");
  if (!errorEl) return;

  errorEl.textContent = message;
  errorEl.classList.remove("hidden");
}

export function hideError() {
  const errorEl = document.getElementById("error");
  if (!errorEl) return;

  errorEl.textContent = "";
  errorEl.classList.add("hidden");
}




export function showLoading(message = "Loading...") {
    const loadingEl = document.getElementById("loading");
    if (!loadingEl) return;

    loadingEl.textContent = message;
    loadingEl.classList.remove("hidden");
}

export function hideLoading() {
    const loadingEl = document.getElementById("loading");
    if (!loadingEl) return;

    loadingEl.classList.add("hidden");
}

// renderRecipeDetails: builds the full recipe view inside the modal and opens it
// Ingredients are extracted by iterating strIngredient1-strIngredient20 and strMeasure1-strMeasure20
// The Save to Favourites button is disabled immediately if the recipe is already saved
// Dispatches a custom "favourites-updated" event on save so main.js can re-render the results grid
export function renderRecipeDetails(recipe) {
    const modalBody = document.getElementById("modal-body");
    if (!modalBody) return;

    openModal();

    const ingredients = [];

    for (let i = 1; i <= 20; i++) {
        const ingredient = recipe[`strIngredient${i}`];
        const measure = recipe[`strMeasure${i}`];

        if (ingredient && ingredient.trim()) {
            ingredients.push(
                `${measure ? measure.trim() : ""} ${ingredient.trim()}`.trim());
        }
    }

  modalBody.innerHTML = `
    <article class="recipe-detail">
      <div class="recipe-detail-header">
        <div>
          <p class="detail-meta">
            ${recipe.strArea || "Unknown area"} • ${recipe.strCategory || "Uncategorised"}
          </p>
          <h2 id="modal-title">${recipe.strMeal}</h2>
        </div>
        
        <button id="favourite-btn" type="button">Save to Favourites</button>
      </div>
      
      <img src="${recipe.strMealThumb}" alt="${recipe.strMeal}" />

      <section class="recipe-detail-section">
        <h3>Ingredients</h3>
        <ul>
          ${ingredients.length
            ? ingredients.map(item => `<li>${item}</li>`).join("")
            : "<li>No ingredients available.</li>"}
        </ul>
      </section>
      
      <section class="recipe-detail-section">
        <h3>Instructions</h3>
        <p>${recipe.strInstructions || "No instructions available."}</p>
      </section>
      
      ${
        recipe.strYoutube
          ? `
          <section class="recipe-detail-section">
            <h3>Video Tutorial</h3>
            <p>
              <a href="${recipe.strYoutube}" target="_blank" rel="noopener noreferrer">
                Watch on Youtube
              </a>
            </p>
          </section>      
          `
          : ""
      }
    </article>  
  `;

  const favouriteBtn = document.getElementById("favourite-btn");
  const favourites = JSON.parse(localStorage.getItem("favourites")) || [];
  const alreadySaved = favourites.includes(recipe.idMeal);

  if (alreadySaved) {
    favouriteBtn.textContent = "Saved";
    favouriteBtn.disabled = true;
  }

  favouriteBtn.addEventListener("click", () => {
    const favourites = JSON.parse(localStorage.getItem("favourites")) || [];

    if (!favourites.includes(recipe.idMeal)) {
      favourites.push(recipe.idMeal);
      localStorage.setItem("favourites", JSON.stringify(favourites));
      window.dispatchEvent(new CustomEvent("favourites-updated"));
      favouriteBtn.textContent = "Saved";
      favouriteBtn.disabled = true;
    }
  });
}

// Stores the element that was focused when the modal opened, so closeModal() can restore focus to it
// Module-level so it persists between openModal() and closeModal() calls
let lastFocusedElement = null;

// setupModalClose: wires up the three ways to close the modal (close button, backdrop click, esc key)
// Called once on DOMContentLoaded in both main.js and favourites.js
export function setupModalClose() {
    const modal = document.getElementById("recipe-modal");
    const closeBtn = document.getElementById("close-modal");

    if (!modal || !closeBtn) return;

    closeBtn.addEventListener("click", closeModal);

    modal.addEventListener("click", (event) => {
      if (event.target === modal) {
        closeModal();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeModal();
      }
    });
}

export function openModal() {
  const modal = document.getElementById("recipe-modal");
  lastFocusedElement = document.activeElement;
  if (!modal) return;

  modal.classList.remove("hidden");
  document.body.classList.add("modal-open");
}

export function closeModal() {
    const modal = document.getElementById("recipe-modal");
    if (!modal) return;

    modal.classList.add("hidden");
    document.body.classList.remove("modal-open");

    lastFocusedElement?.focus();
}

// setupBackToTop: shows the button after scrolling 400px and scrolls smoothly to the top on click
export function setupBackToTop() {
  const backToTopBtn = document.getElementById("back-to-top");
  if (!backToTopBtn) return;

  window.addEventListener("scroll", () => {
    backToTopBtn.classList.toggle("hidden", window.scrollY <= 400);
  });

  backToTopBtn.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  });
}