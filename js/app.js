/**
 * Lógica principal da Landing Page de Currículo:
 * - Carregamento de dados (localStorage -> ./data/resume.json -> fallback)
 * - Renderização segura (sem innerHTML com dados não confiáveis)
 * - Tema claro/escuro, navegação mobile, impressão e feedback acessível
 */
(function () {
  "use strict";

  const STORAGE_KEY = "cv_landing_data_v1";
  const THEME_KEY = "cv_landing_theme_v1";

  let currentData = cloneData(window.DEFAULT_RESUME_DATA);

  function cloneData(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function safeUrl(raw, allowDataImage = false) {
    if (!raw || typeof raw !== "string") return "";
    const trimmed = raw.trim();
    if (!trimmed) return "";
    if (allowDataImage && /^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(trimmed)) {
      return trimmed;
    }
    try {
      const parsed = new URL(trimmed, window.location.href);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        return parsed.href;
      }
    } catch {
      return "";
    }
    return "";
  }

  function getInitials(name) {
    if (!name || typeof name !== "string") return "CV";
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "CV";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function createEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (typeof text === "string") el.textContent = text;
    return el;
  }

  function normalizeData(raw) {
    const base = cloneData(window.DEFAULT_RESUME_DATA);
    if (!raw || typeof raw !== "object") return base;

    return {
      meta: {
        accentColor: /^#[0-9a-fA-F]{6}$/.test(raw.meta?.accentColor || "")
          ? raw.meta.accentColor
          : base.meta.accentColor,
        showAvailability:
          typeof raw.meta?.showAvailability === "boolean"
            ? raw.meta.showAvailability
            : base.meta.showAvailability,
        availabilityText:
          typeof raw.meta?.availabilityText === "string"
            ? raw.meta.availabilityText
            : base.meta.availabilityText
      },
      profile: {
        fullName: raw.profile?.fullName ?? base.profile.fullName,
        role: raw.profile?.role ?? base.profile.role,
        headline: raw.profile?.headline ?? base.profile.headline,
        location: raw.profile?.location ?? base.profile.location,
        avatarUrl: raw.profile?.avatarUrl ?? "",
        email: raw.profile?.email ?? "",
        phone: raw.profile?.phone ?? "",
        linkedin: raw.profile?.linkedin ?? "",
        github: raw.profile?.github ?? "",
        website: raw.profile?.website ?? ""
      },
      about: {
        summary: raw.about?.summary ?? base.about.summary,
        highlights: Array.isArray(raw.about?.highlights)
          ? raw.about.highlights
          : base.about.highlights
      },
      experience: Array.isArray(raw.experience) ? raw.experience : base.experience,
      education: Array.isArray(raw.education) ? raw.education : base.education,
      skills: Array.isArray(raw.skills) ? raw.skills : base.skills,
      projects: Array.isArray(raw.projects) ? raw.projects : base.projects
    };
  }

  async function loadInitialData() {
    // 1. Verifica se existem edições salvas no navegador pelo painel admin
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        currentData = normalizeData(JSON.parse(saved));
        return;
      }
    } catch {
      // Ignora erro de localStorage indisponível
    }

    // 2. Carrega ./data/resume.json quando servido via HTTP/HTTPS (ex.: GitHub Pages)
    if (window.location.protocol !== "file:") {
      try {
        const res = await fetch("./data/resume.json", { cache: "no-store" });
        if (res.ok) {
          const json = await res.json();
          currentData = normalizeData(json);
          return;
        }
      } catch {
        // Fallback silencioso para DEFAULT_RESUME_DATA
      }
    }

    // 3. Fallback padrão
    currentData = cloneData(window.DEFAULT_RESUME_DATA);
  }

  function saveDataLocally(data) {
    currentData = normalizeData(data);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(currentData));
    } catch {
      showToast("Não foi possível salvar no armazenamento local.");
    }
    renderResume(currentData);
  }

  function resetDataToDefault() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignora
    }
    currentData = cloneData(window.DEFAULT_RESUME_DATA);
    renderResume(currentData);
    return currentData;
  }

  function applyAccentColor(hex) {
    if (!/^#[0-9a-fA-F]{6}$/.test(hex || "")) return;
    document.documentElement.style.setProperty("--accent", hex);
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    document.documentElement.style.setProperty(
      "--accent-contrast",
      luminance > 0.62 ? "#0f172a" : "#ffffff"
    );
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute("content", hex);
  }

  function renderSocialPill(label, url) {
    const valid = safeUrl(url);
    if (!valid) return null;
    const a = createEl("a", "social-pill", label);
    a.href = valid;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    return a;
  }

  function renderResume(data) {
    const { meta, profile, about, experience, education, skills, projects } = data;

    applyAccentColor(meta.accentColor);

    const displayName = profile.fullName?.trim() || "Seu Nome";
    document.title = `${displayName}${profile.role ? ` — ${profile.role}` : ""}`;

    // Header & Footer
    document.getElementById("header-name").textContent = displayName;
    document.getElementById("footer-name").textContent = displayName;
    document.getElementById("footer-year").textContent = String(new Date().getFullYear());

    // Hero
    const badge = document.getElementById("availability-badge");
    const badgeText = document.getElementById("availability-text");
    if (meta.showAvailability && meta.availabilityText?.trim()) {
      badge.hidden = false;
      badgeText.textContent = meta.availabilityText.trim();
    } else {
      badge.hidden = true;
    }

    document.getElementById("hero-name").textContent = displayName;
    document.getElementById("hero-role").textContent = profile.role || "";
    document.getElementById("hero-headline").textContent = profile.headline || "";

    const locWrap = document.getElementById("hero-location-wrap");
    const locEl = document.getElementById("hero-location");
    if (profile.location?.trim()) {
      locWrap.hidden = false;
      locEl.textContent = profile.location.trim();
    } else {
      locWrap.hidden = true;
    }

    // Avatar
    const avatarImg = document.getElementById("hero-avatar-img");
    const avatarInitials = document.getElementById("hero-avatar-initials");
    const validAvatar = safeUrl(profile.avatarUrl, true);
    if (validAvatar) {
      avatarImg.src = validAvatar;
      avatarImg.alt = `Foto de ${displayName}`;
      avatarImg.hidden = false;
      avatarInitials.hidden = true;
    } else {
      avatarImg.removeAttribute("src");
      avatarImg.hidden = true;
      avatarInitials.textContent = getInitials(displayName);
      avatarInitials.hidden = false;
    }

    // Links Sociais no Hero
    const socialsContainer = document.getElementById("hero-socials");
    socialsContainer.innerHTML = "";
    [
      ["LinkedIn", profile.linkedin],
      ["GitHub", profile.github],
      ["Portfólio", profile.website]
    ].forEach(([label, url]) => {
      const pill = renderSocialPill(label, url);
      if (pill) socialsContainer.appendChild(pill);
    });

    // Sobre
    document.getElementById("about-summary").textContent =
      about.summary?.trim() || "Adicione um resumo profissional pela Área Administrativa.";

    const highlightsContainer = document.getElementById("about-highlights");
    highlightsContainer.innerHTML = "";
    (about.highlights || []).forEach((item) => {
      if (!item.value && !item.label) return;
      const card = createEl("div", "highlight-card");
      card.appendChild(createEl("span", "highlight-value", item.value || ""));
      card.appendChild(createEl("span", "highlight-label", item.label || ""));
      highlightsContainer.appendChild(card);
    });

    // Experiência
    const expList = document.getElementById("experience-list");
    expList.innerHTML = "";
    if (!experience.length) {
      expList.appendChild(
        createEl("li", "empty-state", "Nenhuma experiência cadastrada ainda. Use a Área Administrativa para adicionar.")
      );
    } else {
      experience.forEach((exp) => {
        const li = createEl("li", "timeline-item");
        const header = createEl("div", "timeline-header");
        header.appendChild(createEl("h3", "timeline-role", exp.role || "Cargo"));
        if (exp.period) {
          header.appendChild(createEl("span", "timeline-period", exp.period));
        }
        li.appendChild(header);

        const metaParts = [exp.company, exp.location].filter(Boolean);
        if (metaParts.length) {
          li.appendChild(createEl("p", "timeline-meta", metaParts.join(" • ")));
        }
        if (exp.description) {
          li.appendChild(createEl("p", "timeline-description", exp.description));
        }
        expList.appendChild(li);
      });
    }

    // Formação
    const eduList = document.getElementById("education-list");
    eduList.innerHTML = "";
    if (!education.length) {
      eduList.appendChild(
        createEl("div", "empty-state", "Nenhuma formação cadastrada ainda.")
      );
    } else {
      education.forEach((edu) => {
        const card = createEl("article", "card");
        card.appendChild(createEl("h3", "card-title", edu.degree || "Curso / Formação"));
        const subParts = [edu.institution, edu.period].filter(Boolean);
        if (subParts.length) {
          card.appendChild(createEl("p", "card-subtitle", subParts.join(" • ")));
        }
        if (edu.description) {
          card.appendChild(createEl("p", "card-text", edu.description));
        }
        eduList.appendChild(card);
      });
    }

    // Habilidades
    const skillsList = document.getElementById("skills-list");
    skillsList.innerHTML = "";
    if (!skills.length) {
      skillsList.appendChild(
        createEl("div", "empty-state", "Nenhum grupo de habilidades cadastrado.")
      );
    } else {
      skills.forEach((group) => {
        const card = createEl("article", "card");
        card.appendChild(createEl("h3", "card-title", group.category || "Competências"));
        const ul = createEl("ul", "tags-list");
        (group.items || []).forEach((skill) => {
          if (!skill) return;
          ul.appendChild(createEl("li", "tag", skill));
        });
        card.appendChild(ul);
        skillsList.appendChild(card);
      });
    }

    // Projetos
    const projectsList = document.getElementById("projects-list");
    projectsList.innerHTML = "";
    if (!projects.length) {
      projectsList.appendChild(
        createEl("div", "empty-state", "Nenhum projeto em destaque cadastrado.")
      );
    } else {
      projects.forEach((proj) => {
        const card = createEl("article", "card");
        card.appendChild(createEl("h3", "card-title", proj.title || "Projeto"));
        if (proj.description) {
          card.appendChild(createEl("p", "card-text", proj.description));
        }

        if (Array.isArray(proj.tags) && proj.tags.length) {
          const ul = createEl("ul", "tags-list");
          proj.tags.forEach((tag) => {
            if (tag) ul.appendChild(createEl("li", "tag", tag));
          });
          card.appendChild(ul);
        }

        const liveUrl = safeUrl(proj.url);
        const repoUrl = safeUrl(proj.repoUrl);
        if (liveUrl || repoUrl) {
          const links = createEl("div", "project-links");
          if (liveUrl) {
            const a = createEl("a", "text-link", "Ver projeto →");
            a.href = liveUrl;
            a.target = "_blank";
            a.rel = "noopener noreferrer";
            links.appendChild(a);
          }
          if (repoUrl) {
            const a = createEl("a", "text-link", "Código no GitHub →");
            a.href = repoUrl;
            a.target = "_blank";
            a.rel = "noopener noreferrer";
            links.appendChild(a);
          }
          card.appendChild(links);
        }

        projectsList.appendChild(card);
      });
    }

    // Contato
    renderContactSection(profile);
  }

  function renderContactSection(profile) {
    const container = document.getElementById("contact-methods");
    container.innerHTML = "";

    if (profile.email?.trim()) {
      const email = profile.email.trim();
      const item = createEl("div", "contact-item");
      const info = createEl("div");
      info.appendChild(createEl("span", "contact-item-label", "E-mail"));
      const a = createEl("a", "contact-item-value", email);
      a.href = `mailto:${email}`;
      info.appendChild(a);
      item.appendChild(info);

      const copyBtn = createEl("button", "btn btn-outline btn-sm copy-btn", "Copiar");
      copyBtn.type = "button";
      copyBtn.setAttribute("aria-label", `Copiar e-mail ${email}`);
      copyBtn.addEventListener("click", () => copyText(email, "E-mail copiado!"));
      item.appendChild(copyBtn);
      container.appendChild(item);
    }

    if (profile.phone?.trim()) {
      const phone = profile.phone.trim();
      const digits = phone.replace(/\D/g, "");
      const item = createEl("div", "contact-item");
      const info = createEl("div");
      info.appendChild(createEl("span", "contact-item-label", "Telefone / WhatsApp"));
      const a = createEl("a", "contact-item-value", phone);
      a.href = digits ? `tel:+${digits}` : "#contato";
      info.appendChild(a);
      item.appendChild(info);

      const copyBtn = createEl("button", "btn btn-outline btn-sm copy-btn", "Copiar");
      copyBtn.type = "button";
      copyBtn.setAttribute("aria-label", `Copiar telefone ${phone}`);
      copyBtn.addEventListener("click", () => copyText(phone, "Telefone copiado!"));
      item.appendChild(copyBtn);
      container.appendChild(item);
    }

    [
      ["LinkedIn", profile.linkedin],
      ["GitHub", profile.github],
      ["Portfólio", profile.website]
    ].forEach(([label, rawUrl]) => {
      const valid = safeUrl(rawUrl);
      if (!valid) return;
      const item = createEl("div", "contact-item");
      const info = createEl("div");
      info.appendChild(createEl("span", "contact-item-label", label));
      const a = createEl("a", "contact-item-value", valid.replace(/^https?:\/\//, ""));
      a.href = valid;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      info.appendChild(a);
      item.appendChild(info);

      const visit = createEl("a", "btn btn-subtle btn-sm", "Abrir");
      visit.href = valid;
      visit.target = "_blank";
      visit.rel = "noopener noreferrer";
      item.appendChild(visit);
      container.appendChild(item);
    });

    if (!container.children.length) {
      container.appendChild(
        createEl("div", "empty-state", "Adicione seus canais de contato na Área Administrativa.")
      );
    }
  }

  let toastTimer = null;
  function showToast(message) {
    const toast = document.getElementById("toast");
    const sr = document.getElementById("sr-status");
    if (sr) sr.textContent = message;
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 3000);
  }

  async function copyText(text, successMsg) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const tmp = document.createElement("textarea");
        tmp.value = text;
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand("copy");
        document.body.removeChild(tmp);
      }
      showToast(successMsg || "Copiado!");
    } catch {
      showToast("Não foi possível copiar automaticamente.");
    }
  }

  function initTheme() {
    const toggleBtn = document.getElementById("theme-toggle");
    let preferred = "light";
    try {
      const stored = localStorage.getItem(THEME_KEY);
      if (stored === "dark" || stored === "light") {
        preferred = stored;
      } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
        preferred = "dark";
      }
    } catch {
      // Padrão claro
    }

    function applyTheme(theme) {
      document.documentElement.setAttribute("data-theme", theme);
      if (toggleBtn) {
        toggleBtn.setAttribute("aria-pressed", String(theme === "dark"));
      }
    }

    applyTheme(preferred);

    toggleBtn?.addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {
        // Ignora
      }
      showToast(next === "dark" ? "Tema escuro ativado" : "Tema claro ativado");
    });
  }

  function initMobileNav() {
    const navToggle = document.getElementById("nav-toggle");
    const nav = document.getElementById("primary-nav");
    if (!navToggle || !nav) return;

    function closeNav() {
      nav.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "Abrir menu de navegação");
    }

    navToggle.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
      navToggle.setAttribute("aria-label", isOpen ? "Fechar menu de navegação" : "Abrir menu de navegação");
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeNav);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        closeNav();
        navToggle.focus();
      }
    });
  }

  function initPrint() {
    const btn = document.getElementById("print-cv-btn");
    btn?.addEventListener("click", () => window.print());
  }

  window.ResumeApp = {
    getData: () => cloneData(currentData),
    saveData: saveDataLocally,
    resetData: resetDataToDefault,
    showToast,
    copyText,
    safeUrl
  };

  document.addEventListener("DOMContentLoaded", async () => {
    initTheme();
    initMobileNav();
    initPrint();
    await loadInitialData();
    renderResume(currentData);
    document.dispatchEvent(new CustomEvent("resume:ready"));
  });
})();
