// 1. Always start at top on reload + smooth anchor scrolling
window.addEventListener('pageshow', () => window.scrollTo(0, 0));

document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', (e) => {
    const id = anchor.getAttribute('href').slice(1);
    const target = id ? document.getElementById(id) : null;
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// 2. Mobile drawer & active section nav highlight
const mobileToggle = document.getElementById('mobile-toggle');
const mobileDrawer = document.getElementById('mobile-drawer');

if (mobileToggle && mobileDrawer) {
  mobileToggle.addEventListener('click', () => {
    const open = mobileToggle.getAttribute('aria-expanded') === 'true';
    mobileToggle.setAttribute('aria-expanded', String(!open));
    mobileDrawer.classList.toggle('hidden');
  });

  document.querySelectorAll('.mobile-link').forEach((link) => {
    link.addEventListener('click', () => {
      mobileDrawer.classList.add('hidden');
      mobileToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

const navItems = document.querySelectorAll('.nav-item');
const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navItems.forEach((item) => {
        const active = item.getAttribute('data-nav') === entry.target.id;
        item.classList.toggle('text-sky-400', active);
        item.classList.toggle('text-slate-300', !active);
      });
    });
  },
  { rootMargin: '-35% 0px -55% 0px', threshold: 0.05 }
);
document.querySelectorAll('section[id]').forEach((sec) => sectionObserver.observe(sec));

// 3. Project category filter
const filterPills = document.querySelectorAll('.filter-pill');
const projectCards = document.querySelectorAll('.project-card');

filterPills.forEach((pill) => {
  pill.addEventListener('click', () => {
    const selected = pill.getAttribute('data-filter');

    filterPills.forEach((btn) => {
      btn.classList.remove('bg-sky-500/25', 'text-sky-200', 'border-sky-400/50', 'font-semibold');
      btn.classList.add('text-slate-300', 'border-transparent', 'font-medium');
    });
    pill.classList.remove('text-slate-300', 'border-transparent', 'font-medium');
    pill.classList.add('bg-sky-500/25', 'text-sky-200', 'border-sky-400/50', 'font-semibold');

    projectCards.forEach((card) => {
      const show = selected === 'all' || card.getAttribute('data-category') === selected;
      if (show) {
        card.classList.remove('hidden');
        requestAnimationFrame(() => card.classList.remove('filtering-out'));
      } else {
        card.classList.add('filtering-out');
        setTimeout(() => {
          if (card.classList.contains('filtering-out')) card.classList.add('hidden');
        }, 220);
      }
    });
  });
});

// 4. Architecture inspection modal
const ARCHITECTURE_DATA = {
  lms: {
    category: 'Enterprise Platform // System 01',
    title: 'Learning Management System (LMS)',
    overview: 'Built full-stack modules for course delivery, assessments, and progress tracking with role-based access (Admin, Instructor, Student), RESTful APIs, and optimized SQL queries.',
    pipeline: 'React.js RBAC Views -> Spring Boot REST Controllers -> Role & Payload Validation -> Spring Data JPA -> PostgreSQL / MySQL',
    bullets: [
      'Enforced granular Role-Based Access Control (RBAC) across Admin, Instructor, and Student workflows.',
      'Engineered RESTful endpoints for structured course delivery, timed assessments, and learner progress analytics.',
      'Tuned relational SQL queries to sustain responsive dashboard reads across growing enrollment datasets.'
    ],
    tags: ['Java', 'Spring Boot', 'React.js', 'PostgreSQL / MySQL', 'REST APIs']
  },
  campus: {
    category: 'Enterprise Platform // System 02',
    title: 'Campus Drive & Digital Evaluation Platform',
    overview: 'Developed recruitment workflows for candidate registration, scheduling, automated scoring APIs, React.js evaluator dashboards, and indexed SQL joins for fast search and reporting.',
    pipeline: 'Candidate & Evaluator UI -> Spring Boot Drive & Scoring APIs -> Evaluation Service -> Indexed MySQL Joins',
    bullets: [
      'Streamlined candidate registration, drive slot scheduling, and digital evaluation lifecycles.',
      'Implemented automated scoring REST APIs integrated directly with live React.js evaluator dashboards.',
      'Applied composite indexing on MySQL join keys to accelerate candidate search and shortlist reporting.'
    ],
    tags: ['Java', 'Spring Boot', 'React.js', 'MySQL', 'REST APIs']
  },
  ems: {
    category: 'Enterprise Platform // System 03',
    title: 'Employee Management System (EMS)',
    overview: 'Created CRUD REST APIs, relational schemas, and role-scoped React.js views for employee profiles, attendance, and leave approvals with zero-regression bug fixes.',
    pipeline: 'Role-Scoped React.js UI -> Spring Boot CRUD & Approval APIs -> Validation Layer -> Normalized PostgreSQL',
    bullets: [
      'Modeled normalized PostgreSQL tables for employee directory records, attendance logs, and leave approvals.',
      'Built role-scoped React.js views separating employee self-service from manager approval queues.',
      'Delivered zero-regression production fixes backed by structured Git and GitHub workflows.'
    ],
    tags: ['Java', 'Spring Boot', 'React.js', 'PostgreSQL', 'REST APIs']
  },
  kinderpay: {
    category: 'Full Stack Web // System 04',
    title: 'KinderPay - Fee Management Portal',
    overview: 'Built a full-stack fee management portal with React.js interfaces for student fee tracking, parent checkout flows, defaulter management, and automated reminders.',
    pipeline: 'React.js Parent & Admin UI -> Fee Ledger & Checkout Engine -> Defaulter Tracking -> Automated Reminders',
    bullets: [
      'Designed intuitive React.js interfaces for parent fee checkout flows and real-time installment visibility.',
      'Built administrative defaulter management views to filter overdue balances and track payment status.',
      'Integrated automated reminder workflows to reduce manual follow-ups and improve collection cycles.'
    ],
    tags: ['React.js', 'Full Stack Web', 'Fee & Reminder Workflows', 'GitHub Repo'],
    repoUrl: 'https://github.com/GokulRaj-19/KinderPay',
    repoLabel: 'View KinderPay Repo',
    previewImg: 'kinderpay-preview.png'
  }
};

const archModal = document.getElementById('arch-modal');
const archModalPanel = document.getElementById('arch-modal-panel');

function buildModalDiagramSvg(pipelineText) {
  const parts = pipelineText.split('->').map((s) => s.trim()).slice(0, 4);
  const boxes = parts.map((label, i) => {
    const x = 10 + i * 165;
    const short = label.length > 21 ? `${label.slice(0, 19)}..` : label;
    const arrow = i < parts.length - 1
      ? `<line x1="${x + 142}" y1="28" x2="${x + 162}" y2="28" stroke="#38BDF8" stroke-width="1.5" marker-end="url(#mArrow)"/>`
      : '';
    return `
      <rect x="${x}" y="8" width="142" height="40" rx="6" fill="rgba(14,165,233,0.12)" stroke="rgba(56,189,248,0.45)" stroke-width="1.2"/>
      <text x="${x + 71}" y="32" font-family="JetBrains Mono, monospace" font-size="9.5" fill="#E0F2FE" text-anchor="middle">${short}</text>
      ${arrow}
    `;
  }).join('');

  return `
    <svg viewBox="0 0 ${parts.length * 165} 56" class="w-full min-w-[460px] h-14">
      <defs>
        <marker id="mArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#38BDF8"/>
        </marker>
      </defs>
      ${boxes}
    </svg>
  `;
}

function openArchitectureModal(projectKey) {
  const info = ARCHITECTURE_DATA[projectKey];
  if (!info) return;

  document.getElementById('arch-modal-category').textContent = info.category;
  document.getElementById('arch-modal-title').textContent = info.title;
  document.getElementById('arch-modal-overview').textContent = info.overview;
  document.getElementById('arch-modal-pipeline').textContent = info.pipeline;
  document.getElementById('arch-modal-svg').innerHTML = buildModalDiagramSvg(info.pipeline);

  document.getElementById('arch-modal-repo').href = info.repoUrl || 'https://github.com/GokulRaj-19';
  document.getElementById('arch-modal-repo-label').textContent = info.repoLabel || 'GitHub Profile';

  const previewWrap = document.getElementById('arch-modal-preview-wrap');
  const previewImg = document.getElementById('arch-modal-preview');
  if (info.previewImg) {
    previewImg.src = info.previewImg;
    previewWrap.classList.remove('hidden');
  } else {
    previewWrap.classList.add('hidden');
  }

  document.getElementById('arch-modal-bullets').innerHTML = info.bullets
    .map((pt) => `<li class="flex items-start gap-2.5 leading-relaxed"><span class="font-mono text-sky-400 mt-0.5">&gt;</span><span>${pt}</span></li>`)
    .join('');

  document.getElementById('arch-modal-tags').innerHTML = info.tags
    .map((tag) => `<span class="tech-chip">${tag}</span>`)
    .join('');

  archModalPanel.classList.remove('modal-exit');
  archModalPanel.classList.add('modal-reveal');
  archModal.classList.remove('hidden');
  archModal.classList.add('flex');
  document.body.style.overflow = 'hidden';
}

function closeArchitectureModal() {
  if (archModal.classList.contains('hidden')) return;
  archModalPanel.classList.remove('modal-reveal');
  archModalPanel.classList.add('modal-exit');
  setTimeout(() => {
    archModal.classList.add('hidden');
    archModal.classList.remove('flex');
    document.body.style.overflow = '';
  }, 170);
}

archModal.addEventListener('click', (e) => {
  if (e.target === archModal) closeArchitectureModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeArchitectureModal();
});

// 5. Clipboard copy + toast
let toastTimer = null;
function copyEmailToClipboard() {
  const email = 'sjgokulraj@gmail.com';
  const buffer = document.getElementById('copy-buffer');
  try {
    buffer.value = email;
    buffer.select();
    buffer.setSelectionRange(0, 99999);
    document.execCommand('copy');
  } catch (_) {}

  const toast = document.getElementById('toast-notification');
  document.getElementById('toast-text').textContent = `Copied ${email} to clipboard`;
  toast.classList.remove('hidden');
  toast.classList.add('flex');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.add('hidden');
    toast.classList.remove('flex');
  }, 2600);
}

// 6. Metric count-up & card spotlight tilt
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!prefersReducedMotion) {
  if ('IntersectionObserver' in window) {
    const metricObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseFloat(el.dataset.target || '0');
        const decimals = parseInt(el.dataset.decimals || '0', 10);
        const suffix = el.dataset.suffix || '';
        const start = performance.now();

        (function step(now) {
          const p = Math.min((now - start) / 1200, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = `${(target * eased).toFixed(decimals)}${suffix}`;
          if (p < 1) requestAnimationFrame(step);
        })(start);

        observer.unobserve(el);
      });
    }, { threshold: 0.25 });

    document.querySelectorAll('.count-up').forEach((el) => metricObserver.observe(el));
  }

  document.querySelectorAll('.spotlight-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);
      const rx = ((y - r.height / 2) / (r.height / 2)) * -2.6;
      const ry = ((x - r.width / 2) / (r.width / 2)) * 2.6;
      card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-3px)`;
    });
    card.addEventListener('mouseleave', () => { card.style.transform = ''; });
  });
}
