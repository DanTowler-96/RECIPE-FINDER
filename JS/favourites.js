/* Favourites Javascript */

// favourites.js: entry point for favourites.html
// Reads saved meal IDs from localStorage, fetches full details from TheMealDB API and renders them with remove buttons
// Runs as an ES module (tye="module" in favourites.html)
import { getRecipeById } from "./api.js";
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
} from "./ui.js";

const resultsContainer = document.getElementById("favourites-list");
const clearBtn = document.getElementById("clear-favourites");
const themeToggle = document.getElementById("theme-toggle");

// getFavourites: single source of truth for reading the favourites array from localStorage
// Returns an empty array (not null) if nothing is saved yet
function getFavourites() {
    return JSON.parse(localStorage.getItem("favourites")) || [];
}

// loadFavourites: fetches full recipe details for all saved IDs in parallel using Promise.all
// If the list is empty, shows a "no favourites" message and hides the clear button
// recipes.filter(Boolean) drops any nulls in case a recipe ID no longer exists in the API
async function loadFavourites() {
    if (!resultsContainer) return;

    const favouriteIds = getFavourites();
    hideError();

    if (favouriteIds.length === 0) {
        resultsContainer.innerHTML = `<p class="status-message">No favourites saved yet.</p>`;
        if (clearBtn) clearBtn.classList.add("hidden");
        return;
    }

    if (clearBtn) clearBtn.classList.remove("hidden");

    try {
        showLoading("Loading favourites...");
        hideError();

        const recipePromises = favouriteIds.map(id => getRecipeById(id));
        const recipes = await Promise.all(recipePromises);

        renderRecipes(recipes.filter(Boolean), {
            showRemoveButton: true,
            showSavedBadge: false
        });
    }   catch (error) {
        console.error("Error loading favourites:", error);
        showError("Unable to load favourites right now.");
    }   finally {
        hideLoading();
    }
}

document.addEventListener("DOMContentLoaded", async () => {
    initialiseTheme();
    setupModalClose();
    setupBackToTop();

    themeToggle?.addEventListener("click", toggleTheme);

    await loadFavourites();
});

// Clear all: removes the entire "favorites" key from localStorage and resets the UI
// Does not ask for confirmation before deleting
if (clearBtn) {
    clearBtn.addEventListener("click", () => {
        localStorage.removeItem("favourites");

        if (resultsContainer) {
            resultsContainer.innerHTML = `<p class="status-message">No favourites saved yet.</p>`;
        }

        clearBtn.classList.add("hidden");
    });
}

// Delegated click handler: checks for .remove-btn first (to handle removal), then falls back to .recipe-card (to open the modal)
// This order matters, remove buttons sit inside cards so checking the card first would intercept remove clicks
if (resultsContainer) {
    resultsContainer.addEventListener("click", async (event) => {
        const removeBtn = event.target.closest(".remove-btn");

        if (removeBtn) {
            const idToRemove = removeBtn.dataset.id;

            let favourites = getFavourites();
            favourites = favourites.filter(id => id !== idToRemove);

            localStorage.setItem("favourites", JSON.stringify(favourites));

            if (favourites.length === 0) {
                resultsContainer.innerHTML = `<p class="status-message">No favourites saved yet.</p>`;
                if (clearBtn) clearBtn.classList.add("hidden");
                return;
            }

            try {
                showLoading("Updating favourites...");
                hideError();

                const recipePromises = favourites.map(id => getRecipeById(id));
                const recipes = await Promise.all(recipePromises);

                renderRecipes(recipes.filter(Boolean), {
                    showRemoveButton: true,
                    showSavedBadge: false
                });
            }   catch (error) {
                console.error("Error updating favourites:", error);
                showError("Unable to update favourites right now.");
            }   finally {
                hideLoading();
            }

            return;
        }

        const card = event.target.closest(".recipe-card");
        if (!card) return;

        try {
            const recipe = await getRecipeById(card.dataset.id);
            if (recipe) {
                renderRecipeDetails(recipe);
            }
        }   catch (error) {
            console.error("Error loading recipe:", error);
            showError("Unable to load recipe details.");
        }
    });
}

// Keyboard handler: mirrors the one in main.js, enter and space keys open recipe modal on focused card
if (resultsContainer) {
    resultsContainer.addEventListener("keydown", async (event) => {
        const card = event.target.closest(".recipe-card");
        if (!card) return;

        if (event.key !== "Enter" && event.key !== " ") return;

        event.preventDefault();

        try {
            const recipe = await getRecipeById(card.dataset.id);
            if (recipe) {
                renderRecipeDetails(recipe);
            }
        }   catch (error) {
            console.error("Error loading recipe:", error);
            showError("Unable to load recipe details.");
        }
    });
}

