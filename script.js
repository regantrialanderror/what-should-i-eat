// ---- 1. Grab elements ----
const locateBtn = document.getElementById("locateBtn");
const resultDiv = document.getElementById("result");
const themeToggle = document.getElementById("themeToggle");

// ---- Global variables to preserve state ----
let currentLat = null;
let currentLon = null;
let currentDistance = null;

// ---- 2. Theme toggle ----
themeToggle.addEventListener("click", () => {
  const currentTheme = document.documentElement.getAttribute("data-theme");
  if (currentTheme === "dark") {
    document.documentElement.removeAttribute("data-theme");
    themeToggle.textContent = "🌙 Dark Mode";
  } else {
    document.documentElement.setAttribute("data-theme", "dark");
    themeToggle.textContent = "☀️ Light Mode";
  }
});

// ---- 3. Button click handler ----
locateBtn.addEventListener("click", () => {
  if (!navigator.geolocation) {
    resultDiv.innerHTML = "❌ Geolocation not supported.";
    return;
  }

  locateBtn.disabled = true;
  resultDiv.innerHTML = "📍 Getting your location...";

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      currentLat = position.coords.latitude;
      currentLon = position.coords.longitude;
      currentDistance = document.getElementById("distance").value;

      resultDiv.innerHTML = "🍽️ Looking for nearby restaurants...";

      try {
        await pickRestaurant();
      } catch (err) {
        resultDiv.innerHTML = "❌ Failed to fetch restaurants.";
        console.error(err);
        locateBtn.disabled = false;
      }
    },
    () => {
      resultDiv.innerHTML = "❌ Location permission denied.";
      locateBtn.disabled = false;
    }
  );
});

// ---- 4. Pick a restaurant using current state ----
async function pickRestaurant() {
  const restaurants = await fetchRestaurants(currentLat, currentLon, currentDistance);

  if (restaurants.length === 0) {
    resultDiv.innerHTML = "😢 No restaurants found nearby.";
    locateBtn.disabled = false;
    return;
  }

  const random = restaurants[Math.floor(Math.random() * restaurants.length)];

  displayRestaurant(random);
}

// ---- 5. Fetch restaurants from OpenStreetMap ----
async function fetchRestaurants(lat, lon, distance) {
  const query = `
    [out:json];
    node
      ["amenity"="restaurant"]
      (around:${distance},${lat},${lon});
    out;
  `;

  const url = "https://overpass-api.de/api/interpreter";

  const response = await fetch(url, {
    method: "POST",
    body: query,
  });

  const data = await response.json();
  return data.elements;
}

// ---- 6. Display the selected restaurant ----
function displayRestaurant(place) {
  const name = place.tags.name || "Unnamed restaurant";
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${place.lat},${place.lon}`;

  resultDiv.innerHTML = `
    <h3>🍴 You should eat at:</h3>
    <strong>${name}</strong><br><br>
    <a href="${mapsUrl}" target="_blank">📍 Open in Google Maps</a><br><br>
    <button id="pickAgainBtn">🎲 Pick again</button>
  `;

  // Re-enable main button
  locateBtn.disabled = false;

  // "Pick again" keeps the same distance and dark mode
  document.getElementById("pickAgainBtn").addEventListener("click", () => {
    resultDiv.innerHTML = "🎲 Picking another restaurant...";
    pickRestaurant();
  });
}
