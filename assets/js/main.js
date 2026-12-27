/* =========================================================
   CookieCrave — Shared Interactive Behavior
   Handles Likes, Categories, Carousel, Checklists, Search,
   Pagination, Forms, Share & Print, and Query State
   ========================================================= */

(function () {
  "use strict";

  const STORAGE_LIKES_KEY = "cookiecrave_likes_v1";

  function showToast(message) {
    let toast = document.getElementById("flToast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "flToast";
      toast.className = "fl-toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
      toast.classList.remove("show");
    }, 2800);
  }

  function loadLikes() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_LIKES_KEY) || "null");
      if (saved && typeof saved === "object") return saved;
    } catch (_) {}
    const defaults = {};
    if (window.COOKIE_DATA) {
      window.COOKIE_DATA.recipes.forEach((r) => {
        defaults[r.slug] = !!r.liked;
      });
    }
    return defaults;
  }

  function saveLikes(likesMap) {
    try {
      localStorage.setItem(STORAGE_LIKES_KEY, JSON.stringify(likesMap));
    } catch (_) {}
  }

  function initHeartButtons() {
    const likes = loadLikes();
    document.querySelectorAll("[data-like-slug]").forEach((btn) => {
      const slug = btn.getAttribute("data-like-slug");
      if (likes[slug]) {
        btn.classList.add("is-liked");
        btn.setAttribute("aria-pressed", "true");
      } else {
        btn.classList.remove("is-liked");
        btn.setAttribute("aria-pressed", "false");
      }

      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const next = !btn.classList.contains("is-liked");
        likes[slug] = next;
        saveLikes(likes);
        document.querySelectorAll(`[data-like-slug="${slug}"]`).forEach((b) => {
          b.classList.toggle("is-liked", next);
          b.setAttribute("aria-pressed", String(next));
          b.classList.add("pop");
          setTimeout(() => b.classList.remove("pop"), 220);
        });
        showToast(next ? "Saved to your favorite cookies" : "Removed from favorites");
      });
    });
  }

  function initNewsletterForms() {
    document.querySelectorAll(".fl-sub-form").forEach((form) => {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const input = form.querySelector('input[type="email"]');
        const feedback = form.parentElement.querySelector(".fl-form-feedback");
        const email = (input ? input.value : "").trim();
        const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

        if (!valid) {
          if (feedback) {
            feedback.textContent = "Please enter a valid email address.";
            feedback.style.color = "#c93b2b";
          }
          if (input) input.focus();
          return;
        }

        if (feedback) {
          feedback.textContent = `Subscribed! Fresh cookie recipes will arrive at ${email}.`;
          feedback.style.color = "#1d483b";
        }
        if (input) input.value = "";
        showToast("Thanks for subscribing to CookieCrave!");
      });
    });
  }

  function initHeroCarousel() {
    const heroCard = document.getElementById("heroCarousel");
    if (!heroCard || !window.COOKIE_DATA) return;

    const slides = window.COOKIE_DATA.featuredSlides;
    let current = 0;

    const badgeEl = document.getElementById("heroBadgeText");
    const titleEl = document.getElementById("heroTitle");
    const descEl = document.getElementById("heroDesc");
    const timeEl = document.getElementById("heroTime");
    const catEl = document.getElementById("heroCategory");
    const authorEl = document.getElementById("heroAuthor");
    const dateEl = document.getElementById("heroDate");
    const avatarEl = document.getElementById("heroAvatar");
    const imgEl = document.getElementById("heroImage");
    const ctaEl = document.getElementById("heroCtaLink");
    const dots = document.querySelectorAll(".fl-hero-dot");

    function renderSlide(idx) {
      current = (idx + slides.length) % slides.length;
      const s = slides[current];
      if (badgeEl) badgeEl.textContent = s.badge;
      if (titleEl) titleEl.textContent = s.title;
      if (descEl) descEl.textContent = s.description;
      if (timeEl) timeEl.textContent = s.time;
      if (catEl) catEl.textContent = s.category;
      if (authorEl) authorEl.textContent = s.author;
      if (dateEl) dateEl.textContent = s.date;
      if (avatarEl) avatarEl.src = s.authorAvatar;
      if (imgEl) {
        imgEl.src = s.image;
        imgEl.alt = s.title;
      }
      if (ctaEl) ctaEl.href = `recipe-details.html?recipe=${encodeURIComponent(s.slug)}`;
      dots.forEach((d, i) => d.classList.toggle("active", i === current));
    }

    document.getElementById("heroPrevBtn")?.addEventListener("click", () => renderSlide(current - 1));
    document.getElementById("heroNextBtn")?.addEventListener("click", () => renderSlide(current + 1));
    dots.forEach((dot, i) => {
      dot.addEventListener("click", () => renderSlide(i));
    });
  }

  function initCategoryFiltering() {
    const catBtns = document.querySelectorAll("[data-category-filter]");
    const viewAllBtn = document.getElementById("viewAllCategoriesBtn");
    const recipeCols = document.querySelectorAll("[data-recipe-group]");
    const filterPill = document.getElementById("recipeFilterStatus");
    const filterLabel = document.getElementById("recipeFilterLabel");
    const clearFilterBtn = document.getElementById("clearRecipeFilter");
    if (!catBtns.length || !recipeCols.length) return;

    function applyFilter(cat) {
      catBtns.forEach((b) => {
        b.classList.toggle("active", cat !== "ALL" && b.getAttribute("data-category-filter") === cat);
      });

      let visibleCount = 0;
      recipeCols.forEach((col) => {
        const group = col.getAttribute("data-recipe-group");
        const isAd = col.hasAttribute("data-recipe-ad");
        const match = cat === "ALL" || (isAd ? cat === "ALL" : group === cat);
        col.classList.toggle("d-none", !match);
        if (match && !isAd) visibleCount++;
      });

      if (filterPill && filterLabel) {
        if (cat === "ALL") {
          filterPill.classList.add("d-none");
        } else {
          filterPill.classList.remove("d-none");
          filterLabel.textContent = `Showing ${visibleCount} ${cat} cookie recipe${visibleCount === 1 ? "" : "s"}`;
        }
      }
    }

    catBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-category-filter");
        const isAlready = btn.classList.contains("active");
        applyFilter(isAlready ? "ALL" : target);
        document.getElementById("recipes")?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    viewAllBtn?.addEventListener("click", () => {
      applyFilter("ALL");
      showToast("Showing all cookie categories");
      document.getElementById("recipes")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    clearFilterBtn?.addEventListener("click", () => applyFilter("ALL"));
  }

  function initInstagramInteractions() {
    document.querySelectorAll(".fl-ig-card").forEach((card) => {
      const likeBtn = card.querySelector(".fl-ig-like-btn");
      const saveBtn = card.querySelector(".fl-ig-save-btn");
      const likesText = card.querySelector(".fl-ig-likes-count");
      let baseLikes = 44686;

      likeBtn?.addEventListener("click", () => {
        const liked = likeBtn.classList.toggle("liked");
        if (likesText) {
          likesText.textContent = (liked ? baseLikes + 1 : baseLikes).toLocaleString();
        }
      });

      saveBtn?.addEventListener("click", () => {
        const saved = saveBtn.classList.toggle("saved");
        saveBtn.style.color = saved ? "#ff7426" : "#262626";
        showToast(saved ? "Instagram post bookmarked" : "Bookmark removed");
      });
    });
  }

  function initRecipeDetailsPage() {
    const titleEl = document.getElementById("recipeDetailTitle");
    if (!titleEl) return;

    // Populate from ?recipe= query param if present
    const params = new URLSearchParams(window.location.search);
    const slug = params.get("recipe");
    if (slug && window.COOKIE_DATA) {
      const found = window.COOKIE_DATA.recipes.find((r) => r.slug === slug);
      if (found) {
        titleEl.textContent = found.title;
        document.title = `${found.title} — CookieCrave.`;
        const introEl = document.getElementById("recipeDetailIntro");
        if (introEl && found.description) introEl.textContent = found.description;
        const heroImg = document.getElementById("recipeDetailImage");
        if (heroImg) {
          heroImg.src = found.image;
          heroImg.alt = found.title;
        }
        const prep = document.getElementById("recipePrepTime");
        const cook = document.getElementById("recipeCookTime");
        const cat = document.getElementById("recipeDetailCategory");
        const author = document.getElementById("recipeDetailAuthor");
        const date = document.getElementById("recipeDetailDate");
        if (prep) prep.textContent = found.prepTime || found.time;
        if (cook) cook.textContent = found.cookTime || found.time;
        if (cat) cat.textContent = found.category;
        if (author) author.textContent = found.author;
        if (date) date.textContent = found.date;
        const nCal = document.getElementById("nutCalories");
        const nFat = document.getElementById("nutFat");
        const nPro = document.getElementById("nutProtein");
        const nCarb = document.getElementById("nutCarbs");
        const nChol = document.getElementById("nutCholesterol");
        if (nCal) nCal.textContent = found.calories;
        if (nFat) nFat.textContent = found.fat;
        if (nPro) nPro.textContent = found.protein;
        if (nCarb) nCarb.textContent = found.carbs;
        if (nChol) nChol.textContent = found.cholesterol;
        const videoTitle = document.getElementById("recipeVideoModalLabel");
        const videoEl = document.getElementById("recipeWalkthroughVideo");
        if (videoTitle) videoTitle.textContent = `${found.title} — Baking Video`;
        if (videoEl) videoEl.setAttribute("poster", found.image);
      }
    }

    // Ingredient checklists
    document.querySelectorAll(".fl-check-item").forEach((item) => {
      item.addEventListener("click", () => {
        const checked = item.classList.toggle("is-checked");
        item.setAttribute("aria-checked", String(checked));
      });
      item.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          item.click();
        }
      });
    });

    // Cooking steps checklists
    document.querySelectorAll(".fl-step-head").forEach((head) => {
      head.addEventListener("click", () => {
        const row = head.closest(".fl-step-row");
        if (row) row.classList.toggle("is-checked");
      });
    });

    // Print & Share buttons
    document.getElementById("recipePrintBtn")?.addEventListener("click", () => {
      window.print();
    });

    document.getElementById("recipeShareBtn")?.addEventListener("click", () => {
      copyCurrentUrl("Recipe link copied to clipboard!");
    });

    // Playable walkthrough video inside recipe modal
    const videoModal = document.getElementById("recipeVideoModal");
    const walkthroughVideo = document.getElementById("recipeWalkthroughVideo");
    if (videoModal && walkthroughVideo) {
      videoModal.addEventListener("shown.bs.modal", () => {
        walkthroughVideo.currentTime = 0;
        const playPromise = walkthroughVideo.play();
        if (playPromise && typeof playPromise.catch === "function") {
          playPromise.catch(() => {
            walkthroughVideo.muted = true;
            walkthroughVideo.play().catch(() => {});
          });
        }
      });
      videoModal.addEventListener("hidden.bs.modal", () => {
        walkthroughVideo.pause();
        walkthroughVideo.currentTime = 0;
      });
    }
  }

  function initBlogListPage() {
    const listContainer = document.getElementById("blogListContainer");
    if (!listContainer || !window.COOKIE_DATA) return;

    const searchInput = document.getElementById("blogSearchInput");
    const searchForm = document.getElementById("blogSearchForm");
    const paginationBtns = document.querySelectorAll("[data-blog-page]");
    const nextBtn = document.getElementById("blogPageNext");
    const posts = window.COOKIE_DATA.blogPosts;

    let activePage = 1;
    let query = "";

    function renderPosts() {
      const q = query.trim().toLowerCase();
      const filtered = q
        ? posts.filter(
            (p) =>
              p.title.toLowerCase().includes(q) ||
              p.author.toLowerCase().includes(q) ||
              p.excerpt.toLowerCase().includes(q)
          )
        : posts.filter((p) => p.page === activePage || (activePage > 2 && p.page === ((activePage - 1) % 2) + 1));

      if (!filtered.length) {
        listContainer.innerHTML = `
          <div class="p-5 text-center border rounded-4">
            <h3 class="fl-subsec-h3 mb-2">No articles matched "${escapeHtml(query)}"</h3>
            <p class="fl-body mb-3">Try searching for "Chocolate Chip", "Pastry Chef", "Oatmeal", or "Matcha".</p>
            <button type="button" class="fl-btn-sky" id="resetBlogSearch">Show All Articles</button>
          </div>`;
        document.getElementById("resetBlogSearch")?.addEventListener("click", () => {
          query = "";
          if (searchInput) searchInput.value = "";
          renderPosts();
        });
        return;
      }

      listContainer.innerHTML = filtered
        .map(
          (p) => `
          <article class="fl-blog-item">
            <a href="blog-post.html?post=${encodeURIComponent(p.id)}" class="fl-blog-thumb">
              <img src="${p.image}" alt="${escapeHtml(p.title)}" loading="lazy" />
            </a>
            <div class="fl-blog-item-content">
              <h2 class="fl-blog-item-title">
                <a href="blog-post.html?post=${encodeURIComponent(p.id)}">${escapeHtml(p.title)}</a>
              </h2>
              <p class="fl-blog-item-excerpt">${escapeHtml(p.excerpt)}</p>
              <div class="fl-blog-meta">
                <div class="fl-author-block">
                  <img src="${p.avatar}" alt="${escapeHtml(p.author)}" class="fl-author-avatar fl-author-avatar-sm" />
                  <span class="fl-author-name">${escapeHtml(p.author)}</span>
                </div>
                <div class="fl-meta-divider-sm d-none d-sm-block"></div>
                <span class="fl-author-date mt-0">${escapeHtml(p.date)}</span>
              </div>
            </div>
          </article>`
        )
        .join("");
    }

    searchForm?.addEventListener("submit", (e) => {
      e.preventDefault();
      query = searchInput ? searchInput.value : "";
      renderPosts();
    });

    searchInput?.addEventListener("input", () => {
      query = searchInput.value;
      renderPosts();
    });

    paginationBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const val = btn.getAttribute("data-blog-page");
        if (val === "dots") {
          activePage = 3;
        } else {
          activePage = Number(val) || 1;
        }
        query = "";
        if (searchInput) searchInput.value = "";
        paginationBtns.forEach((b) =>
          b.classList.toggle("active", Number(b.getAttribute("data-blog-page")) === activePage)
        );
        renderPosts();
        window.scrollTo({ top: 180, behavior: "smooth" });
      });
    });

    nextBtn?.addEventListener("click", () => {
      activePage = activePage >= 5 ? 1 : activePage + 1;
      paginationBtns.forEach((b) =>
        b.classList.toggle("active", Number(b.getAttribute("data-blog-page")) === activePage)
      );
      renderPosts();
      window.scrollTo({ top: 180, behavior: "smooth" });
    });

    renderPosts();
  }

  function initBlogPostPage() {
    const titleEl = document.getElementById("blogPostTitle");
    if (!titleEl) return;

    const params = new URLSearchParams(window.location.search);
    const id = params.get("post");
    if (id && window.COOKIE_DATA) {
      const post = window.COOKIE_DATA.blogPosts.find((p) => p.id === id);
      if (post) {
        titleEl.textContent = post.title;
        document.title = `${post.title} — CookieCrave.`;
        const excerptEl = document.getElementById("blogPostExcerpt");
        if (excerptEl && post.excerpt) excerptEl.textContent = post.excerpt;
        const img = document.getElementById("blogPostHeroImg");
        if (img) {
          img.src = post.image;
          img.alt = post.title;
        }
        const author = document.getElementById("blogPostAuthor");
        const avatar = document.getElementById("blogPostAvatar");
        const date = document.getElementById("blogPostDate");
        if (author) author.textContent = post.author;
        if (avatar) avatar.src = post.avatar;
        if (date) date.textContent = post.date;
      }
    }

    document.querySelectorAll("[data-share-network]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        const net = btn.getAttribute("data-share-network");
        copyCurrentUrl(`Link ready to share on ${net}!`);
      });
    });
  }

  function initContactForm() {
    const form = document.getElementById("contactForm");
    if (!form) return;

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("contactName")?.value.trim();
      const email = document.getElementById("contactEmail")?.value.trim();
      const subject = document.getElementById("contactSubject")?.value.trim();
      const enquiry = document.getElementById("contactEnquiry")?.value;
      const message = document.getElementById("contactMessage")?.value.trim();
      const status = document.getElementById("contactFormStatus");

      if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || "") || !subject || !message) {
        if (status) {
          status.textContent = "Please fill out your name, a valid email address, subject, and message.";
          status.style.color = "#c93b2b";
        }
        return;
      }

      if (status) {
        status.textContent = `Thank you, ${name}! Your ${enquiry} message has been received. We’ll reply to ${email} soon.`;
        status.style.color = "#1d483b";
      }
      form.reset();
      showToast("Message sent successfully!");
    });
  }

  function copyCurrentUrl(msg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    showToast(msg);
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  document.addEventListener("DOMContentLoaded", () => {
    initHeartButtons();
    initNewsletterForms();
    initHeroCarousel();
    initCategoryFiltering();
    initInstagramInteractions();
    initRecipeDetailsPage();
    initBlogListPage();
    initBlogPostPage();
    initContactForm();
  });
})();
