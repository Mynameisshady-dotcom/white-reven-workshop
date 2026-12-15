
const cards = document.querySelectorAll(".wallpaper-card");
const filters = document.querySelectorAll(".filter");
const search = document.getElementById("search");

let activeFilter = "all";

// SEARCH AND CATEGORY FILTERS
function updateGallery() {
  const term = search.value.toLowerCase();

  cards.forEach(card => {
    const categories = card.dataset.category || "";
    const name = card.dataset.name || "";

    const matchesFilter =
      activeFilter === "all" ||
      categories.includes(activeFilter);

    const matchesSearch =
      name.includes(term) ||
      categories.includes(term);

    card.style.display =
      matchesFilter && matchesSearch ? "" : "none";
  });
}

// FILTER BUTTONS
filters.forEach(button => {
  button.addEventListener("click", () => {
    filters.forEach(item => {
      item.classList.remove("active");
    });

    button.classList.add("active");
    activeFilter = button.dataset.filter;

    updateGallery();
  });
});

// SEARCH INPUT
if (search) {
  search.addEventListener("input", updateGallery);
}

// PNG AND JPG DOWNLOAD SYSTEM

document.querySelectorAll(".download").forEach(original => {

  const card = original.closest(".wallpaper-card");
  const img = card.querySelector("img");

  const options = document.createElement("div");
  options.className = "download-options";

  original.replaceWith(options);

  ["PNG", "JPG"].forEach(format => {

    const button = document.createElement("button");
    button.className = "download";
    button.textContent = format + " ↗";
    button.type = "button";

    options.appendChild(button);

    button.addEventListener("click", async () => {

      try {
        if (!img.complete || !img.naturalWidth) {
          await new Promise((resolve, reject) => {
            img.onload = resolve;
            img.onerror = reject;
          });
        }

        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;

        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0);

        const isPNG = format === "PNG";

        const blob = await new Promise(resolve => {
          canvas.toBlob(
            resolve,
            isPNG ? "image/png" : "image/jpeg",
            0.92
          );
        });

        if (!blob) throw new Error("Conversion failed");

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        const name = (card.dataset.name || "wallpaper")
          .replace(/[^a-z0-9]+/gi, "-");

        link.href = url;
        link.download = name + (isPNG ? ".png" : ".jpg");

        document.body.appendChild(link);
        link.click();
        link.remove();

        setTimeout(() => URL.revokeObjectURL(url), 5000);

      } catch (error) {
        alert("Download failed. Please try again.");
      }

    });

  });

});