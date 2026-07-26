
(function () {
  "use strict";

  function injectStyles() {
    var css = [
      /* Navbar scrolled state — slightly denser glass once the page moves */
      ".navbar--scrolled { background: rgba(10, 11, 13, 0.85); box-shadow: 0 1px 0 rgba(255,255,255,0.03); }",

      /* Active nav link */
      ".navbar__link--active { color: #ededee; }",
      ".navbar__link--active::after { transform: scaleX(1); transform-origin: left; }",
      ".mobile-menu__link--active { color: #c9a15d; }",

      /* Reveal-on-scroll base + visible states, applied via inline style
         defaults and toggled with a class so the transition is smooth */
      ".js-reveal { opacity: 0; transform: translateY(24px); transition: opacity 700ms cubic-bezier(0.16,1,0.3,1), transform 700ms cubic-bezier(0.16,1,0.3,1); will-change: opacity, transform; }",
      ".js-reveal.js-reveal--visible { opacity: 1; transform: translateY(0); }",

      /* Back-to-top button */
      ".back-to-top { position: fixed; right: 1.25rem; bottom: 1.25rem; z-index: 90; width: 46px; height: 46px; display: flex; align-items: center; justify-content: center; border-radius: 50%; background: rgba(19, 20, 23, 0.8); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); border: 1px solid #33363c; color: #c9a15d; cursor: pointer; opacity: 0; visibility: hidden; transform: translateY(12px); transition: opacity 280ms cubic-bezier(0.16,1,0.3,1), transform 280ms cubic-bezier(0.16,1,0.3,1), border-color 280ms ease, visibility 280ms; }",
      ".back-to-top--visible { opacity: 1; visibility: visible; transform: translateY(0); }",
      ".back-to-top:hover { border-color: #c9a15d; transform: translateY(-3px); }",
      ".back-to-top svg { width: 18px; height: 18px; }",

      /* Contact form field state + inline messages */
      ".contact-form__input--invalid { border-color: #c9635d; box-shadow: 0 0 0 3px rgba(201, 99, 93, 0.14); }",
      ".contact-form__error { display: block; font-size: 0.8rem; color: #d98a85; margin-top: 0.35rem; min-height: 1.1em; }",
      ".contact-form__status { padding: 0.9rem 1rem; border-radius: 8px; font-size: 0.9rem; display: none; }",
      ".contact-form__status--success { display: block; background: rgba(120, 190, 150, 0.12); border: 1px solid rgba(120, 190, 150, 0.35); color: #a9dcbd; }",
      ".contact-form__status--error { display: block; background: rgba(201, 99, 93, 0.12); border: 1px solid rgba(201, 99, 93, 0.35); color: #e2a19d; }",
      ".contact-form__submit[disabled] { opacity: 0.6; cursor: not-allowed; }"
    ].join("\n");

    var styleTag = document.createElement("style");
    styleTag.setAttribute("data-source", "script.js");
    styleTag.textContent = css;
    document.head.appendChild(styleTag);
  }

  
  function initMobileNav() {
    var toggle = document.querySelector("[data-nav-toggle]");
    var menu = document.querySelector("[data-mobile-menu]");

    if (!toggle || !menu) return;

    function openMenu() {
      menu.hidden = false;
      toggle.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
    }

    function closeMenu() {
      menu.hidden = true;
      toggle.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
    }

    function isOpen() {
      return toggle.getAttribute("aria-expanded") === "true";
    }

    toggle.addEventListener("click", function () {
      isOpen() ? closeMenu() : openMenu();
    });

    /* Close after choosing a destination */
    menu.querySelectorAll(".mobile-menu__link, .mobile-menu__cta").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    /* Close on outside click */
    document.addEventListener("click", function (event) {
      if (!isOpen()) return;
      var clickedInsideMenu = menu.contains(event.target);
      var clickedToggle = toggle.contains(event.target);
      if (!clickedInsideMenu && !clickedToggle) {
        closeMenu();
      }
    });

    /* Close on Escape, return focus to the toggle */
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && isOpen()) {
        closeMenu();
        toggle.focus();
      }
    });

    /* Collapse back to desktop state if the viewport grows past the
       mobile breakpoint while the menu is open */
    var desktopQuery = window.matchMedia("(min-width: 1024px)");
    function handleViewportChange(query) {
      if (query.matches) closeMenu();
    }
    if (desktopQuery.addEventListener) {
      desktopQuery.addEventListener("change", handleViewportChange);
    } else if (desktopQuery.addListener) {
      desktopQuery.addListener(handleViewportChange);
    }
  }

  
  function initStickyNavbar() {
    var navbar = document.getElementById("navbar");
    if (!navbar) return;

    var ticking = false;
    var threshold = 12;

    function updateNavbarState() {
      if (window.scrollY > threshold) {
        navbar.classList.add("navbar--scrolled");
      } else {
        navbar.classList.remove("navbar--scrolled");
      }
      ticking = false;
    }

    window.addEventListener("scroll", function () {
      if (!ticking) {
        window.requestAnimationFrame(updateNavbarState);
        ticking = true;
      }
    }, { passive: true });

    updateNavbarState();
  }

 
  function initSmoothScroll() {
    var navbar = document.getElementById("navbar");

    function getNavbarHeight() {
      return navbar ? navbar.getBoundingClientRect().height : 0;
    }

    document.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener("click", function (event) {
        var hash = link.getAttribute("href");
        if (!hash || hash === "#") return;

        var target = document.querySelector(hash);
        if (!target) return;

        event.preventDefault();

        var targetPosition = target.getBoundingClientRect().top + window.pageYOffset - getNavbarHeight() - 16;

        window.scrollTo({
          top: targetPosition,
          behavior: "smooth"
        });

        /* Make the target programmatically focusable, then focus it once
           the scroll settles, so assistive tech announces the new section */
        if (!target.hasAttribute("tabindex")) {
          target.setAttribute("tabindex", "-1");
        }
        window.setTimeout(function () {
          target.focus({ preventScroll: true });
        }, 420);

        /* Update the URL hash without an extra jump */
        if (history.pushState) {
          history.pushState(null, "", hash);
        }
      });
    });
  }

  
  function initActiveNavHighlighting() {
    var navLinks = document.querySelectorAll(".navbar__link, .mobile-menu__link");
    if (!navLinks.length) return;

    var sections = [];
    navLinks.forEach(function (link) {
      var hash = link.getAttribute("href");
      if (hash && hash.charAt(0) === "#") {
        var section = document.querySelector(hash);
        if (section) sections.push(section);
      }
    });

    if (!sections.length || !("IntersectionObserver" in window)) return;

    function setActiveLink(id) {
      navLinks.forEach(function (link) {
        var isMatch = link.getAttribute("href") === "#" + id;
        link.classList.toggle("navbar__link--active", isMatch && link.classList.contains("navbar__link"));
        link.classList.toggle("mobile-menu__link--active", isMatch && link.classList.contains("mobile-menu__link"));
        if (isMatch) {
          link.setAttribute("aria-current", "true");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          setActiveLink(entry.target.id);
        }
      });
    }, {
      /* Treat a section as "current" once it occupies the vertical center
         band of the viewport, accounting for the sticky navbar */
      rootMargin: "-45% 0px -50% 0px",
      threshold: 0
    });

    sections.forEach(function (section) {
      observer.observe(section);
    });
  }

  
  function initRevealOnScroll() {
    var selectors = [
      ".service-card",
      ".process-step",
      ".why-us__point",
      ".stat-card",
      ".testimonial-card",
      ".pricing-card",
      ".faq-item",
      ".contact-form",
      ".contact__detail"
    ];

    var elements = document.querySelectorAll(selectors.join(", "));
    if (!elements.length) return;

    if (!("IntersectionObserver" in window)) {
      /* Fallback: show everything immediately if observers aren't supported */
      elements.forEach(function (el) {
        el.classList.add("js-reveal", "js-reveal--visible");
      });
      return;
    }

    var observer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("js-reveal--visible");
          obs.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.15,
      rootMargin: "0px 0px -60px 0px"
    });

    elements.forEach(function (el, index) {
      el.classList.add("js-reveal");
      /* Slight stagger within each grid for a more deliberate reveal,
         based on position among siblings rather than a fixed global delay */
      var siblingIndex = Array.prototype.indexOf.call(el.parentElement.children, el);
      var delay = Math.min(siblingIndex, 4) * 70;
      el.style.transitionDelay = delay + "ms";
      observer.observe(el);
    });
  }

  
  function initFaqAccordion() {
    var triggers = document.querySelectorAll("[data-faq-trigger]");
    if (!triggers.length) return;

    function closeAnswer(trigger) {
      var answerId = trigger.getAttribute("aria-controls");
      var answer = document.getElementById(answerId);
      trigger.setAttribute("aria-expanded", "false");
      if (answer) answer.hidden = true;
    }

    function openAnswer(trigger) {
      var answerId = trigger.getAttribute("aria-controls");
      var answer = document.getElementById(answerId);
      trigger.setAttribute("aria-expanded", "true");
      if (answer) answer.hidden = false;
    }

    triggers.forEach(function (trigger) {
      trigger.addEventListener("click", function () {
        var alreadyOpen = trigger.getAttribute("aria-expanded") === "true";

        triggers.forEach(function (otherTrigger) {
          if (otherTrigger !== trigger) closeAnswer(otherTrigger);
        });

        if (alreadyOpen) {
          closeAnswer(trigger);
        } else {
          openAnswer(trigger);
        }
      });
    });
  }


  function initContactForm() {
    var form = document.querySelector(".contact-form");
    if (!form) return;

    var nameField = form.querySelector("#contact-name");
    var emailField = form.querySelector("#contact-email");
    var messageField = form.querySelector("#contact-message");
    var submitButton = form.querySelector(".contact-form__submit");

    var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    /* Build a status region once, for success/error feedback after submit */
    var statusRegion = document.createElement("div");
    statusRegion.className = "contact-form__status";
    statusRegion.setAttribute("role", "status");
    statusRegion.setAttribute("aria-live", "polite");
    form.appendChild(statusRegion);

    /* Attach an inline error element under each required field */
    function attachErrorElement(field) {
      var error = document.createElement("span");
      error.className = "contact-form__error";
      error.id = field.id + "-error";
      error.setAttribute("role", "alert");
      field.insertAdjacentElement("afterend", error);
      field.setAttribute("aria-describedby", error.id);
      return error;
    }

    var nameError = nameField ? attachErrorElement(nameField) : null;
    var emailError = emailField ? attachErrorElement(emailField) : null;
    var messageError = messageField ? attachErrorElement(messageField) : null;

    function setFieldError(field, errorEl, message) {
      if (!field || !errorEl) return;
      field.classList.add("contact-form__input--invalid");
      field.setAttribute("aria-invalid", "true");
      errorEl.textContent = message;
    }

    function clearFieldError(field, errorEl) {
      if (!field || !errorEl) return;
      field.classList.remove("contact-form__input--invalid");
      field.removeAttribute("aria-invalid");
      errorEl.textContent = "";
    }

    function validateName() {
      var value = nameField.value.trim();
      if (value.length === 0) {
        setFieldError(nameField, nameError, "Enter your full name.");
        return false;
      }
      if (value.length < 2) {
        setFieldError(nameField, nameError, "Name looks too short.");
        return false;
      }
      clearFieldError(nameField, nameError);
      return true;
    }

    function validateEmail() {
      var value = emailField.value.trim();
      if (value.length === 0) {
        setFieldError(emailField, emailError, "Enter your work email.");
        return false;
      }
      if (!emailPattern.test(value)) {
        setFieldError(emailField, emailError, "Enter a valid email address, like name@company.com.");
        return false;
      }
      clearFieldError(emailField, emailError);
      return true;
    }

    function validateMessage() {
      var value = messageField.value.trim();
      if (value.length === 0) {
        setFieldError(messageField, messageError, "Tell us a little about the project.");
        return false;
      }
      if (value.length < 20) {
        setFieldError(messageField, messageError, "Add a bit more detail (at least 20 characters).");
        return false;
      }
      clearFieldError(messageField, messageError);
      return true;
    }

    /* Validate on blur so errors appear as the person moves through the
       form, not all at once */
    if (nameField) nameField.addEventListener("blur", validateName);
    if (emailField) emailField.addEventListener("blur", validateEmail);
    if (messageField) messageField.addEventListener("blur", validateMessage);

    /* Clear a field's error as soon as it becomes valid again */
    if (nameField) nameField.addEventListener("input", function () {
      if (nameField.classList.contains("contact-form__input--invalid")) validateName();
    });
    if (emailField) emailField.addEventListener("input", function () {
      if (emailField.classList.contains("contact-form__input--invalid")) validateEmail();
    });
    if (messageField) messageField.addEventListener("input", function () {
      if (messageField.classList.contains("contact-form__input--invalid")) validateMessage();
    });

    function showStatus(kind, message) {
      statusRegion.className = "contact-form__status contact-form__status--" + kind;
      statusRegion.textContent = message;
    }

    function clearStatus() {
      statusRegion.className = "contact-form__status";
      statusRegion.textContent = "";
    }

    /* Mocked network request — swap this for a real endpoint when the
       studio has one wired up */
    function submitInquiry() {
      return new Promise(function (resolve) {
        window.setTimeout(resolve, 900);
      });
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      clearStatus();

      var isNameValid = nameField ? validateName() : true;
      var isEmailValid = emailField ? validateEmail() : true;
      var isMessageValid = messageField ? validateMessage() : true;

      if (!isNameValid || !isEmailValid || !isMessageValid) {
        showStatus("error", "Please fix the highlighted fields before sending.");
        var firstInvalid = form.querySelector(".contact-form__input--invalid");
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      submitButton.setAttribute("disabled", "true");
      var originalLabel = submitButton.textContent;
      submitButton.textContent = "Sending\u2026";

      submitInquiry().then(function () {
        showStatus("success", "Thanks — your inquiry is in. We'll reply within two business days.");
        form.reset();
        [nameField, emailField, messageField].forEach(function (field) {
          if (field) field.classList.remove("contact-form__input--invalid");
        });
        submitButton.removeAttribute("disabled");
        submitButton.textContent = originalLabel;
      });
    });
  }

  
  function initBackToTop() {
    var button = document.createElement("button");
    button.type = "button";
    button.className = "back-to-top";
    button.setAttribute("aria-label", "Back to top");
    button.innerHTML =
      '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true">' +
      '<path d="M10 15V5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>' +
      '<path d="M5 10L10 5L15 10" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>' +
      "</svg>";

    document.body.appendChild(button);

    var revealThreshold = window.innerHeight * 0.8;
    var ticking = false;

    function updateVisibility() {
      if (window.scrollY > revealThreshold) {
        button.classList.add("back-to-top--visible");
      } else {
        button.classList.remove("back-to-top--visible");
      }
      ticking = false;
    }

    window.addEventListener("scroll", function () {
      if (!ticking) {
        window.requestAnimationFrame(updateVisibility);
        ticking = true;
      }
    }, { passive: true });

    button.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
      /* Return focus to the top of the page for keyboard users */
      var brand = document.querySelector(".navbar__brand");
      if (brand) brand.focus({ preventScroll: true });
    });

    updateVisibility();
  }

  
  function init() {
    injectStyles();
    initMobileNav();
    initStickyNavbar();
    initSmoothScroll();
    initActiveNavHighlighting();
    initRevealOnScroll();
    initFaqAccordion();
    initContactForm();
    initBackToTop();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
