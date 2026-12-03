const revealElements = document.querySelectorAll(".reveal");
const scrollFrame = document.querySelector(".scroll-frame");

if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.18 });

  revealElements.forEach((element) => observer.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
}

if (scrollFrame) {
  const inPageLinks = document.querySelectorAll('a[href^="#"]');
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  inPageLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      const targetId = link.getAttribute("href");

      if (!targetId || targetId === "#") {
        return;
      }

      const target = document.querySelector(targetId);

      if (!target) {
        return;
      }

      event.preventDefault();

      const topbar = document.querySelector(".topbar");
      const topbarOffset = topbar ? topbar.getBoundingClientRect().height + 24 : 24;
      const targetTop = target.offsetTop - topbarOffset;

      scrollFrame.scrollTo({
        top: Math.max(targetTop, 0),
        behavior: reduceMotion ? "auto" : "smooth",
      });

      window.history.replaceState(null, "", targetId);
    });
  });
}

const supportForm = document.querySelector("#support-form");

if (supportForm) {
  const statusElement = document.querySelector("#support-form-status");
  const requiredFields = Array.from(supportForm.querySelectorAll("[required]"));

  const setStatus = (message, isError = false) => {
    if (!statusElement) {
      return;
    }

    statusElement.textContent = message;
    statusElement.classList.toggle("is-error", isError);
    statusElement.classList.toggle("is-success", !isError && message.length > 0);
  };

  const markFieldState = (field) => {
    const isInvalid = !field.checkValidity() || !field.value.trim();
    field.classList.toggle("is-invalid", isInvalid);
    field.setAttribute("aria-invalid", String(isInvalid));
    return !isInvalid;
  };

  requiredFields.forEach((field) => {
    field.addEventListener("input", () => {
      markFieldState(field);
      setStatus("");
    });

    field.addEventListener("change", () => {
      markFieldState(field);
      setStatus("");
    });
  });

  supportForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const allValid = requiredFields.every((field) => markFieldState(field));

    if (!allValid) {
      setStatus("Please complete the required fields before creating the support email.", true);
      const firstInvalid = supportForm.querySelector(".is-invalid");
      if (firstInvalid instanceof HTMLElement) {
        firstInvalid.focus();
      }
      return;
    }

    const formData = new FormData(supportForm);
    const getValue = (key) => String(formData.get(key) || "").trim();

    const app = getValue("app");
    const category = getValue("category");
    const subject = `[${app}] - [${category}]`;

    const bodyLines = [
      "Dudical Support Request",
      "",
      `Name: ${getValue("name")}`,
      `Email: ${getValue("email")}`,
      `App: ${app}`,
      `Category: ${category}`,
      `Device: ${getValue("device") || "Not provided"}`,
      `OS Version: ${getValue("osVersion") || "Not provided"}`,
      `App Version: ${getValue("appVersion") || "Not provided"}`,
      "Steps to Reproduce:",
      getValue("steps") || "Not provided",
      "",
      "Message:",
      getValue("message"),
    ];

    const mailtoUrl = `mailto:help@dudical.co?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join("\n"))}`;
    window.location.href = mailtoUrl;
    setStatus("Opening your email app with a prefilled support message.");
  });
}
