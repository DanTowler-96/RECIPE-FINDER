/* Main Javascript */

// main.js: entry point for index.html (search page)
// Coordinates user interactions (search, filter, random, card click) by calling api.js for data and ui.js for rendering
// Runs as an ES module (type="module" in index.html)
import {
  searchRecipes,
  getRecipeById,
  getRandomRecipe,
  getCategories,
  getAreas,
  filterByCategory,
  filterByArea,
  hydrateMealsByIds
} from "./api.js"

import {
  renderRecipes,
  renderRecipeDetails,
  initialiseTheme,
  toggleTheme,
  setupModalClose,
  setupBackToTop,
  showError,
  hideError,
  showLoading,
  hideLoading
} from "./ui.js"

const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const randomBtn = document.getElementById("random-btn");
const categoryFilter = document.getElementById("category-filter");
const areaFilter = document.getElementById("area-filter");
const resultsContainer = document.getElementById("results");
const themeToggle = document.getElementById("theme-toggle");
const resultsInfo = document.getElementById("results-info");

// Module-level state:
// activeCategory/activeArea - tracks current dropdown selections so applyFilters() knows what to request
// currentMeals - holds the last rendered meal list so the favourites-updated event can re-render cards with updated saved badges
let activeCategory = "";
let activeArea = "";
let currentMeals = [];

// populateCategoryOptions/populateAreaOptions: rebuild the dropdown options from API data
// Called once on DOMContentLoaded after getCategories() and getAreas() resolve in parallel
function populateCategoryOptions(categories) {
  if (!categoryFilter) return;

  categoryFilter.innerHTML = `<option value="">All Categories</option>`;

  categories.forEach(category => {
    const option = document.createElement("option");
    option.value = category.strCategory;
    option.textContent = category.strCategory;
    categoryFilter.appendChild(option);
  });
}

function populateAreaOptions(areas) {
  if (!areaFilter) return;

  areaFilter.innerHTML = `<option value="">All Areas</option>`;

  areas.forEach(area => {
    const option = document.createElement("option");
    option.value = area.strArea;
    option.textContent = area.strArea;
    areaFilter.appendChild(option);
  });
}

// applyFilters: called when either dropdown changes
// If both filters are cleared, results are wiped without an API call
// TheMealDB filter endpoints only support one filter at a time so category takes priority if both are set
// Results are then cross-filtered in JS to handle the case where both are active simultaneously
//  hydrateMealsByIds() is used to fetch full meal details since the filter endpoints return minimal data
async function applyFilters() {
  try {
    showLoading("Loading recipes...");
    hideError();
    updateResultsInfo("");

    if (!activeCategory && !activeArea) {
      currentMeals = [];
      if (resultsContainer) resultsContainer.innerHTML = "";
      hideLoading();
      return;
    }

    let meals = [];

    if (activeCategory) {
      meals = await filterByCategory(activeCategory);
    } else if (activeArea) {
      meals = await filterByArea(activeArea);
    }

    const fullMeals = await hydrateMealsByIds(meals);

    const filteredMeals = fullMeals.filter(meal => {
      const matchesCategory = !activeCategory || meal.strCategory === activeCategory;
      const matchesArea = !activeArea || meal.strArea === activeArea;
      return matchesCategory && matchesArea;
    });

    currentMeals = filteredMeals;
    renderRecipes(filteredMeals);
    updateResultsInfo(`Showing ${filteredMeals.length} recipe${filteredMeals.length === 1 ? "" : "s"}.`);
  } catch (error) {
    console.error(error);
    showError("Unable to load filtered recipes right now.");
  } finally {
    hideLoading();
  }
}

