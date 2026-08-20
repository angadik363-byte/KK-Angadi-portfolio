
console.log("javascript is connected");

// ---- Theme (dark/light) — runs first to avoid a flash of wrong theme ----
const themeBtn = document.querySelector(".theme-toggle");

function updateThemeIcon(theme) {
    if (!themeBtn) return;
    themeBtn.textContent = theme === "dark" ? "☀️" : "🌙";
    // FIX: icon now represents the theme you'll SWITCH TO, which is the
    // more common convention (sun = "tap to go light" while in dark mode)
}

if (themeBtn) {
    const savedTheme = localStorage.getItem("theme") || "light";
    document.body.dataset.theme = savedTheme;
    updateThemeIcon(savedTheme);

    themeBtn.addEventListener("click", () => {
        const nextTheme = document.body.dataset.theme === "light" ? "dark" : "light";
        document.body.dataset.theme = nextTheme;
        localStorage.setItem("theme", nextTheme);
        updateThemeIcon(nextTheme);
    });
}

// ---- Footer year ----
const footerP = document.querySelector("footer p");
if (footerP) {
    const year = new Date().getFullYear();
    footerP.innerHTML = `&copy; ${year} Kirankumar S Angadi. All rights reserved`;
}

// ---- Time-based hero greeting ----
function getGreeting() {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 17) return "Good Afternoon";
    return "Good Evening";
}

const hero = document.querySelector(".hero-section h1");
if (hero) {
    hero.textContent = `${getGreeting()}, I'm Kirankumar S Angadi 👋`;
}

// ---- Mobile menu toggle ----
const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".navbar-links");

if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
        const isOpen = navLinks.classList.toggle("open");
        menuToggle.setAttribute("aria-expanded", isOpen);
    });

    // FIX (new): close menu on Escape or when clicking outside it —
    // wasn't possible before since there was no way to close it except
    // clicking the toggle button again
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && navLinks.classList.contains("open")) {
            navLinks.classList.remove("open");
            menuToggle.setAttribute("aria-expanded", "false");
        }
    });

    document.addEventListener("click", (e) => {
        const clickedInsideNav = navLinks.contains(e.target) || menuToggle.contains(e.target);
        if (!clickedInsideNav && navLinks.classList.contains("open")) {
            navLinks.classList.remove("open");
            menuToggle.setAttribute("aria-expanded", "false");
        }
    });

    // Close the mobile menu automatically after a nav link is tapped
    navLinks.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
            navLinks.classList.remove("open");
            menuToggle.setAttribute("aria-expanded", "false");
        });
    });
}

// ---- Sticky header shadow on scroll ----
// FIX: throttled with requestAnimationFrame instead of running on every
// raw scroll event, and merged with the old second scroll listener below
const header = document.querySelector(".site-header");
let scrollTicking = false;

function handleHeaderScroll() {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 50);
}

window.addEventListener("scroll", () => {
    if (!scrollTicking) {
        requestAnimationFrame(() => {
            handleHeaderScroll();
            scrollTicking = false;
        });
        scrollTicking = true;
    }
});

// ---- Active nav link highlighting ----
// FIX: replaced a `scroll` listener that looped over every section on
// every scroll tick with an IntersectionObserver, which only reacts when
// a section actually enters/leaves the viewport — cheaper and smoother.
const sections = document.querySelectorAll("section[id]");
const navItems = document.querySelectorAll(".navbar-links a");

if (sections.length && navItems.length && "IntersectionObserver" in window) {
    const setActiveLink = (id) => {
        navItems.forEach((link) => {
            link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
        });
    };

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    setActiveLink(entry.target.id);
                }
            });
        },
        { rootMargin: "-40% 0px -55% 0px" } // treats a section "active" once its scrolled roughly into the middle of the viewport
    );

    sections.forEach((section) => observer.observe(section));
}

// ---- Contact form validation + fake submit ----
(function () {
    const form = document.querySelector("#contact-form");
    if (!form) return;

    function showError(input, message) {
        const group = input.closest(".form-group");
        if (!group) return;
        let existing = group.querySelector(".error-msg");
        if (!existing) {
            const error = document.createElement("small");
            error.classList.add("error-msg");
            error.textContent = message;
            group.appendChild(error);
        }
        input.classList.add("error");
    }

    function clearErrors() {
        form.querySelectorAll(".error-msg").forEach((e) => e.remove());
        form.querySelectorAll(".error").forEach((e) => e.classList.remove("error"));
        // FIX: scoped clearErrors() to this form only (was querying the
        // whole document before), safer if this script is reused elsewhere
    }

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        clearErrors();

        const name = form.querySelector("#name");
        const email = form.querySelector("#email");
        const message = form.querySelector("#message");

        let valid = true;
        if (name.value.trim() === "") {
            showError(name, "Name is required");
            valid = false;
        }
        if (!email.value.includes("@")) {
            showError(email, "Please enter a valid email address");
            valid = false;
        }
        if (message.value.trim().length < 10) {
            showError(message, "Message must be at least 10 characters long");
            valid = false;
        }

        if (!valid) return;

        const btn = form.querySelector('button[type="submit"]');
        btn.textContent = "Sending...";
        btn.disabled = true;

        // Simulated send — swap this block for a real fetch() call to your
        // backend/email service when you have one.
        await new Promise((resolve) => setTimeout(resolve, 1500));

        btn.textContent = "Message Sent!";
        form.reset();

        setTimeout(() => {
            btn.textContent = "Send Message 🚀";
            btn.disabled = false;
        }, 2000);
    });
})();
