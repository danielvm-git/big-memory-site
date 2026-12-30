// Dados que não mudam com o idioma: comandos, agentes e fontes.

export const SITE = "https://bigmemory.bigbase.click";
export const GUIDE = "https://vshulcz.github.io/deja-vu/guide";
export const LINKS = {
  deja: "https://github.com/vshulcz/deja-vu",
  app: "https://github.com/danielvm-git/big-memoria",
  code: "https://github.com/danielvm-git/big-memory-site",
  issues: "https://github.com/vshulcz/deja-vu/issues",
  discussions: "https://github.com/vshulcz/deja-vu/discussions",
  remember: `${GUIDE}/does-my-agent-remember.html`,
  start: `${GUIDE}/getting-started.html`,
  agents: `${GUIDE}/agents.html`,
  privacy: `${GUIDE}/privacy.html`,
  retention: "https://code.claude.com/docs/en/settings-reference",
};

export const OS = ["mac", "linux", "windows"];
export const OS_NAME = { mac: "Mac", linux: "Linux", windows: "Windows" };

const script = "curl -fsSL https://raw.githubusercontent.com/vshulcz/deja-vu/main/install.sh | sh";
export const INSTALL = {
  mac: { main: "brew install deja-vu", other: script },
  linux: { main: script, other: "brew install deja-vu" },
  windows: { main: "winget install vshulcz.deja-vu", other: "scoop install deja-vu" },
};

// Testado em Ubuntu 24.04: sem esta linha, um terminal novo não acha o deja.
export const PATH_LINE = `echo 'export PATH="$HOME/.local/bin:$PATH"' >> ~/.bashrc && source ~/.bashrc`;

const unixHide = 'echo "my-secrets" >> ~/.config/deja/exclude';
export const HIDE = {
  mac: unixHide,
  linux: unixHide,
  windows: 'Add-Content "$HOME\\.config\\deja\\exclude" "my-secrets"',
};
export const CLAUDE_SETTINGS = {
  mac: "~/.claude/settings.json",
  linux: "~/.claude/settings.json",
  windows: "%USERPROFILE%\\.claude\\settings.json",
};

export const CMD = {
  preview: "deja install --auto --dry-run",
  connect: "deja install --auto",
  some: "deja install claude-auto codex-auto",
  check: "deja doctor",
  search: 'deja "redis queue"',
  forget: "deja forget --session SESSION_ID",
  rebuild: "deja index --rebuild",
  undo: "deja uninstall --auto",
  retention: '"cleanupPeriodDays": 3650',
};

// tip: chave de uma dica própria em content/<idioma>.mjs. Vêm dos nossos testes de 29/12/2026.
export const AGENTS = [
  { id: "claude", name: "Claude Code", cmd: "claude", on: true },
  { id: "codex", name: "Codex", cmd: "codex", tip: "codex", on: true },
  { id: "cursor", name: "Cursor", on: true },
  { id: "opencode", name: "OpenCode", cmd: "opencode" },
  { id: "antigravity", name: "Antigravity", cmd: "agy", tip: "antigravity" },
  { id: "copilot", name: "Copilot CLI", cmd: "copilot" },
  { id: "zcode", name: "ZCode (GLM)", tip: "zcode" },
  { id: "mimo", name: "MiMo Code", cmd: "mimo", tip: "mimo" },
  { id: "pi", name: "Pi", cmd: "pi" },
  { id: "omp", name: "Oh My Pi", cmd: "omp" },
  { id: "hermes", name: "Hermes", cmd: "hermes" },
  { id: "gemini", name: "Gemini CLI", cmd: "gemini", tip: "gemini" },
];

export const LESSONS = ["0001-how-it-works", "0002-install", "0003-test-your-agents", "0004-protect-and-repair"];
