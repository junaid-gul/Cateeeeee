// ========================================
// 1. API AND GLOBAL VARIABLES
// ========================================

const API = "https://api.thecatapi.com/v1";
const API_KEY =
  "live_zusxIVhOoJnFeV4X6kNxFBSW6y5fX5Ye9DN5NkGfkwEnqWUSDrLZvKTAJG1bQQu7";

const headers = {
  "x-api-key": API_KEY,
};

let breeds = [];
let visibleBreeds = 6;
let currentBreedPage = 0;
let selectedBreed = null;
let searchNumber = 0;

// ========================================
// 2. GET RANDOM CAT
// ========================================

async function getCat() {
  const catImage = document.getElementById("randomCatImage");
  const catName = document.getElementById("randomCatName");
  const catDescription = document.getElementById("randomCatDescription");

  catName.textContent = "Finding a new friend...";
  catDescription.textContent = "Loading a beautiful cat for you.";

  try {
    const response = await fetch(`${API}/images/search?has_breeds=1`, {
      headers: headers,
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    const data = await response.json();
    const cat = data[0];

    catImage.src = cat.url;

    if (cat.breeds && cat.breeds.length > 0) {
      const breed = cat.breeds[0];

      catName.textContent = breed.name;
      catDescription.textContent =
        breed.description || "A beautiful member of the feline family.";
    } else {
      catName.textContent = "A lovely mystery cat!";
      catDescription.textContent =
        "Not every cat needs a label to be adorable.";
    }
  } catch (error) {
    console.error("Random Cat Error:", error);
    catName.textContent = "Something went wrong";
    showError(catDescription, "Could not load a cat. Please try again.");
  }
}

// ========================================
// HERO AUTOMATIC CAT SLIDESHOW
// ========================================

let heroCatImages = [];
let currentHeroIndex = 0;

async function loadHeroCats() {
  const heroImage = document.getElementById("heroCatImage");

  try {
    const response = await fetch(
      `${API}/images/search?limit=10&mime_types=jpg,png`,
      { headers: headers },
    );

    if (!response.ok) {
      throw new Error("Unable to load hero cats");
    }

    const cats = await response.json();

    heroCatImages = cats.map((cat) => cat.url);

    // Start the slideshow
    changeHeroCat();

    // Change image every 3 seconds
    setInterval(changeHeroCat, 3000);
  } catch (error) {
    console.error("Hero Slideshow Error:", error);
    // Keep the original hero image if API fails
  }
}

function changeHeroCat() {
  const heroImage = document.getElementById("heroCatImage");

  if (heroCatImages.length === 0) {
    return;
  }

  currentHeroIndex = (currentHeroIndex + 1) % heroCatImages.length;

  const newImage = new Image();

  newImage.src = heroCatImages[currentHeroIndex];

  newImage.onload = function () {
    heroImage.classList.add("changing");

    setTimeout(() => {
      heroImage.src = newImage.src;
      heroImage.classList.remove("changing");
    }, 600);
  };
}

// ========================================
// 3. ERROR MESSAGE
// ========================================

function showError(element, message) {
  element.textContent = message;
}

// ========================================
// 4. LOAD ALL CAT BREEDS
// ========================================

async function loadBreeds() {
  const gallery = document.getElementById("breedGallery");

  try {
    gallery.innerHTML = '<p class="loading">Loading cat breeds...</p>';

    const response = await fetch(`${API}/breeds`, {
      headers: headers,
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    breeds = await response.json();

    document.getElementById("breedCount").textContent =
      `${breeds.length} breeds available`;

    loadComparisonOptions();
    showBreedGallery();
    showSpotlight();
  } catch (error) {
    console.error("Breed Loading Error:", error);
    showError(gallery, "Unable to load breeds. Please check your API key.");
  }
}

// ========================================
// 5. SHOW BREED GALLERY
// ========================================

function showBreedGallery(list = null) {
  const gallery = document.getElementById("breedGallery");

  let displayBreeds;

  if (list) {
    displayBreeds = list;
  } else {
    displayBreeds = breeds.slice(0, visibleBreeds);
  }

  gallery.innerHTML = "";

  displayBreeds.forEach((breed) => {
    const card = document.createElement("div");

    card.className = "breed-card";

    const image = breed.image
      ? breed.image.url
      : "https://placehold.co/500x350?text=Cat+Breed";

    card.innerHTML = `
            <img src="${image}" alt="${breed.name}" loading="lazy">

            <div class="breed-card-content">
                <span>${breed.origin || "WORLDWIDE"}</span>
                <h3>${breed.name}</h3>
                <p>${breed.temperament || "A wonderful cat breed."}</p>
                <span class="card-link">Explore Breed ↗</span>
            </div>
        `;

    card.addEventListener("click", function () {
      showBreedDetails(breed);

      document.getElementById("details").scrollIntoView({
        behavior: "smooth",
      });
    });

    gallery.appendChild(card);
  });

  document.getElementById("loadMoreBreeds").style.display =
    list || visibleBreeds >= breeds.length ? "none" : "inline-block";

  document.getElementById("loadMoreImages").style.display = "none";
}

// ========================================
// 6. LOAD MORE BREEDS
// ========================================

document
  .getElementById("loadMoreBreeds")
  .addEventListener("click", function () {
    visibleBreeds += 6;
    showBreedGallery();
  });

// ========================================
// 7. SHOW BREED SUGGESTIONS
// ========================================

function showBreedSuggestions(value) {
  const suggestions = document.getElementById("suggestions");

  suggestions.innerHTML = "";

  if (!value.trim()) {
    suggestions.style.display = "none";
    return;
  }

  const matches = breeds.filter((breed) =>
    breed.name.toLowerCase().includes(value.toLowerCase()),
  );

  matches.slice(0, 6).forEach((breed) => {
    const item = document.createElement("div");

    item.className = "suggestion-item";
    item.textContent = breed.name;

    item.addEventListener("click", function () {
      document.getElementById("breedSearch").value = breed.name;
      suggestions.style.display = "none";
      searchBreed();
    });

    suggestions.appendChild(item);
  });

  suggestions.style.display = matches.length ? "block" : "none";
}

// ========================================
// 8. SEARCH CAT BREED
// ========================================

async function searchBreed() {
  const input = document.getElementById("breedSearch");
  const value = input.value.trim().toLowerCase();

  const gallery = document.getElementById("breedGallery");

  if (!value) {
    document.getElementById("breedCount").textContent =
      `${breeds.length} breeds available`;

    showBreedGallery();
    return;
  }

  let result = breeds.filter((breed) => breed.name.toLowerCase() === value);

  if (result.length === 0) {
    result = breeds.filter((breed) => breed.name.toLowerCase().includes(value));
  }

  if (result.length > 0) {
    showBreedGallery(result);

    document.getElementById("breedCount").textContent =
      `${result.length} matching breed(s)`;

    showBreedDetails(result[0]);
  } else {
    gallery.innerHTML = `
            <p class="loading">No breed found. Try another name.</p>
        `;

    document.getElementById("loadMoreBreeds").style.display = "none";
    document.getElementById("loadMoreImages").style.display = "none";
  }

  document.getElementById("suggestions").style.display = "none";
}

// ========================================
// 9. SEARCH EVENTS
// ========================================

document.getElementById("breedSearch").addEventListener("input", function () {
  showBreedSuggestions(this.value);
});

document.getElementById("searchBtn").addEventListener("click", searchBreed);

document
  .getElementById("breedSearch")
  .addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
      searchBreed();
    }
  });

// ========================================
// 10. LOAD BREED IMAGES
// ========================================

async function loadBreedImages(breedId, append = false) {
  const gallery = document.getElementById("breedGallery");

  const requestNumber = ++searchNumber;

  if (!append) {
    currentBreedPage = 0;

    gallery.innerHTML = '<p class="loading">Loading breed photos...</p>';

    document.getElementById("loadMoreImages").style.display = "none";
    document.getElementById("loadMoreBreeds").style.display = "none";
  }

  try {
    const response = await fetch(
      `${API}/images/search?breed_ids=${breedId}&limit=10&page=${currentBreedPage}`,
      { headers: headers },
    );

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    const images = await response.json();

    if (requestNumber !== searchNumber) {
      return;
    }

    if (images.length === 0 && !append) {
      gallery.innerHTML =
        '<p class="loading">No photos available for this breed.</p>';
      return;
    }

    if (!append) {
      gallery.innerHTML = "";
    }

    images.forEach((cat) => {
      const imageCard = document.createElement("div");

      imageCard.className = "breed-card";

      imageCard.innerHTML = `
                <img src="${cat.url}" alt="Cat breed photo" loading="lazy">

                <div class="breed-card-content">
                    <span>BREED COLLECTION</span>
                    <h3>${selectedBreed ? selectedBreed.name : "Cat Gallery"}</h3>
                    <p>A beautiful photograph from this breed.</p>
                </div>
            `;

      gallery.appendChild(imageCard);
    });

    currentBreedPage++;

    document.getElementById("loadMoreImages").style.display =
      images.length === 10 ? "inline-block" : "none";
  } catch (error) {
    console.error("Breed Images Error:", error);
    showError(gallery, "Unable to load breed photos.");
  }
}

// ========================================
// 11. LOAD MORE PHOTOS
// ========================================

document
  .getElementById("loadMoreImages")
  .addEventListener("click", function () {
    if (selectedBreed) {
      loadBreedImages(selectedBreed.id, true);
    }
  });

// ========================================
// 12. SHOW BREED DETAILS
// ========================================

async function showBreedDetails(breed) {
  selectedBreed = breed;

  const details = document.getElementById("breedDetails");

  details.innerHTML = '<div class="loading">Loading breed information...</div>';

  let image = breed.image ? breed.image.url : "";

  if (!image) {
    try {
      const response = await fetch(
        `${API}/images/search?breed_ids=${breed.id}&limit=10`,
        { headers: headers },
      );

      if (!response.ok) {
        throw new Error("Image request failed");
      }

      const data = await response.json();

      if (data.length > 0) {
        image = data[0].url;
      }
    } catch (error) {
      console.error("Details Image Error:", error);
      image = "https://placehold.co/600x500?text=Cat";
    }
  }

  details.innerHTML = `
        <div class="details-layout">

            <img src="${image}" alt="${breed.name}">

            <div class="details-content">

                <span class="eyebrow">BREED PROFILE</span>

                <h3>${breed.name}</h3>

                <p>${breed.description || "A wonderful cat breed with its own unique personality."}</p>

                <div class="fact-grid">

                    <div class="fact">
                        <span>ORIGIN</span>
                        <strong>${breed.origin || "Unknown"}</strong>
                    </div>

                    <div class="fact">
                        <span>LIFE SPAN</span>
                        <strong>${breed.life_span || "Unknown"} years</strong>
                    </div>

                    <div class="fact">
                        <span>WEIGHT</span>
                        <strong>${breed.weight?.metric || "Unknown"} kg</strong>
                    </div>

                    <div class="fact">
                        <span>INTELLIGENCE</span>
                        <strong>${breed.intelligence || "Not rated"} / 5</strong>
                    </div>

                </div>

                <p><strong>Temperament:</strong> ${breed.temperament || "Not available"}</p>

                ${
                  breed.wikipedia_url
                    ? `<a href="${breed.wikipedia_url}" target="_blank" rel="noopener noreferrer">Read more about this breed ↗</a>`
                    : ""
                }

                <button class="dark-button" id="viewPhotosBtn">
                    View Breed Photos ↗
                </button>

            </div>
        </div>
    `;

  document
    .getElementById("viewPhotosBtn")
    .addEventListener("click", function () {
      document.getElementById("explore").scrollIntoView({
        behavior: "smooth",
      });

      loadBreedImages(breed.id);
    });
}

// ========================================
// 13. LOAD COMPARISON OPTIONS
// ========================================

function loadComparisonOptions() {
  const first = document.getElementById("breedOne");
  const second = document.getElementById("breedTwo");

  first.innerHTML = '<option value="">Select a breed</option>';
  second.innerHTML = '<option value="">Select a breed</option>';

  breeds.forEach((breed) => {
    const optionOne = document.createElement("option");
    const optionTwo = document.createElement("option");

    optionOne.value = breed.id;
    optionOne.textContent = breed.name;

    optionTwo.value = breed.id;
    optionTwo.textContent = breed.name;

    first.appendChild(optionOne);
    second.appendChild(optionTwo);
  });
}

// ========================================
// 14. COMPARE TWO BREEDS
// ========================================

async function compareBreeds() {
  const firstId = document.getElementById("breedOne").value;
  const secondId = document.getElementById("breedTwo").value;

  const result = document.getElementById("comparisonResult");

  if (!firstId || !secondId) {
    result.innerHTML = "<p>Please select both cat breeds first.</p>";
    return;
  }

  if (firstId === secondId) {
    result.innerHTML = "<p>Please select two different breeds.</p>";
    return;
  }

  const firstBreed = breeds.find((breed) => breed.id === firstId);
  const secondBreed = breeds.find((breed) => breed.id === secondId);

  result.innerHTML = '<p class="loading">Comparing your selected breeds...</p>';

  async function getBreedImage(breed) {
    if (breed.image?.url) {
      return breed.image.url;
    }

    try {
      const response = await fetch(
        `${API}/images/search?breed_ids=${breed.id}&limit=1`,
        { headers: headers },
      );

      if (!response.ok) {
        throw new Error("Image request failed");
      }

      const data = await response.json();

      return data.length
        ? data[0].url
        : "https://placehold.co/500x300?text=Cat";
    } catch (error) {
      console.error("Comparison Image Error:", error);
      return "https://placehold.co/500x300?text=Cat";
    }
  }

  const firstImage = await getBreedImage(firstBreed);
  const secondImage = await getBreedImage(secondBreed);

  function createCompareCard(breed, image) {
    return `
            <div class="compare-card">

                <img src="${image}" alt="${breed.name}">

                <div class="compare-card-content">

                    <h3>${breed.name}</h3>

                    <p><strong>Origin:</strong> ${breed.origin || "Unknown"}</p>

                    <p><strong>Life Span:</strong> ${breed.life_span || "Unknown"} years</p>

                    <p><strong>Weight:</strong> ${breed.weight?.metric || "Unknown"} kg</p>

                    <p><strong>Intelligence:</strong> ${breed.intelligence || "Not rated"} / 5</p>

                    <p><strong>Temperament:</strong> ${breed.temperament || "Not available"}</p>

                </div>
            </div>
        `;
  }

  result.innerHTML =
    createCompareCard(firstBreed, firstImage) +
    createCompareCard(secondBreed, secondImage);
}

// ========================================
// 15. CAT OF THE DAY
// ========================================

function showSpotlight() {
  if (breeds.length === 0) {
    return;
  }

  const randomIndex = Math.floor(Math.random() * breeds.length);
  const breed = breeds[randomIndex];

  const image = document.getElementById("spotlightImage");

  document.getElementById("spotlightName").textContent = breed.name;

  document.getElementById("spotlightDescription").textContent =
    breed.description || breed.temperament || "Discover this wonderful breed.";

  image.src = "";

  if (breed.image?.url) {
    image.src = breed.image.url;
  } else {
    fetch(`${API}/images/search?breed_ids=${breed.id}&limit=1`, {
      headers: headers,
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Spotlight image request failed");
        }

        return response.json();
      })
      .then((data) => {
        if (data.length > 0) {
          image.src = data[0].url;
        }
      })
      .catch((error) => {
        console.error("Spotlight Error:", error);
      });
  }
}

// ========================================
// 16. BUTTON EVENTS
// ========================================

document.getElementById("newCatBtn").addEventListener("click", getCat);

document.getElementById("anotherCatBtn").addEventListener("click", getCat);

document.getElementById("compareBtn").addEventListener("click", compareBreeds);

document
  .getElementById("spotlightBtn")
  .addEventListener("click", showSpotlight);

// ========================================
// 17. START THE WEBSITE
// ========================================

getCat();
loadBreeds();
loadHeroCats();
