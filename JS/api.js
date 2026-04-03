/* API javascript */

// api.js: all functions that talk to TheMealDB API (https://www.themealdb.com/api/json/v1/1)
// All exports are async. Errors are thrown with descriptive messages so callers can catch and display them
// Used by main.js (search page) and favourites.js (favourites page)
const BASE_URL = "https://www.themealdb.com/api/json/v1/1";

// fetchJson: shared fetch wrapper. Throws is the response is not ok, otherwise returns parsed JSON
// All exported API functions call this rather than fetch() directly
async function fetchJson(endpoint, errorMessage) {
    const response = await fetch(`${BASE_URL}${endpoint}`);

    if (!response.ok) {
        throw new Error(errorMessage);
    }

    return response.json();
}

export async function searchRecipes(query) {
    const data = await fetchJson(
        `/search.php?s=${encodeURIComponent(query)}`,
        "Failed to search recipes."
    );

    return data.meals || [];
}

export async function getRecipeById(id) {
  const data = await fetchJson(
    `/lookup.php?i=${encodeURIComponent(id)}`,
    "Failed to fetch recipe details."
  );

  return data.meals?.[0] || null;
}

export async function getRandomRecipe() {
    const data = await fetchJson(
        `/random.php`,
        "Failed to fetch random recipe"
    );

    return data.meals?.[0] || null;
}

export async function getCategories() {
    const data = await fetchJson(
        `/categories.php`,
        "Failed to fetch categories."
    );

    return data.categories || [];
}

export async function getAreas() {
    const data = await fetchJson(
        `/list.php?a=list`,
        "Failed to fetch cuisine areas."
    );

    return data.meals || [];
}

export async function filterByCategory(category) {
    const data = await fetchJson(
        `/filter.php?c=${encodeURIComponent(category)}`,
        "Failed to filter by category."
    );

    return data.meals || [];
}

export async function filterByArea(area) {
    const data = await fetchJson(
        `/filter.php?a=${encodeURIComponent(area)}`,
        "Failed to filter by area"
    );

    return data.meals || [];
}

// hydrateMealsByIds: TheMealDB filter endopints only return basic meal data (id, name, thumbnail)
// This function fetches full details for each meal in parallel using Promise.all and getRecipeById()
// Used after filterByCategory() and filterByArea() to get complete meal objects for rendering
export async function hydrateMealsByIds(meals) {
    if (!Array.isArray(meals) || meals.length === 0) {
        return [];
    }
    
    const detailedMeals = await Promise.all(
        meals.map(meal => getRecipeById(meal.idMeal))
    );

    return detailedMeals.filter(Boolean);
}
