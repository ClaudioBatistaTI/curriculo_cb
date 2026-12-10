# Landing Page de Currículo Minimalista com Área Administrativa

Landing page de currículo profissional desenvolvida com HTML5 semântico, CSS3 moderno e JavaScript puro (sem dependências externas), projetada com foco em **minimalismo**, **performance**, **acessibilidade (WCAG 2.1)** e **usabilidade para Web e Mobile**.

Preparada para publicação gratuita e imediata no **GitHub Pages**.

---

## Recursos incluídos

- **Design minimalista e responsivo** (Mobile-first, grade fluida, alvos de toque de no mínimo 44x44px).
- **Tema Claro e Escuro** com respeito automático à preferência do sistema (`prefers-color-scheme`) e botão de alternância.
- **Acessibilidade completa**: link *Pular para o conteúdo*, estrutura semântica (`header`, `nav`, `main`, `section`, `footer`), foco visível, navegação por teclado nas abas e modal com *focus trap*, além de anúncios para leitores de tela (`aria-live`).
- **Área Administrativa integrada** (`Editar Currículo` no cabeçalho/rodapé, atalho `Ctrl + Shift + A` ou `?admin=1`):
  - Edição em tempo real de **Perfil, Cor de destaque, Foto (URL ou upload local), Sobre & Destaques, Experiência, Formação, Habilidades e Projetos**.
  - Inclusão, exclusão e reordenação (`↑` / `↓`) de itens.
  - Persistência automática no `localStorage` do navegador.
  - Exportação e importação do arquivo `resume.json`.
- **Impressão / Salvar como PDF** otimizada via `@media print`.

---

## Estrutura de arquivos

```text
.
├── index.html            # Página principal + interface da área administrativa
├── 404.html              # Página de erro amigável para GitHub Pages
├── favicon.svg           # Ícone vetorial leve
├── robots.txt            # Permissão padrão para indexação
├── .nojekyll             # Desativa processamento Jekyll no GitHub Pages
├── .gitignore            # Arquivos ignorados pelo Git
├── css/
│   └── styles.css        # Estilos minimalistas, responsivos, tema escuro e impressão
├── js/
│   ├── default-data.js   # Dados iniciais de fallback (funciona mesmo via file://)
│   ├── app.js            # Renderização segura, tema, navegação mobile e cópia de contatos
│   └── admin.js          # Lógica da área administrativa e exportação/importação JSON
└── data/
    └── resume.json       # Fonte de dados pública do currículo no GitHub Pages
```

---

## Como atualizar os dados do seu currículo

1. Abra o site no navegador e clique em **Editar Currículo** (ou pressione `Ctrl + Shift + A`).
2. Preencha suas informações nas abas disponíveis — você verá a página atualizar em tempo real.
3. Acesse a aba **Publicar & GitHub** e clique em **Baixar `resume.json`**.
4. Substitua o arquivo `data/resume.json` do repositório pelo arquivo baixado e envie para o GitHub.

> **Dica:** Enquanto você edita no seu navegador, tudo fica salvo localmente no `localStorage`. Ao atualizar `data/resume.json` no GitHub, qualquer pessoa que visitar seu link verá suas informações atualizadas.

---

## Como hospedar gratuitamente no GitHub Pages

1. Crie um repositório no [GitHub](https://github.com/new) (por exemplo: `curriculo` ou `seu-usuario.github.io`).
2. Inicialize o Git nesta pasta e envie os arquivos:

```bash
git init
git add .
git commit -m "feat: adiciona landing page de currículo com área administrativa"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/SEU-REPOSITORIO.git
git push -u origin main
```

3. No GitHub, acesse **Settings → Pages**.
4. Em **Build and deployment**:
   - **Source**: `Deploy from a branch`
   - **Branch**: `main` e pasta `/ (root)`
5. Clique em **Save**. Em cerca de 1 a 2 minutos o site estará disponível no endereço exibido pelo GitHub Pages.
