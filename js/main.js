/* ==========================================================================
   lovebai Personal Homepage — Interactive Logic
   ========================================================================== */

const CONFIG = {
  githubUsername: 'lovebai',
  timezone: 'Asia/Shanghai',
  maxRepos: 6,
  fallbackRepos: [
    {
      name: 'lovebai',
      description: '个人 GitHub 配置与规则仓库，包含 fail2ban、AdGuard Home PCDN 规则与 Google FCM Host。',
      html_url: 'https://github.com/lovebai/lovebai',
      language: 'Shell',
      stargazers_count: 0,
      forks_count: 0,
    },
  ],
};

const LANG_COLORS = {
  JavaScript: '#f1e05a',
  TypeScript: '#3178c6',
  Python: '#3572A5',
  Go: '#00ADD8',
  Rust: '#dea584',
  Shell: '#89e051',
  HTML: '#e34c26',
  CSS: '#563d7c',
  Vue: '#41b883',
  Java: '#b07219',
  'C++': '#f34b7d',
  C: '#555555',
  Dockerfile: '#384d54',
};

/* ---------- Theme Toggle ---------- */
function initTheme() {
  const btn = document.getElementById('theme-toggle');
  if (!btn) return;

  btn.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
  });
}

/* ---------- Live Clock & Greeting ---------- */
function initClock() {
  const clockEl = document.getElementById('live-clock');
  const dateEl = document.getElementById('live-date');
  const greetingEl = document.getElementById('greeting-text');
  const yearEl = document.getElementById('year');

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  function update() {
    const now = new Date();
    try {
      const timeStr = new Intl.DateTimeFormat('zh-CN', {
        timeZone: CONFIG.timezone,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      }).format(now);

      const dateStr = new Intl.DateTimeFormat('zh-CN', {
        timeZone: CONFIG.timezone,
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        weekday: 'long',
      }).format(now);

      const hour = Number(
        new Intl.DateTimeFormat('en-US', {
          timeZone: CONFIG.timezone,
          hour: 'numeric',
          hour12: false,
        }).format(now)
      );

      let greeting = '你好';
      if (hour >= 5 && hour < 12) greeting = '早安';
      else if (hour >= 12 && hour < 14) greeting = '午安';
      else if (hour >= 14 && hour < 19) greeting = '下午好';
      else greeting = '晚上好';

      if (clockEl) clockEl.textContent = timeStr;
      if (dateEl) dateEl.textContent = dateStr;
      if (greetingEl) greetingEl.textContent = greeting;
    } catch {
      if (clockEl) clockEl.textContent = now.toLocaleTimeString();
    }
  }

  update();
  setInterval(update, 1000);
}

/* ---------- Interactive Terminal ---------- */
const TERMINAL_COMMANDS = {
  whoami: [
    ['name', 'lovebai'],
    ['role', 'Tech Enthusiast · Self-Hosting & Networking'],
    ['github', '<a href="https://github.com/lovebai" target="_blank" rel="noopener noreferrer">github.com/lovebai</a>'],
    ['status', '持续折腾与记录中 ✨'],
  ],
  focus: [
    ['network', 'Mihomo / Clash 规则分流、AdGuard Home DNS 过滤'],
    ['security', 'Fail2ban 防护策略、Nginx Proxy Manager 反代'],
    ['homelab', 'Docker 容器化部署、Linux 日常运维自动化'],
  ],
  setup: [
    ['os', 'Linux / Windows (Git Bash & PowerShell 7)'],
    ['editor', 'VS Code / Terminal'],
    ['vcs', 'Git + GitHub Pages'],
    ['philosophy', '简洁、可控、可复用'],
  ],
  links: [
    ['profile', '<a href="https://github.com/lovebai" target="_blank" rel="noopener noreferrer">https://github.com/lovebai</a>'],
    ['repos', '<a href="https://github.com/lovebai?tab=repositories" target="_blank" rel="noopener noreferrer">https://github.com/lovebai?tab=repositories</a>'],
    ['rules', '<a href="https://github.com/lovebai/lovebai" target="_blank" rel="noopener noreferrer">https://github.com/lovebai/lovebai</a>'],
  ],
};

