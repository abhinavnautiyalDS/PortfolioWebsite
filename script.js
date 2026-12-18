document.documentElement.classList.add("js-motion");

document.addEventListener("DOMContentLoaded", () => {
  const ambientAudio = document.getElementById("ambient-audio");
  if (ambientAudio) {
    ambientAudio.volume = 0.01;
    ambientAudio.loop = true;
    ambientAudio.muted = false;
    ambientAudio.playsInline = true;

    // Keep the native player available as a reliable manual-play fallback.
    ambientAudio.addEventListener("loadedmetadata", () => {
      ambientAudio.volume = 0.01;
    });
    ambientAudio.addEventListener("play", () => {
      ambientAudio.volume = 0.01;
    });

    // Attempt autoplay; browsers that block it can still be started with the
    // visible native Play control.
    const autoplayAttempt = ambientAudio.play();
    if (autoplayAttempt && typeof autoplayAttempt.catch === "function") {
      autoplayAttempt.catch(() => {
        // Expected on browsers that require a user gesture.
      });
    }
  }

  const menuToggle = document.getElementById("menu-toggle");
  const navLinks = document.getElementById("nav-links");

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
      menuToggle.innerHTML = isOpen
        ? '<i class="fa-solid fa-xmark" aria-hidden="true"></i>'
        : '<i class="fa-solid fa-bars" aria-hidden="true"></i>';
    });
    navLinks.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation");
      menuToggle.innerHTML = '<i class="fa-solid fa-bars" aria-hidden="true"></i>';
    }));
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && navLinks.classList.contains("open")) {
        navLinks.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Open navigation");
        menuToggle.focus();
      }
    });
  }

  const filterButtons = [...document.querySelectorAll(".filter-button")];
  const cards = [...document.querySelectorAll(".project-card")];
  const count = document.getElementById("filter-count");
  const projectToggle = document.getElementById("projects-toggle");
  let projectsExpanded = false;
  let activeFilter = null;

  function applyFilter() {
    let visible = 0;
    cards.forEach(card => {
      const isExtra = card.classList.contains("archive-extra");
      const show = activeFilter
        ? card.dataset.category === activeFilter
        : (!isExtra || projectsExpanded);
      card.hidden = !show;
      if (show) visible++;
    });
    filterButtons.forEach(button => {
      const active = button.dataset.filter === activeFilter;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    if (count) count.textContent = String(visible).padStart(2, "0") + (visible === 1 ? " project" : " projects");
    if (projectToggle) {
      projectToggle.hidden = Boolean(activeFilter);
      projectToggle.setAttribute("aria-expanded", String(projectsExpanded));
      projectToggle.innerHTML = projectsExpanded ? 'Show fewer <span aria-hidden="true">−</span>' : 'Others <span aria-hidden="true">＋</span>';
    }
  }

  filterButtons.forEach(button => button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    projectsExpanded = false;
    applyFilter();
  }));
  if (projectToggle) projectToggle.addEventListener("click", () => {
    projectsExpanded = !projectsExpanded;
    applyFilter();
  });
  applyFilter();

  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -24px 0px" });
    revealItems.forEach(item => observer.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add("visible"));
  }
});