// On DOM ready: initialise theme and UI utilities, then fetch categories and areas in parallel
// Using Promise.all means both requests fire simultaneously rather than sequentially
document.addEventListener("DOMContentLoaded", async () => {
  initialiseTheme();
  setupModalClose();
  setupBackToTop();

  themeToggle?.addEventListener("click", toggleTheme);

  try {
    showLoading("Loading filters...");
    hideError();

    const [categories, areas] = await Promise.all([getCategories(), getAreas()]);
    populateCategoryOptions(categories);
    populateAreaOptions(areas);
  } catch (error) {
    console.error(error);
    showError("Unable to load filters right now.");
  } finally {
    hideLoading();
  }
});

// Search submit: clears both dropdowns and active filter state before fetching, so no conflict
searchForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  hideError();

  const query = searchInput?.value.trim();

  if (!query) {
    showError("Please enter a recipe name.");
    return;
  }

  try {
    showLoading("Searching recipes...");
    hideError();

    activeCategory = "";
    activeArea = "";

    if (categoryFilter) categoryFilter.value = "";
    if (areaFilter) areaFilter.value = "";

    const meals = await searchRecipes(query);
    currentMeals = meals;
    renderRecipes(meals);
    updateResultsInfo(`Showing ${meals.length} recipe${meals.length === 1 ? "" : "s"}.`);
  } catch (error) {
    console.error(error);
    showError("Unable to search recipes right now.");
  } finally {
    hideLoading();
  }
});

randomBtn?.addEventListener("click", async () => {
  try {
    showLoading("Fetching a random recipe...");
    hideError();

    activeCategory = "";
    activeArea = "";
    currentMeals = [];

    if (categoryFilter) categoryFilter.value = "";
    if (areaFilter) areaFilter.value = "";
    if (searchInput) searchInput.value = "";

    if (resultsContainer) resultsContainer.innerHTML = "";
    updateResultsInfo("");

    const recipe = await getRandomRecipe();

    if (recipe) {
      renderRecipeDetails(recipe);
    }
  } catch (error) {
    console.error(error);
    showError("Unable to fetch a random recipe right now.");
  } finally {
    hideLoading();
  }
});

// Delegated click handler on the results container: uses event.target.closest(".recipe-card") so only card clicks (not clicks on whitespace between cards) trigger the modal
resultsContainer?.addEventListener("click", async (event) => {
  const card = event.target.closest(".recipe-card");
  if (!card) return;

  try {
    const recipe = await getRecipeById(card.dataset.id);
    if (recipe) {
      renderRecipeDetails(recipe);
    }
  } catch (error) {
    console.error(error);
    showError("Unable to load recipe details.");  
  }
});

// Keyboard handler: allows enter and space keys to open the modal focused cards, matching the behaviour expected from elements with role="button"
resultsContainer?.addEventListener("keydown", async (event) => {
  const card = event.target.closest(".recipe-card");
  if (!card) return;

  if (event.key !== "Enter" && event.key !== " ") return;

  event.preventDefault();

  try {
    const recipe = await getRecipeById(card.dataset.id);
    if (recipe) {
      renderRecipeDetails(recipe);
    }
  } catch (error) {
    console.error(error);
    showError("Unable to load recipe details.");
  }
});

categoryFilter?.addEventListener("change", async (event) => {
  activeCategory = event.target.value;
  await applyFilters();
});

areaFilter?.addEventListener("change", async (event) => {
  activeArea = event.target.value;
  await applyFilters();
});

// favourites-updated is a custom event dispatched by ui.js when a recipe is saved
// Re-renders currentMeals so the saved badge appears on the card without a new API call
window.addEventListener("favourites-updated", () => {
  if (!Array.isArray(currentMeals) || currentMeals.length === 0) return;

  renderRecipes(currentMeals);
});

// updateResultsInfo: shows or hides the results count message below the filter panel
// Passing an empty string hides the element and any other string shows it
function updateResultsInfo(message = "") {
  if (!resultsInfo) return;

  if (!message) {
    resultsInfo.textContent = "";
    resultsInfo.classList.add("hidden");
    return;
  }

  resultsInfo.textContent = message;
  resultsInfo.classList.remove("hidden");
}