function initTerminal() {
  const body = document.getElementById('terminal-body');
  const tabs = document.querySelectorAll('.term-tab');
  if (!body || !tabs.length) return;

  function render(cmd) {
    const rows = TERMINAL_COMMANDS[cmd] || TERMINAL_COMMANDS.whoami;
    const linesHtml = rows
      .map(
        ([k, v]) =>
          `<div class="term-line"><span class="term-key">${k}</span><span class="term-val">${v}</span></div>`
      )
      .join('');

    body.innerHTML = `
      <div class="term-prompt">
        <span class="term-user">lovebai</span>@<span class="term-path">github</span>:~$ <span class="term-cmd">${cmd}</span><span class="term-cursor"></span>
      </div>
      ${linesHtml}
    `;
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      render(tab.dataset.cmd);
    });
  });

  render('whoami');
}

/* ---------- Copy Homepage Link ---------- */
function initCopyButton() {
  const btn = document.getElementById('copy-handle-btn');
  const label = document.getElementById('copy-handle-text');
  if (!btn || !label) return;

  btn.addEventListener('click', async () => {
    const url = window.location.href.startsWith('http')
      ? window.location.href
      : `https://github.com/${CONFIG.githubUsername}`;

    try {
      await navigator.clipboard.writeText(url);
      label.textContent = '已复制链接 ✓';
    } catch {
      label.textContent = `github.com/${CONFIG.githubUsername}`;
    }

    setTimeout(() => {
      label.textContent = '复制主页链接';
    }, 2000);
  });
}

/* ---------- GitHub API: Profile Stats & Repositories ---------- */
function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderRepos(repos) {
  const grid = document.getElementById('repos-grid');
  if (!grid) return;

  if (!repos || !repos.length) {
    grid.innerHTML = '<p class="card-subtitle">暂无公开仓库。</p>';
    return;
  }

  grid.innerHTML = repos
    .map((repo) => {
      const lang = repo.language || 'Config';
      const langColor = LANG_COLORS[lang] || '#94a3b8';
      const desc = repo.description
        ? escapeHtml(repo.description)
        : '暂无项目简介，点击前往 GitHub 查看详情。';

      return `
        <a href="${escapeHtml(repo.html_url)}" target="_blank" rel="noopener noreferrer" class="repo-card">
          <div>
            <div class="repo-top">
              <span class="repo-name">${escapeHtml(repo.name)}</span>
              <span class="repo-ext">↗</span>
            </div>
            <p class="repo-desc">${desc}</p>
          </div>
          <div class="repo-meta">
            <span class="repo-meta-item">
              <span class="lang-dot" style="background:${langColor}"></span>
              ${escapeHtml(lang)}
            </span>
            <span class="repo-meta-item" title="Stars">
              ★ ${repo.stargazers_count ?? 0}
            </span>
            <span class="repo-meta-item" title="Forks">
              ⑂ ${repo.forks_count ?? 0}
            </span>
          </div>
        </a>
      `;
    })
    .join('');
}

async function initGitHubData() {
  const userUrl = `https://api.github.com/users/${CONFIG.githubUsername}`;
  const reposUrl = `https://api.github.com/users/${CONFIG.githubUsername}/repos?sort=updated&per_page=12`;

  try {
    const [userRes, reposRes] = await Promise.all([
      fetch(userUrl),
      fetch(reposUrl),
    ]);

    if (userRes.ok) {
      const user = await userRes.json();
      const elRepos = document.getElementById('stat-repos');
      const elFollowers = document.getElementById('stat-followers');
      const elFollowing = document.getElementById('stat-following');
      const elBio = document.getElementById('hero-bio');

      if (elRepos) elRepos.textContent = String(user.public_repos ?? '--');
      if (elFollowers) elFollowers.textContent = String(user.followers ?? '--');
      if (elFollowing) elFollowing.textContent = String(user.following ?? '--');
      if (elBio && user.bio) elBio.textContent = user.bio;
    }

    if (reposRes.ok) {
      const allRepos = await reposRes.json();
      const filtered = allRepos
        .filter((r) => !r.archived)
        .sort((a, b) => (b.stargazers_count - a.stargazers_count) || (new Date(b.updated_at) - new Date(a.updated_at)))
        .slice(0, CONFIG.maxRepos);

      renderRepos(filtered.length ? filtered : CONFIG.fallbackRepos);
    } else {
      renderRepos(CONFIG.fallbackRepos);
    }
  } catch {
    renderRepos(CONFIG.fallbackRepos);
  }
}

/* ---------- Subtle Card Spotlight Hover ---------- */
function initSpotlight() {
  if (window.matchMedia('(pointer: coarse)').matches) return;

  const cards = document.querySelectorAll('.bento-card');
  cards.forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
      card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
    });
  });
}

/* ---------- Bootstrap ---------- */
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initClock();
  initTerminal();
  initCopyButton();
  initGitHubData();
  initSpotlight();
});
