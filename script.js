(() => {
  "use strict";
  const config = window.ART_COLLECTION_CONFIG || { artworks: [], contactEmail: "" };
  const artworks = Array.isArray(config.artworks) ? config.artworks : [];
  const grid = document.getElementById("artwork-grid");
  const count = document.getElementById("work-count");
  const search = document.getElementById("search-input");
  const dialog = document.getElementById("artwork-dialog");
  const dialogContent = document.getElementById("dialog-content");
  const artworkSelect = document.getElementById("artwork");
  const form = document.getElementById("enquiry-form");
  const formStatus = document.getElementById("form-status");
  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
  const styles = {
    olive: ["#c8c0aa", "#66705a", "#c77d56", "#e7d9bc"],
    terracotta: ["#d5bba2", "#9d5943", "#d5a56c", "#eee1c9"],
    blue: ["#c6cbd0", "#435e70", "#b5a18c", "#e5ded0"],
    neutral: ["#d8d0c0", "#8c806e", "#b9a99b", "#eee7db"],
    green: ["#c7c7ac", "#5e7055", "#bd936b", "#e8dfc7"],
    plum: ["#d1c4c2", "#6d5369", "#c3a078", "#eee0ce"]
  };
  function placeholderArt(styleName, label) {
    const c = styles[styleName] || styles.olive;
    return `<div class="placeholder-art" style="background:${c[0]}" role="img" aria-label="${esc(label || "Sample artwork placeholder")}">
      <span class="placeholder-tag">SAMPLE PLACEHOLDER</span>
      <div class="abstract-shape" style="width:65%;height:75%;left:-8%;bottom:-18%;background:${c[1]};transform:rotate(30deg)"></div>
      <div class="abstract-shape" style="width:55%;height:76%;right:-5%;top:-15%;background:${c[2]};transform:rotate(-28deg)"></div>
      <div class="abstract-shape" style="width:43%;height:50%;left:31%;top:25%;background:${c[3]};transform:rotate(20deg)"></div>
      <div class="abstract-line" style="background:${c[3]}"></div>
    </div>`;
  }
  function artVisual(art, className = "") {
    if (art.image && art.image.trim()) {
      return `<img class="${className}" src="${esc(art.image)}" alt="${esc(art.imageAlt || art.title)}" loading="lazy">`;
    }
    return placeholderArt(art.placeholderStyle, art.imageAlt);
  }
  function visibleArtworks() {
    const term = (search.value || "").trim().toLowerCase();
    return artworks.filter(art => [art.title, art.artist, art.medium, art.description].join(" ").toLowerCase().includes(term));
  }
  function renderGrid() {
    const visible = visibleArtworks();
    count.textContent = `${visible.length} ${visible.length === 1 ? "work" : "works"}`;
    if (!visible.length) {
      grid.innerHTML = '<p class="empty-state">No works match that search. Try another title or medium.</p>';
      return;
    }
    grid.innerHTML = visible.map((art, i) => `
      <article class="art-card" tabindex="0" role="button" data-art-id="${esc(art.id)}" aria-label="View details for ${esc(art.title)}">
        <div class="art-thumb">
          <span class="card-number">${String(i + 1).padStart(2, "0")} / ${String(visible.length).padStart(2, "0")}</span>
          ${artVisual(art)}
        </div>
        <div class="card-info">
          <div>
            <h3 class="card-title">${esc(art.title)}</h3>
            <p class="card-meta">${esc(art.artist)}<br>${esc(art.medium)}</p>
          </div>
          <div>
            <div class="card-price">Price upon request</div>
            <span class="card-arrow" aria-hidden="true">↗</span>
          </div>
        </div>
      </article>`).join("");
  }
  function openArtwork(id) {
    const art = artworks.find(item => item.id === id);
    if (!art) return;
    const image = art.image && art.image.trim()
      ? `<img src="${esc(art.image)}" alt="${esc(art.imageAlt || art.title)}">`
      : placeholderArt(art.placeholderStyle, art.imageAlt);
    dialogContent.innerHTML = `
      <div class="dialog-layout">
        <div class="dialog-image">${image}</div>
        <div class="dialog-details">
          <p class="eyebrow">THE TEAGAN COLLECTION · ${esc(art.id)}</p>
          <h2 id="dialog-title">${esc(art.title)}</h2>
          <p>${esc(art.artist)}</p>
          <div class="dialog-price">Price upon request</div>
          <p>${esc(art.description)}</p>
          <div class="dialog-facts">
            <div class="dialog-fact"><span>Year</span><span>${esc(art.year || "Not specified")}</span></div>
            <div class="dialog-fact"><span>Medium</span><span>${esc(art.medium || "Not specified")}</span></div>
            <div class="dialog-fact"><span>Dimensions</span><span>${esc(art.dimensions || "Not specified")}</span></div>
            <div class="dialog-fact"><span>Availability</span><span>${esc(art.availability || "Please enquire")}</span></div>
          </div>
          <p class="dialog-notice">Availability, final price, shipping, and sale terms are confirmed directly. Please ask for any additional photographs or condition details you need.</p>
          <button class="button button-dark" type="button" data-enquire-id="${esc(art.id)}">Enquire about this work <span aria-hidden="true">↗</span></button>
        </div>
      </div>`;
    if (artworkSelect) artworkSelect.value = art.id;
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
  }
  artworks.forEach(art => {
    if (!artworkSelect) return;
    const option = document.createElement("option");
    option.value = art.id;
    option.textContent = `${art.title} — ${art.artist}`;
    artworkSelect.appendChild(option);
  });
  grid.addEventListener("click", (event) => {
    const card = event.target.closest("[data-art-id]");
    if (card) openArtwork(card.dataset.artId);
  });
  grid.addEventListener("keydown", (event) => {
    const card = event.target.closest("[data-art-id]");
    if (card && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      openArtwork(card.dataset.artId);
    }
  });
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog || event.target.closest(".dialog-close")) dialog.close();
    const button = event.target.closest("[data-enquire-id]");
    if (button) {
      if (artworkSelect) artworkSelect.value = button.dataset.enquireId;
      dialog.close();
      document.getElementById("contact").scrollIntoView({ behavior: "smooth" });
      document.getElementById("message").focus({ preventScroll: true });
      const art = artworks.find(item => item.id === button.dataset.enquireId);
      if (art && !document.getElementById("message").value.trim()) {
        document.getElementById("message").value = `Hello, I'm interested in ${art.title} by ${art.artist}. Could you please share more details?`;
      }
    }
  });
  search.addEventListener("input", renderGrid);

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const submit = form.querySelector("button[type=submit]");
  if (submit.disabled) return;
  submit.disabled = true;
  formStatus.textContent = "Sending your enquiry...";

  const data = new FormData(form);
  const art = artworks.find(
    item => item.id === data.get("artwork")
  );

  data.set(
    "artwork",
    art ? `${art.title} — ${art.artist} (${art.id})` : "General enquiry"
  );

  try {
    const response = await fetch(
      form.action,
      {
        method: "POST",
        body: data,
        headers: {
          Accept: "application/json"
        }
      }
    );

    if (response.ok) {
      formStatus.textContent =
        "Thank you! Your enquiry has been submitted successfully.";
      form.reset();
    } else {
      const result = await response.json().catch(() => ({}));
      formStatus.textContent =
        result.errors?.map(error => error.message).join(" ") ||
        "We couldn't send your enquiry. Please try again.";
    }
  } catch (error) {
    formStatus.textContent =
      "Connection error. Please try again or use the direct email link in the form.";
  } finally {
    submit.disabled = false;
  }
});

  const menuButton = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".site-header nav");
  menuButton.addEventListener("click", () => {
    const open = menuButton.getAttribute("aria-expanded") !== "true";
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.textContent = open ? "Close" : "Menu";
    nav.classList.toggle("is-open", open);
  });
  nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
    nav.classList.remove("is-open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.textContent = "Menu";
  }));
  document.getElementById("year").textContent = new Date().getFullYear();
  renderGrid();
})();
