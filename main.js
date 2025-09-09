let galleryData = null;
let windowWidth = null;

// Simple scroll animation
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = 1;
        entry.target.style.transform = "translateY(0)";
      }
    });
  },
  {
    threshold: 0.1,
  }
);

// Initial Element Animation on Scroll Up
document.querySelectorAll(".section").forEach((section) => {
  section.style.opacity = 0;
  section.style.transform = "translateY(50px)";
  section.style.transition = "all 0.6s ease";
  observer.observe(section);
});

// Form Processing
document.getElementById("contactForm").addEventListener("submit", function (e) {
  // Prevent page reload
  e.preventDefault();

  const form = e.target;
  const formData = new FormData(form);
  const messageEl = document.getElementById("formMessage");

  fetch("send_form.php", {
    method: "POST",
    body: formData,
  })
    .then((response) => response.text())
    .then((responseText) => {
      messageEl.textContent = responseText;
      messageEl.style.color = "green";
      // Optional: Clear the form
      form.reset();
    })
    .catch((error) => {
      messageEl.textContent = "Oops! Something went wrong.";
      messageEl.style.color = "red";
    });
});

// Get JSON: SERVER REQUIRED!
async function fetchData() {
  try {
    const response = await fetch("gallery.json");
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching the JSON file:", error);
  }
}

// Fetch Gallery Data and Create the Slider (Travel Gallery)
document.addEventListener("DOMContentLoaded", async () => {
  galleryData = await fetchData();
  const gallery = document.querySelector("#gallery");
  const wrapper = document.createElement("div");
  wrapper.setAttribute("class", "wrapper");

  for (let i = 0; i < galleryData.length; i++) {
    const divTag = document.createElement("div");
    divTag.setAttribute("class", "item");
    const imgTag = document.createElement("img");
    imgTag.setAttribute("src", galleryData[i].url);
    imgTag.setAttribute("alt", galleryData[i].alt);
    imgTag.setAttribute("data-num", galleryData[i].num);
    divTag.appendChild(imgTag);
    wrapper.appendChild(divTag);
  }

  gallery.appendChild(wrapper);
  applyGalleryImageryListeners();
});

// Click Events for Slider Imagery
function applyGalleryImageryListeners() {
  const pics = document.querySelectorAll(".item img");
  const picsArray = Array.from(pics);

  for (let i = 0; i < picsArray.length; i++) {
    picsArray[i].addEventListener("click", enlargeImage);
  }
}

// Create & Open Lightbox of Imagery
function enlargeImage(event) {
  windowWidth = window.innerWidth;
  const imgNum = event.target.dataset.num;
  const transparentBG = document.createElement("div");
  const closeBtn = document.createElement("div");
  const galleryWrapper = document.createElement("div");
  const imgWrapper = document.createElement("div");
  const mainimg = document.createElement("img");
  const imgTitle = document.createElement("p");
  const previousBtn = document.createElement("div");
  const nextBtn = document.createElement("div");
  const description = document.createElement("p");

  // Set Gallery Attributes
  imgTitle.innerText = galleryData[imgNum].title;
  imgTitle.setAttribute("class", "img-title");
  imgWrapper.setAttribute("class", "imgWrapper");
  mainimg.setAttribute("class", "mainImg");
  mainimg.setAttribute("data-num", galleryData[imgNum].num);
  galleryWrapper.setAttribute("class", "gallery-wrapper");
  transparentBG.setAttribute("class", "transparent-bg");
  closeBtn.setAttribute("class", "close-btn");
  closeBtn.innerHTML = "&#x2715;";
  mainimg.setAttribute("src", galleryData[imgNum].url);
  previousBtn.setAttribute("class", "previous btnNavigation");
  nextBtn.setAttribute("class", "next btnNavigation");
  previousBtn.setAttribute("data-type", "previous");
  nextBtn.setAttribute("data-type", "next");
  description.setAttribute("class", "description");
  description.innerText = galleryData[imgNum].description;
  // console.log(description);

  // Add Elements to the DOM
  imgWrapper.appendChild(mainimg);
  imgWrapper.appendChild(description);
  galleryWrapper.appendChild(imgTitle);
  galleryWrapper.appendChild(imgWrapper);
  galleryWrapper.appendChild(previousBtn);
  galleryWrapper.appendChild(nextBtn);
  transparentBG.appendChild(galleryWrapper);
  transparentBG.appendChild(closeBtn);
  document.body.appendChild(transparentBG);
  document.body.style.overflow = "hidden";

  // Listen for Close Button Click Event
  transparentBG.addEventListener("click", closeEnlargedImages);
  window.addEventListener("resize", windowResizeHandler);
  previousBtn.addEventListener("click", btnNavigation);
  nextBtn.addEventListener("click", btnNavigation);
  setBtnValues();

  // Right & Left Keyboard Events for Modal
  document.addEventListener("keydown", function (e) {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;

    const currentImg = document.querySelector(".mainImg");
    let imgNum = Number(currentImg.dataset.num);

    if (e.key === "ArrowLeft") {
      imgNum = imgNum > 0 ? imgNum - 1 : galleryData.length - 1;
    } else {
      imgNum = imgNum >= galleryData.length - 1 ? 0 : imgNum + 1;
    }

    currentImg.dataset.num = imgNum;
    currentImg.src = galleryData[imgNum].url;
    imgTitle.innerText = galleryData[imgNum].title;
    description.innerText = galleryData[imgNum].description;
  });
}

// Window Resize Event
function windowResizeHandler() {
  windowWidth = window.innerWidth;
  setBtnValues();
  closeEnlargedImages();
}

// Set Button Values
function setBtnValues() {
  const previousBtn = document.querySelector(".previous");
  const nextBtn = document.querySelector(".next");
  if (915 > windowWidth && previousBtn && nextBtn) {
    previousBtn.innerText = "previous";
    nextBtn.innerText = "next";
  }

  if (windowWidth > 915 && previousBtn && nextBtn) {
    previousBtn.innerText = "";
    nextBtn.innerText = "";
  }
}

// Gallery Next & Previous Buttons
function btnNavigation(event) {
  const type = event.target.dataset.type;
  const description = document.querySelector(".description");
  const currentImg = document.querySelector(".mainImg");
  const imgTitle = document.querySelector(".gallery-wrapper > p");
  let imgNum = currentImg.dataset.num;

  if (type === "next") {
    imgNum >= galleryData.length - 1 ? (imgNum = 0) : imgNum++;
  }

  if (type === "previous") {
    imgNum > 0 ? imgNum-- : (imgNum = galleryData.length - 1);
  }

  currentImg.dataset.num = imgNum;
  imgTitle.innerText = galleryData[imgNum].title;
  currentImg.src = galleryData[imgNum].url;
  description.innerText = galleryData[imgNum].description;
}

// Destroy Lightbox on Close via Any Click Other than Main Image, Next & Previous Btns, or Image Title
// Fired on Resize Window Event Too
function closeEnlargedImages(event) {
  if (
    (event &&
      !event.target.classList.contains("btnNavigation") &&
      !event.target.classList.contains("mainImg") &&
      !event.target.classList.contains("img-title")) ||
    !event
  ) {
    document.querySelector(".transparent-bg") ? document.querySelector(".transparent-bg").remove() : null;
    document.body.removeAttribute("style");
  }
}

// Listen for Escape Key to Close Lightbox, IF... Lightbox is Open
document.addEventListener("keydown", function (event) {
  const transparentBG = document.querySelector(".transparent-bg");
  if (event.key === "Escape" && transparentBG) {
    closeEnlargedImages();
  }
});
