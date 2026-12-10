/**
 * Dados padrão do currículo usados como fallback (por exemplo, ao abrir index.html via file://)
 * e ao restaurar o modelo inicial na área administrativa.
 */
window.DEFAULT_RESUME_DATA = {
  meta: {
    accentColor: "#0f766e",
    showAvailability: true,
    availabilityText: "Disponível para oportunidades e projetos"
  },
  profile: {
    fullName: "Mariana Costa",
    role: "Product Designer & Desenvolvedora Front-end",
    headline: "Transformo problemas complexos em interfaces digitais minimalistas, acessíveis e centradas nas pessoas.",
    location: "São Paulo, SP — Brasil (Remoto / Híbrido)",
    avatarUrl: "",
    email: "mariana.costa@exemplo.com",
    phone: "+55 (11) 99999-0000",
    linkedin: "https://linkedin.com/in/marianacosta",
    github: "https://github.com/marianacosta",
    website: "https://marianacosta.dev"
  },
  about: {
    summary: "Profissional com mais de 6 anos de experiência conectando design de interface, arquitetura front-end e acessibilidade web (WCAG). Atuo do discovery à entrega em produção, com foco em performance, sistemas de design escaláveis e código limpo.",
    highlights: [
      { value: "6+ anos", label: "Experiência em Produtos Digitais" },
      { value: "30+", label: "Projetos Entregues" },
      { value: "WCAG AA", label: "Foco em Acessibilidade" }
    ]
  },
  experience: [
    {
      id: "exp-1",
      role: "Senior Front-end Engineer & UI Designer",
      company: "Estúdio Horizonte Digital",
      location: "Remoto",
      period: "Jan 2023 — Atual",
      description: "Liderança técnica no desenvolvimento de aplicações web responsivas e Design System multi-marca.\n• Redução de 42% no tempo de carregamento (Core Web Vitals) com otimização de assets e CSS modular.\n• Implementação de padrões WCAG 2.1 AA em toda a suíte de produtos."
    },
    {
      id: "exp-2",
      role: "Desenvolvedora Front-end Pleno",
      company: "ConectaTech Soluções",
      location: "São Paulo, SP",
      period: "Mar 2020 — Dez 2022",
      description: "Desenvolvimento de portais institucionais, dashboards analíticos e fluxos de onboarding mobile-first.\n• Colaboração direta com equipes de produto e pesquisa para validar protótipos interativos.\n• Padronização de componentes acessíveis reutilizáveis."
    },
    {
      id: "exp-3",
      role: "Web Designer Júnior",
      company: "Agência Traço",
      location: "São Paulo, SP",
      period: "Fev 2019 — Fev 2020",
      description: "Criação de landing pages de alta conversão, prototipação no Figma e codificação semântica em HTML5, CSS3 e JavaScript."
    }
  ],
  education: [
    {
      id: "edu-1",
      degree: "Bacharelado em Design Digital",
      institution: "Universidade Anhembi Morumbi",
      period: "2015 — 2018",
      description: "Ênfase em Arquitetura da Informação, Usabilidade e Interfaces Digitais."
    },
    {
      id: "edu-2",
      degree: "Especialização em Acessibilidade Web (WCAG 2.1)",
      institution: "W3C / Formação Livre",
      period: "2022",
      description: "Auditorias de acessibilidade, navegação por teclado, leitores de tela e semântica ARIA."
    }
  ],
  skills: [
    {
      id: "sk-1",
      category: "Front-end & Web",
      items: ["HTML5 Semântico", "CSS3 / Flexbox / Grid", "JavaScript (ES6+)", "TypeScript", "React", "Acessibilidade (WCAG)"]
    },
    {
      id: "sk-2",
      category: "Design & Produto",
      items: ["UI/UX Design", "Design Systems", "Figma", "Prototipação", "Arquitetura da Informação", "Mobile-first"]
    },
    {
      id: "sk-3",
      category: "Ferramentas & Idiomas",
      items: ["Git & GitHub", "GitHub Pages", "SEO Técnico", "Português (Nativo)", "Inglês (Avançado)"]
    }
  ],
  projects: [
    {
      id: "proj-1",
      title: "Minimal Design System",
      description: "Biblioteca de tokens de design e componentes web acessíveis sem dependências externas, pronta para uso em projetos estáticos.",
      tags: ["HTML5", "CSS Variables", "Acessibilidade"],
      url: "https://github.com/marianacosta",
      repoUrl: "https://github.com/marianacosta"
    },
    {
      id: "proj-2",
      title: "Portal Cívico Aberto",
      description: "Interface responsiva focada em leitura clara de dados públicos, com suporte completo a alto contraste e navegação por teclado.",
      tags: ["JavaScript", "UX Writing", "Performance"],
      url: "https://marianacosta.dev",
      repoUrl: ""
    }
  ]
};
