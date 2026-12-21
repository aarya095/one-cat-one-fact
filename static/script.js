
const btn = document.getElementById("cat-btn");
const buttonText = document.getElementById("button-text");

const card = document.getElementById("card");
const catImg = document.getElementById("cat-img");
const fact = document.getElementById("fact");

const loadingState = document.getElementById("loading-state");
const imageWrapper = document.getElementById("image-wrapper");
const factSection = document.getElementById("fact-section");
const errorState = document.getElementById("error-state");


// =========================================
// 1. Random background themes
// =========================================

const backgrounds = [
    "linear-gradient(135deg, #b7a8f0, #e2b9df, #f4c6d8)",
    "linear-gradient(135deg, #a8c5f0, #c7b5ed, #e8c6ed)",
    "linear-gradient(135deg, #a8d8c8, #b9d9e8, #d9c6f0)",
    "linear-gradient(135deg, #f5b9c8, #e8b9df, #c9b9f2)",
    "linear-gradient(135deg, #f4c49b, #f2b9bb, #e6c5e9)",
    "linear-gradient(135deg, #b9c9f2, #d1c4f0, #f1c7dd)"
];

function changeBackground() {
    const randomIndex = Math.floor(
        Math.random() * backgrounds.length
    );

    document.body.style.background = backgrounds[randomIndex];
}


// =========================================
// 2. UI state management
// =========================================

function showLoading() {
    card.classList.remove("hidden");

    loadingState.classList.remove("hidden");

    imageWrapper.classList.add("hidden");
    factSection.classList.add("hidden");
    errorState.classList.add("hidden");

    catImg.classList.remove("loaded");

    btn.disabled = true;
    buttonText.innerText = "Finding a cat...";
}


function showError() {
    loadingState.classList.add("hidden");

    imageWrapper.classList.add("hidden");
    factSection.classList.add("hidden");

    errorState.classList.remove("hidden");

    buttonText.innerText = "Try again 😺";
}


function showCat() {
    loadingState.classList.add("hidden");

    imageWrapper.classList.remove("hidden");
    factSection.classList.remove("hidden");

    errorState.classList.add("hidden");

    buttonText.innerText = "Another one! 😺";
}


// =========================================
// 3. Load an image
// =========================================

function loadImage(url) {
    return new Promise((resolve, reject) => {

        const imageUrl = new URL(url);

        // Prevent browser caching of previously fetched images.
        imageUrl.searchParams.set("t", Date.now());

        // Reset the image before loading another one.
        catImg.classList.remove("loaded");
        catImg.removeAttribute("src");

        catImg.onload = () => {
            resolve();
        };

        catImg.onerror = () => {
            reject(new Error("Unable to load cat image."));
        };

        // Prevent an indefinitely stuck loading state.
        const timeout = setTimeout(() => {
            reject(new Error("Cat image loading timed out."));
        }, 15000);

        // Clean up the timeout after either outcome.
        catImg.onload = () => {
            clearTimeout(timeout);
            resolve();
        };

        catImg.onerror = () => {
            clearTimeout(timeout);
            reject(new Error("Unable to load cat image."));
        };

        catImg.src = imageUrl.toString();
    });
}


// =========================================
// 4. Fetch cat and fact
// =========================================

async function fetchCat() {

    showLoading();
    changeBackground();

    try {

        const response = await fetch("/random-cat");

        if (!response.ok) {
            throw new Error("Failed to fetch cat data.");
        }

        const data = await response.json();

        if (!data.image || !data.fact) {
            throw new Error("Incomplete cat data received.");
        }

        // Load the image before revealing the card.
        await loadImage(data.image);

        // Display the fact.
        fact.innerText = data.fact;

        // Restart image entrance animation.
        void catImg.offsetWidth;
        catImg.classList.add("loaded");

        showCat();

    } catch (error) {

        console.error("Cat fetching error:", error);

        showError();

    } finally {

        btn.disabled = false;

    }
}


// =========================================
// 5. Button interaction
// =========================================

btn.addEventListener("click", fetchCat);
