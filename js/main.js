/**
 * Portfolio interactive behaviors:
 * - Dark/Light theme persistence and system preference sync
 * - Mobile navigation drawer
 * - Project category filtering
 * - Active section scroll spy
 * - One-click email copy with status feedback
 */

(function () {
  "use strict";

  const THEME_STORAGE_KEY = "theme";

  /** Apply theme class and sync toggle button state */
  function applyTheme(theme) {
    const isDark = theme === "dark";
    document.documentElement.classList.toggle("dark", isDark);

    const toggleButtons = document.querySelectorAll("[data-theme-toggle]");
    toggleButtons.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(isDark));
      btn.setAttribute(
        "aria-label",
        isDark ? "Switch to light mode" : "Switch to dark mode"
      );
    });
  }

  /** Initialize theme toggle handlers */
  function initTheme() {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    const prefersDark =
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches;
    const initialTheme = stored || (prefersDark ? "dark" : "light");
    applyTheme(initialTheme);

    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextTheme = document.documentElement.classList.contains("dark")
          ? "light"
          : "dark";
        localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
        applyTheme(nextTheme);
      });
    });
  }

  /** Initialize mobile navigation drawer */
  function initMobileMenu() {
    const menuBtn = document.getElementById("mobile-menu-btn");
    const mobileMenu = document.getElementById("mobile-menu");
    const iconOpen = document.getElementById("menu-icon-open");
    const iconClose = document.getElementById("menu-icon-close");

    if (!menuBtn || !mobileMenu) return;

    function setMenuOpen(isOpen) {
      menuBtn.setAttribute("aria-expanded", String(isOpen));
      mobileMenu.classList.toggle("hidden", !isOpen);
      if (iconOpen && iconClose) {
        iconOpen.classList.toggle("hidden", isOpen);
        iconClose.classList.toggle("hidden", !isOpen);
      }
    }

    menuBtn.addEventListener("click", () => {
      const currentlyOpen = menuBtn.getAttribute("aria-expanded") === "true";
      setMenuOpen(!currentlyOpen);
    });

    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("keydown", (event) => {
      if (
        event.key === "Escape" &&
        menuBtn.getAttribute("aria-expanded") === "true"
      ) {
        setMenuOpen(false);
        menuBtn.focus();
      }
    });
  }

  /** Initialize project category filter tabs */
  function initProjectFilters() {
    const filterButtons = document.querySelectorAll("[data-project-filter]");
    const projectCards = document.querySelectorAll(".project-card");
    const countLabel = document.getElementById("projects-count");

    if (!filterButtons.length || !projectCards.length) return;

    function filterProjects(selectedCategory) {
      let visibleCount = 0;

      projectCards.forEach((card) => {
        const categories = (card.getAttribute("data-categories") || "")
          .split(/\s+/)
          .filter(Boolean);
        const matches =
          selectedCategory === "all" || categories.includes(selectedCategory);

        card.hidden = !matches;
        if (matches) visibleCount += 1;
      });

      if (countLabel) {
        countLabel.textContent = `Showing ${visibleCount} of ${projectCards.length} projects`;
      }

      filterButtons.forEach((btn) => {
        const isActive =
          btn.getAttribute("data-project-filter") === selectedCategory;
        btn.setAttribute("aria-pressed", String(isActive));

        if (isActive) {
          btn.classList.add(
            "bg-sky-600",
            "text-white",
            "border-sky-600",
            "dark:bg-sky-500",
            "dark:text-slate-950",
            "dark:border-sky-500"
          );
          btn.classList.remove(
            "bg-white",
            "text-slate-700",
            "border-slate-200",
            "hover:border-slate-300",
            "dark:bg-slate-900",
            "dark:text-slate-300",
            "dark:border-slate-800",
            "dark:hover:border-slate-700"
          );
        } else {
          btn.classList.remove(
            "bg-sky-600",
            "text-white",
            "border-sky-600",
            "dark:bg-sky-500",
            "dark:text-slate-950",
            "dark:border-sky-500"
          );
          btn.classList.add(
            "bg-white",
            "text-slate-700",
            "border-slate-200",
            "hover:border-slate-300",
            "dark:bg-slate-900",
            "dark:text-slate-300",
            "dark:border-slate-800",
            "dark:hover:border-slate-700"
          );
        }
      });
    }

    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const category = btn.getAttribute("data-project-filter") || "all";
        filterProjects(category);
      });
    });

    filterProjects("all");
  }

  /** Highlight active navigation link based on scroll position */
  function initScrollSpy() {
    const sections = document.querySelectorAll("main section[id]");
    const navLinks = document.querySelectorAll(".nav-link");
    if (!sections.length || !navLinks.length || !("IntersectionObserver" in window)) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute("id");
          navLinks.forEach((link) => {
            const href = link.getAttribute("href");
            link.setAttribute("data-active", String(href === `#${id}`));
          });
        });
      },
      {
        rootMargin: "-25% 0px -60% 0px",
        threshold: 0,
      }
    );

    sections.forEach((section) => observer.observe(section));
  }

  /** Copy email to clipboard with transient feedback */
  function initCopyEmail() {
    const copyBtn = document.getElementById("copy-email-btn");
    const statusEl = document.getElementById("copy-email-status");
    if (!copyBtn) return;

    let resetTimer = null;

    copyBtn.addEventListener("click", async () => {
      const email = copyBtn.getAttribute("data-email") || "";
      if (!email) return;

      try {
        await navigator.clipboard.writeText(email);
        if (statusEl) {
          statusEl.textContent = "Email copied to clipboard";
          statusEl.classList.remove("opacity-0");
        }
      } catch {
        if (statusEl) {
          statusEl.textContent = email;
          statusEl.classList.remove("opacity-0");
        }
      }

      if (resetTimer) clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        if (statusEl) {
          statusEl.classList.add("opacity-0");
        }
      }, 2500);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initMobileMenu();
    initProjectFilters();
    initScrollSpy();
    initCopyEmail();
  });
})();
