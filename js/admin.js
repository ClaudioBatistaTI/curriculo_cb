/**
 * Área Administrativa do Currículo:
 * - Edição em tempo real de todas as seções
 * - Reordenação acessível por botões, inclusão e exclusão
 * - Upload/redimensionamento de foto de perfil no cliente
 * - Exportação/Importação de data/resume.json para hospedagem no GitHub Pages
 */
(function () {
  "use strict";

  let draft = null;
  let lastFocusedTrigger = null;

  const modal = () => document.getElementById("admin-modal");
  const panel = () => document.querySelector(".admin-panel");

  function uid(prefix) {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  }

  function commitDraft() {
    window.ResumeApp.saveData(draft);
    updateJsonPreview();
    const indicator = document.getElementById("save-indicator");
    if (indicator) {
      const now = new Date();
      const time = now.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
      indicator.textContent = `Salvo localmente às ${time}`;
    }
  }

  function updateJsonPreview() {
    const box = document.getElementById("json-preview-box");
    if (box && draft) {
      box.value = JSON.stringify(draft, null, 2);
    }
  }

  // =========================================================================
  // Abertura, Fechamento, Foco e Abas Acessíveis
  // =========================================================================
  function openAdmin(triggerEl) {
    lastFocusedTrigger = triggerEl || document.activeElement;
    draft = window.ResumeApp.getData();
    populateAllForms();

    const overlay = modal();
    overlay.hidden = false;
    document.body.classList.add("modal-open");

    const closeBtn = document.getElementById("close-admin-btn");
    requestAnimationFrame(() => {
      closeBtn?.focus();
    });
  }

  function closeAdmin() {
    const overlay = modal();
    if (overlay.hidden) return;
    overlay.hidden = true;
    document.body.classList.remove("modal-open");
    if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === "function") {
      lastFocusedTrigger.focus();
    }
  }

  function initModalAndTabs() {
    document.querySelectorAll(".admin-trigger").forEach((btn) => {
      btn.addEventListener("click", () => openAdmin(btn));
    });

    document.getElementById("close-admin-btn")?.addEventListener("click", closeAdmin);
    document.getElementById("done-admin-btn")?.addEventListener("click", closeAdmin);
    document.querySelectorAll("[data-admin-close]").forEach((el) => {
      el.addEventListener("click", closeAdmin);
    });

    document.addEventListener("keydown", (e) => {
      // Atalho Ctrl+Shift+A para abrir rapidamente o painel admin
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "a") {
        e.preventDefault();
        if (modal().hidden) openAdmin();
        else closeAdmin();
        return;
      }

      if (modal().hidden) return;

      if (e.key === "Escape") {
        e.preventDefault();
        closeAdmin();
        return;
      }

      // Focus trap dentro do painel administrativo
      if (e.key === "Tab") {
        const focusables = panel().querySelectorAll(
          'button:not([disabled]):not([tabindex="-1"]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), a[href], [tabindex="0"]'
        );
        const visible = Array.from(focusables).filter((el) => el.offsetParent !== null);
        if (!visible.length) return;
        const first = visible[0];
        const last = visible[visible.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    // Abas acessíveis (clique e setas do teclado)
    const tabs = Array.from(document.querySelectorAll(".admin-tab"));
    const panels = Array.from(document.querySelectorAll(".admin-tabpanel"));

    function activateTab(tab) {
      const targetId = `tab-${tab.dataset.tab}`;
      tabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
        t.setAttribute("tabindex", active ? "0" : "-1");
      });
      panels.forEach((p) => {
        p.hidden = p.id !== targetId;
      });
      if (tab.dataset.tab === "publicar") {
        updateJsonPreview();
      }
    }

    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => activateTab(tab));
      tab.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          const next = tabs[(index + 1) % tabs.length];
          next.focus();
          activateTab(next);
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          const prev = tabs[(index - 1 + tabs.length) % tabs.length];
          prev.focus();
          activateTab(prev);
        }
      });
    });
  }

  // =========================================================================
  // Helpers de Formulário e Listas Dinâmicas
  // =========================================================================
  function createField({ label, type = "text", value = "", placeholder = "", rows = 3, fullWidth = false, onInput }) {
    const wrap = document.createElement("div");
    wrap.className = `form-field${fullWidth ? " form-field-full" : ""}`;

    const id = uid("fld");
    const lbl = document.createElement("label");
    lbl.htmlFor = id;
    lbl.textContent = label;
    wrap.appendChild(lbl);

    const input = type === "textarea" ? document.createElement("textarea") : document.createElement("input");
    if (type !== "textarea") input.type = type;
    else input.rows = rows;

    input.id = id;
    input.value = value || "";
    input.placeholder = placeholder;
    input.addEventListener("input", () => onInput(input.value));
    wrap.appendChild(input);

    return wrap;
  }

  function createItemCard({ title, index, total, onMoveUp, onMoveDown, onRemove, fields }) {
    const card = document.createElement("div");
    card.className = "admin-item-card";

    const toolbar = document.createElement("div");
    toolbar.className = "admin-item-toolbar";

    const titleEl = document.createElement("span");
    titleEl.className = "admin-item-title";
    titleEl.textContent = title;
    toolbar.appendChild(titleEl);

    const actions = document.createElement("div");
    actions.className = "admin-item-actions";

    const upBtn = document.createElement("button");
    upBtn.type = "button";
    upBtn.className = "admin-mini-btn";
    upBtn.textContent = "↑";
    upBtn.setAttribute("aria-label", `Mover ${title} para cima`);
    upBtn.disabled = index === 0;
    upBtn.addEventListener("click", onMoveUp);

    const downBtn = document.createElement("button");
    downBtn.type = "button";
    downBtn.className = "admin-mini-btn";
    downBtn.textContent = "↓";
    downBtn.setAttribute("aria-label", `Mover ${title} para baixo`);
    downBtn.disabled = index === total - 1;
    downBtn.addEventListener("click", onMoveDown);

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "admin-mini-btn is-danger";
    delBtn.textContent = "Excluir";
    delBtn.setAttribute("aria-label", `Excluir ${title}`);
    delBtn.addEventListener("click", onRemove);

    actions.append(upBtn, downBtn, delBtn);
    toolbar.appendChild(actions);
    card.appendChild(toolbar);

    const grid = document.createElement("div");
    grid.className = "form-grid";
    fields.forEach((f) => grid.appendChild(f));
    card.appendChild(grid);

    return card;
  }

  function swapItems(arr, i, j) {
    if (i < 0 || j < 0 || i >= arr.length || j >= arr.length) return;
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }

  // =========================================================================
  // Preenchimento e Eventos das Abas
  // =========================================================================
  function populateAllForms() {
    populateProfileForm();
    populateAboutForm();
    renderExperienceList();
    renderEducationList();
    renderSkillsList();
    renderProjectsList();
    updateJsonPreview();
  }

  function populateProfileForm() {
    const p = draft.profile;
    const m = draft.meta;

    const map = [
      ["input-fullName", "fullName"],
      ["input-role", "role"],
      ["input-headline", "headline"],
      ["input-location", "location"],
      ["input-email", "email"],
      ["input-phone", "phone"],
      ["input-linkedin", "linkedin"],
      ["input-github", "github"],
      ["input-website", "website"],
      ["input-avatarUrl", "avatarUrl"]
    ];

    map.forEach(([elId, key]) => {
      const el = document.getElementById(elId);
      if (el) el.value = p[key] || "";
    });

    document.getElementById("input-accentColor").value = m.accentColor || "#0f766e";
    document.getElementById("input-showAvailability").checked = Boolean(m.showAvailability);
    document.getElementById("input-availabilityText").value = m.availabilityText || "";
  }

  function bindProfileEvents() {
    const profileInputs = [
      ["input-fullName", "fullName"],
      ["input-role", "role"],
      ["input-headline", "headline"],
      ["input-location", "location"],
      ["input-email", "email"],
      ["input-phone", "phone"],
      ["input-linkedin", "linkedin"],
      ["input-github", "github"],
      ["input-website", "website"],
      ["input-avatarUrl", "avatarUrl"]
    ];

    profileInputs.forEach(([elId, key]) => {
      document.getElementById(elId)?.addEventListener("input", (e) => {
        draft.profile[key] = e.target.value;
        commitDraft();
      });
    });

    document.getElementById("input-accentColor")?.addEventListener("input", (e) => {
      draft.meta.accentColor = e.target.value;
      commitDraft();
    });

    document.querySelectorAll(".color-swatch").forEach((swatch) => {
      swatch.addEventListener("click", () => {
        const color = swatch.dataset.color;
        document.getElementById("input-accentColor").value = color;
        draft.meta.accentColor = color;
        commitDraft();
      });
    });

    document.getElementById("input-showAvailability")?.addEventListener("change", (e) => {
      draft.meta.showAvailability = e.target.checked;
      commitDraft();
    });

    document.getElementById("input-availabilityText")?.addEventListener("input", (e) => {
      draft.meta.availabilityText = e.target.value;
      commitDraft();
    });

    // Redimensionamento da foto no navegador para manter o JSON leve
    document.getElementById("input-avatarFile")?.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const maxSide = 320;
          const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
          const canvas = document.createElement("canvas");
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
          draft.profile.avatarUrl = dataUrl;
          document.getElementById("input-avatarUrl").value = dataUrl;
          commitDraft();
          window.ResumeApp.showToast("Foto atualizada!");
        };
        img.src = String(reader.result);
      };
      reader.readAsDataURL(file);
      e.target.value = "";
    });

    document.getElementById("clear-avatar-btn")?.addEventListener("click", () => {
      draft.profile.avatarUrl = "";
      document.getElementById("input-avatarUrl").value = "";
      commitDraft();
      window.ResumeApp.showToast("Foto removida. Exibindo iniciais.");
    });
  }

  function populateAboutForm() {
    document.getElementById("input-aboutSummary").value = draft.about.summary || "";
    renderHighlightsList();
  }

  function renderHighlightsList() {
    const container = document.getElementById("admin-highlights-list");
    container.innerHTML = "";
    const list = draft.about.highlights;

    list.forEach((item, index) => {
      const card = createItemCard({
        title: `Destaque #${index + 1}`,
        index,
        total: list.length,
        onMoveUp: () => {
          swapItems(list, index, index - 1);
          renderHighlightsList();
          commitDraft();
        },
        onMoveDown: () => {
          swapItems(list, index, index + 1);
          renderHighlightsList();
          commitDraft();
        },
        onRemove: () => {
          list.splice(index, 1);
          renderHighlightsList();
          commitDraft();
        },
        fields: [
          createField({
            label: "Valor / Métrica",
            value: item.value,
            placeholder: "Ex: 6+ anos",
            onInput: (val) => {
              item.value = val;
              commitDraft();
            }
          }),
          createField({
            label: "Descrição curta",
            value: item.label,
            placeholder: "Ex: Experiência em Front-end",
            onInput: (val) => {
              item.label = val;
              commitDraft();
            }
          })
        ]
      });
      container.appendChild(card);
    });
  }

  function renderExperienceList() {
    const container = document.getElementById("admin-experience-list");
    container.innerHTML = "";
    const list = draft.experience;

    list.forEach((item, index) => {
      const card = createItemCard({
        title: item.role ? `${item.role}` : `Experiência #${index + 1}`,
        index,
        total: list.length,
        onMoveUp: () => {
          swapItems(list, index, index - 1);
          renderExperienceList();
          commitDraft();
        },
        onMoveDown: () => {
          swapItems(list, index, index + 1);
          renderExperienceList();
          commitDraft();
        },
        onRemove: () => {
          list.splice(index, 1);
          renderExperienceList();
          commitDraft();
        },
        fields: [
          createField({
            label: "Cargo",
            value: item.role,
            placeholder: "Ex: Desenvolvedor(a) Front-end",
            onInput: (val) => {
              item.role = val;
              commitDraft();
            }
          }),
          createField({
            label: "Empresa / Organização",
            value: item.company,
            placeholder: "Ex: Empresa XYZ",
            onInput: (val) => {
              item.company = val;
              commitDraft();
            }
          }),
          createField({
            label: "Período",
            value: item.period,
            placeholder: "Ex: Jan 2022 — Atual",
            onInput: (val) => {
              item.period = val;
              commitDraft();
            }
          }),
          createField({
            label: "Localidade / Modelo",
            value: item.location,
            placeholder: "Ex: Remoto ou São Paulo, SP",
            onInput: (val) => {
              item.location = val;
              commitDraft();
            }
          }),
          createField({
            label: "Atividades e resultados",
            type: "textarea",
            rows: 3,
            fullWidth: true,
            value: item.description,
            placeholder: "Descreva suas responsabilidades e conquistas...",
            onInput: (val) => {
              item.description = val;
              commitDraft();
            }
          })
        ]
      });
      container.appendChild(card);
    });
  }

  function renderEducationList() {
    const container = document.getElementById("admin-education-list");
    container.innerHTML = "";
    const list = draft.education;

    list.forEach((item, index) => {
      const card = createItemCard({
        title: item.degree ? `${item.degree}` : `Formação #${index + 1}`,
        index,
        total: list.length,
        onMoveUp: () => {
          swapItems(list, index, index - 1);
          renderEducationList();
          commitDraft();
        },
        onMoveDown: () => {
          swapItems(list, index, index + 1);
          renderEducationList();
          commitDraft();
        },
        onRemove: () => {
          list.splice(index, 1);
          renderEducationList();
          commitDraft();
        },
        fields: [
          createField({
            label: "Curso / Certificação",
            value: item.degree,
            placeholder: "Ex: Ciência da Computação",
            onInput: (val) => {
              item.degree = val;
              commitDraft();
            }
          }),
          createField({
            label: "Instituição",
            value: item.institution,
            placeholder: "Ex: USP / Alura / W3C",
            onInput: (val) => {
              item.institution = val;
              commitDraft();
            }
          }),
          createField({
            label: "Período",
            value: item.period,
            placeholder: "Ex: 2019 — 2023",
            onInput: (val) => {
              item.period = val;
              commitDraft();
            }
          }),
          createField({
            label: "Detalhes (opcional)",
            value: item.description,
            placeholder: "Ênfase, TCC ou competências adquiridas",
            onInput: (val) => {
              item.description = val;
              commitDraft();
            }
          })
        ]
      });
      container.appendChild(card);
    });
  }

  function renderSkillsList() {
    const container = document.getElementById("admin-skills-list");
    container.innerHTML = "";
    const list = draft.skills;

    list.forEach((item, index) => {
      const card = createItemCard({
        title: item.category ? `${item.category}` : `Grupo #${index + 1}`,
        index,
        total: list.length,
        onMoveUp: () => {
          swapItems(list, index, index - 1);
          renderSkillsList();
          commitDraft();
        },
        onMoveDown: () => {
          swapItems(list, index, index + 1);
          renderSkillsList();
          commitDraft();
        },
        onRemove: () => {
          list.splice(index, 1);
          renderSkillsList();
          commitDraft();
        },
        fields: [
          createField({
            label: "Categoria",
            value: item.category,
            placeholder: "Ex: Front-end, Design, Idiomas",
            fullWidth: true,
            onInput: (val) => {
              item.category = val;
              commitDraft();
            }
          }),
          createField({
            label: "Habilidades (separadas por vírgula)",
            value: (item.items || []).join(", "),
            placeholder: "HTML5, CSS3, JavaScript, Acessibilidade",
            fullWidth: true,
            onInput: (val) => {
              item.items = val
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean);
              commitDraft();
            }
          })
        ]
      });
      container.appendChild(card);
    });
  }

  function renderProjectsList() {
    const container = document.getElementById("admin-projects-list");
    container.innerHTML = "";
    const list = draft.projects;

    list.forEach((item, index) => {
      const card = createItemCard({
        title: item.title ? `${item.title}` : `Projeto #${index + 1}`,
        index,
        total: list.length,
        onMoveUp: () => {
          swapItems(list, index, index - 1);
          renderProjectsList();
          commitDraft();
        },
        onMoveDown: () => {
          swapItems(list, index, index + 1);
          renderProjectsList();
          commitDraft();
        },
        onRemove: () => {
          list.splice(index, 1);
          renderProjectsList();
          commitDraft();
        },
        fields: [
          createField({
            label: "Nome do projeto",
            value: item.title,
            placeholder: "Ex: Sistema de Design Minimalista",
            onInput: (val) => {
              item.title = val;
              commitDraft();
            }
          }),
          createField({
            label: "Tecnologias (separadas por vírgula)",
            value: (item.tags || []).join(", "),
            placeholder: "HTML, CSS, JavaScript",
            onInput: (val) => {
              item.tags = val
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean);
              commitDraft();
            }
          }),
          createField({
            label: "Link do projeto online (URL)",
            type: "url",
            value: item.url,
            placeholder: "https://...",
            onInput: (val) => {
              item.url = val;
              commitDraft();
            }
          }),
          createField({
            label: "Repositório GitHub (URL)",
            type: "url",
            value: item.repoUrl,
            placeholder: "https://github.com/...",
            onInput: (val) => {
              item.repoUrl = val;
              commitDraft();
            }
          }),
          createField({
            label: "Descrição do projeto",
            type: "textarea",
            rows: 2,
            fullWidth: true,
            value: item.description,
            placeholder: "Qual problema o projeto resolve e qual foi o resultado?",
            onInput: (val) => {
              item.description = val;
              commitDraft();
            }
          })
        ]
      });
      container.appendChild(card);
    });
  }

  function bindDynamicSectionsAndPublish() {
    document.getElementById("input-aboutSummary")?.addEventListener("input", (e) => {
      draft.about.summary = e.target.value;
      commitDraft();
    });

    document.getElementById("add-highlight-btn")?.addEventListener("click", () => {
      if (draft.about.highlights.length >= 4) {
        window.ResumeApp.showToast("Limite recomendado de 4 destaques atingido.");
        return;
      }
      draft.about.highlights.push({ value: "Novo", label: "Descrição do indicador" });
      renderHighlightsList();
      commitDraft();
    });

    document.getElementById("add-experience-btn")?.addEventListener("click", () => {
      draft.experience.unshift({
        id: uid("exp"),
        role: "Novo Cargo",
        company: "Empresa",
        location: "Remoto",
        period: "2026 — Atual",
        description: ""
      });
      renderExperienceList();
      commitDraft();
    });

    document.getElementById("add-education-btn")?.addEventListener("click", () => {
      draft.education.unshift({
        id: uid("edu"),
        degree: "Novo Curso / Formação",
        institution: "Instituição",
        period: "2026",
        description: ""
      });
      renderEducationList();
      commitDraft();
    });

    document.getElementById("add-skill-btn")?.addEventListener("click", () => {
      draft.skills.push({
        id: uid("sk"),
        category: "Nova Categoria",
        items: ["Habilidade 1", "Habilidade 2"]
      });
      renderSkillsList();
      commitDraft();
    });

    document.getElementById("add-project-btn")?.addEventListener("click", () => {
      draft.projects.unshift({
        id: uid("proj"),
        title: "Novo Projeto",
        description: "",
        tags: ["Web"],
        url: "",
        repoUrl: ""
      });
      renderProjectsList();
      commitDraft();
    });

    // Exportar resume.json
    document.getElementById("export-json-btn")?.addEventListener("click", () => {
      const jsonStr = JSON.stringify(draft, null, 2);
      const blob = new Blob([jsonStr], { type: "application/json;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "resume.json";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      window.ResumeApp.showToast("Arquivo resume.json baixado!");
    });

    // Copiar JSON
    document.getElementById("copy-json-btn")?.addEventListener("click", () => {
      window.ResumeApp.copyText(JSON.stringify(draft, null, 2), "JSON copiado para a área de transferência!");
    });

    // Importar JSON
    document.getElementById("import-json-input")?.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          window.ResumeApp.saveData(parsed);
          draft = window.ResumeApp.getData();
          populateAllForms();
          window.ResumeApp.showToast("Dados importados com sucesso!");
        } catch {
          window.ResumeApp.showToast("Arquivo JSON inválido.");
        }
      };
      reader.readAsText(file);
      e.target.value = "";
    });

    // Restaurar padrão
    document.getElementById("reset-data-btn")?.addEventListener("click", () => {
      if (!window.confirm("Deseja restaurar os dados de exemplo e apagar suas edições locais?")) {
        return;
      }
      draft = window.ResumeApp.resetData();
      populateAllForms();
      updateJsonPreview();
      window.ResumeApp.showToast("Dados padrão restaurados.");
    });
  }

  document.addEventListener("resume:ready", () => {
    initModalAndTabs();
    bindProfileEvents();
    bindDynamicSectionsAndPublish();

    // Permite abrir o painel admin diretamente via URL (?admin=1 ou #admin)
    const params = new URLSearchParams(window.location.search);
    if (params.get("admin") === "1" || window.location.hash === "#admin") {
      openAdmin();
    }
  });
})();
