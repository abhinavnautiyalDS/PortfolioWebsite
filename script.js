document.documentElement.classList.add("js-motion");

document.addEventListener("DOMContentLoaded", () => {
  const ambientAudio = document.getElementById("ambient-audio");
  const soundToggle = document.getElementById("sound-toggle");
  if (ambientAudio) {
    ambientAudio.volume = 0.01;
    ambientAudio.loop = true;
    ambientAudio.playsInline = true;

    const updateSoundButton = (isPlaying) => {
      if (!soundToggle) return;
      soundToggle.setAttribute("aria-pressed", String(isPlaying));
      soundToggle.setAttribute("aria-label", isPlaying ? "Turn background sound off" : "Turn background sound on");
      soundToggle.innerHTML = isPlaying
        ? '<span aria-hidden="true">♫</span> Sound off'
        : '<span aria-hidden="true">♫</span> Sound on';
      soundToggle.classList.toggle("is-playing", isPlaying);
    };

    const tryPlayAmbient = () => {
      const attempt = ambientAudio.play();
      if (attempt && typeof attempt.then === "function") {
        attempt.then(() => updateSoundButton(true)).catch(() => updateSoundButton(false));
      }
    };

    // Autoplay may be blocked on phones; the visible button provides a direct user gesture.
    ambientAudio.load();
    tryPlayAmbient();

    if (soundToggle) {
      soundToggle.addEventListener("click", () => {
        if (ambientAudio.paused) {
          tryPlayAmbient();
        } else {
          ambientAudio.pause();
          updateSoundButton(false);
        }
      });
    }

    ["pointerdown", "touchstart", "click", "keydown"].forEach(type => {
      document.addEventListener(type, () => {
        if (ambientAudio.paused) tryPlayAmbient();
      }, { capture: true, passive: true, once: true });
    });
    ambientAudio.addEventListener("play", () => updateSoundButton(true));
    ambientAudio.addEventListener("pause", () => updateSoundButton(false));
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
