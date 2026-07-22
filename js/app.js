const header = document.querySelector("[data-header]");
const navToggle = document.querySelector("[data-nav-toggle]");
const navMenu = document.querySelector("[data-nav-menu]");
const revealItems = document.querySelectorAll(".section-reveal");
const galleryButtons = document.querySelectorAll("[data-lightbox]");
const lightbox = document.querySelector("[data-lightbox-modal]");
const lightboxImage = document.querySelector("[data-lightbox-image]");
const lightboxClose = document.querySelector("[data-lightbox-close]");
const slider = document.querySelector("[data-slider]");
const brandIntro = document.querySelector(".brand-intro");
const canAnimate = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const introStorageKey = "karnival_intro_seen_v1";
const warmAssets = [
  "assets/images/optimized/burger-service-shot.jpg",
  "assets/images/optimized/hero-smash-stack.jpg",
  "assets/images/optimized/burger-double-premium.jpg",
  "assets/images/optimized/burger-cheese-melt.jpg",
  "assets/images/optimized/burger-black-plate.jpg",
  "assets/images/optimized/burger-bacon-stack.jpg",
  "assets/images/optimized/burger-fries-board.jpg",
  "assets/images/optimized/smash-hand-closeup.jpg",
  "assets/images/optimized/burger-classic-bright.jpg",
  "images/logo.png"
];

const runWhenIdle = (callback) => {
  if ("requestIdleCallback" in window) {
    window.requestIdleCallback(callback, { timeout: 1800 });
    return;
  }
  window.setTimeout(callback, 400);
};

const storage = {
  get(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      // La pagina sigue funcionando si el navegador bloquea almacenamiento local.
    }
  }
};

if (brandIntro) {
  const introSeen = storage.get(introStorageKey) === "1";
  const finishIntro = () => {
    brandIntro.classList.add("is-finished");
    brandIntro.addEventListener("transitionend", () => brandIntro.remove(), { once: true });
    window.setTimeout(() => brandIntro.remove(), 700);
    storage.set(introStorageKey, "1");
  };

  if (introSeen || !canAnimate) {
    brandIntro.remove();
  } else {
    window.addEventListener("load", () => window.setTimeout(finishIntro, 900), { once: true });
  }
}

const setHeaderState = () => {
  header?.classList.toggle("is-scrolled", window.scrollY > 12);
};

let headerTicking = false;
setHeaderState();
window.addEventListener(
  "scroll",
  () => {
    if (headerTicking) return;
    headerTicking = true;
    window.requestAnimationFrame(() => {
      setHeaderState();
      headerTicking = false;
    });
  },
  { passive: true }
);

const closeMenu = () => {
  navMenu?.classList.remove("is-open");
  navToggle?.classList.remove("is-open");
  navToggle?.setAttribute("aria-expanded", "false");
  navToggle?.setAttribute("aria-label", "Abrir menú");
};

navToggle?.addEventListener("click", () => {
  const isOpen = navMenu.classList.toggle("is-open");
  navToggle.classList.toggle("is-open", isOpen);
  navToggle.setAttribute("aria-expanded", String(isOpen));
  navToggle.setAttribute("aria-label", isOpen ? "Cerrar menú" : "Abrir menú");
});

navMenu?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", closeMenu);
});

window.addEventListener("resize", () => {
  if (window.innerWidth >= 980) closeMenu();
});

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.14 }
  );

  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

const openLightbox = (button) => {
  if (!lightbox || !lightboxImage || !lightboxClose) return;

  const src = button.dataset.lightbox;
  const alt = button.querySelector("img")?.alt || "Imagen de galería";
  lightboxImage.src = src;
  lightboxImage.alt = alt;
  lightbox.classList.add("is-open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  lightboxClose.focus();
};

const closeLightbox = () => {
  if (!lightbox || !lightboxImage) return;

  lightbox.classList.remove("is-open");
  lightbox.setAttribute("aria-hidden", "true");
  lightboxImage.src = "";
  document.body.style.overflow = "";
};

galleryButtons.forEach((button) => {
  button.addEventListener("click", () => openLightbox(button));
});

lightboxClose?.addEventListener("click", closeLightbox);

lightbox?.addEventListener("click", (event) => {
  if (event.target === lightbox) closeLightbox();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeMenu();
    if (lightbox?.classList.contains("is-open")) closeLightbox();
  }
});

if (slider) {
  const testimonials = [...slider.querySelectorAll(".testimonial")];
  const dotsWrap = slider.querySelector(".slider-dots");
  let activeIndex = 0;
  let intervalId;

  const showSlide = (index) => {
    activeIndex = (index + testimonials.length) % testimonials.length;
    testimonials.forEach((item, itemIndex) => {
      item.classList.toggle("active", itemIndex === activeIndex);
    });

    dotsWrap?.querySelectorAll("button").forEach((dot, dotIndex) => {
      dot.classList.toggle("active", dotIndex === activeIndex);
    });
  };

  const startSlider = () => {
    if (!canAnimate || testimonials.length < 2) return;
    intervalId = window.setInterval(() => showSlide(activeIndex + 1), 5200);
  };

  testimonials.forEach((_, index) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.setAttribute("aria-label", `Ver testimonio ${index + 1}`);
    dot.addEventListener("click", () => {
      window.clearInterval(intervalId);
      showSlide(index);
      startSlider();
    });
    dotsWrap?.appendChild(dot);
  });

  showSlide(0);
  startSlider();
}

runWhenIdle(() => {
  warmAssets.forEach((src) => {
    const image = new Image();
    image.decoding = "async";
    image.src = src;
  });
});

if ("serviceWorker" in navigator && window.location.protocol !== "file:") {
  window.addEventListener(
    "load",
    () => {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    },
    { once: true }
  );
}
