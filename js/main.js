/* ============================================
   Securing the Frontier – JavaScript
   Interactive Briefing
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
  initParticles();
  initScrollObserver();
  initSidebarNav();
  initPillarPanels();
  initDetailCards();
  initNotesPanel();
  initProgressBar();
  initBackToTop();
  initMobileMenu();
  initHeaderScroll();
  initSessionStorage();
  initTalkScript();
});

/* --- Talk Script Popup --- */
function initTalkScript() {
  const toggleBtn = document.getElementById('talk-script-toggle');
  if (!toggleBtn) return;

  let tsWindow = null;
  toggleBtn.addEventListener('click', (e) => {
    e.preventDefault();
    if (tsWindow && !tsWindow.closed) {
      tsWindow.focus();
    } else {
      tsWindow = window.open('talk-script.html', 'TalkScript', 'width=780,height=900,scrollbars=yes,resizable=yes');
      if (!tsWindow) {
        // Popup blocked — fall back to new tab
        window.open('talk-script.html', '_blank');
      }
    }
  });
}

/* --- Animated Particles --- */
function initParticles() {
  const container = document.querySelector('.hero-particles');
  if (!container) return;
  for (let i = 0; i < 30; i++) {
    const p = document.createElement('div');
    p.className = 'hero-particle';
    p.style.left = Math.random() * 100 + '%';
    p.style.animationDelay = Math.random() * 8 + 's';
    p.style.animationDuration = (6 + Math.random() * 6) + 's';
    const hue = Math.random() > 0.5 ? '200' : '260';
    p.style.background = `hsl(${hue}, 80%, 60%)`;
    p.style.width = p.style.height = (2 + Math.random() * 4) + 'px';
    container.appendChild(p);
  }
}

/* --- Scroll-reveal sections --- */
function initScrollObserver() {
  const sections = document.querySelectorAll('.section');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
  sections.forEach(s => observer.observe(s));
}

/* --- Expandable Pillar Panels --- */
function initPillarPanels() {
  document.querySelectorAll('.pillar-panel-header').forEach(header => {
    header.addEventListener('click', (e) => {
      const panel = header.closest('.pillar-panel');
      const isOpen = panel.classList.contains('open');

      // Close all panels first
      document.querySelectorAll('.pillar-panel.open').forEach(p => {
        if (p !== panel) {
          p.classList.remove('open');
        }
      });

      // Toggle the clicked panel
      panel.classList.toggle('open', !isOpen);

      // Smooth scroll to panel if opening
      if (!isOpen) {
        setTimeout(() => {
          panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 550);
      }
    });
  });
}

/* --- Expandable Detail Cards --- */
function initDetailCards() {
  document.querySelectorAll('.detail-card').forEach(card => {
    card.addEventListener('click', (e) => {
      // Don't toggle if clicking a link
      if (e.target.closest('a')) return;

      const isOpen = card.classList.contains('open');
      card.classList.toggle('open', !isOpen);
    });
  });
}

/* --- Sidebar active link --- */
function initSidebarNav() {
  const sections = document.querySelectorAll('.section[id]');
  const links = document.querySelectorAll('.sidebar-nav a');
  
  function updateActive() {
    let current = '';
    const scrollY = window.scrollY + 120;
    sections.forEach(s => {
      if (scrollY >= s.offsetTop) {
        current = s.id;
      }
    });
    links.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === '#' + current) {
        link.classList.add('active');
      }
    });
  }
  
  window.addEventListener('scroll', updateActive, { passive: true });
  updateActive();

  // Close sidebar on mobile when clicking a link
  links.forEach(link => {
    link.addEventListener('click', () => {
      document.querySelector('.sidebar').classList.remove('open');
    });
  });
}

/* --- Sticky Notes Panel --- */
function initNotesPanel() {
  const drawer = document.getElementById('notes-drawer');
  const toggleBtn = document.getElementById('notes-toggle');
  const closeBtn = document.getElementById('notes-drawer-close');
  const textarea = document.getElementById('notes-textarea');
  const statusEl = document.getElementById('notes-status');
  const exportBtn = document.getElementById('export-notes');
  const clearBtn = document.getElementById('clear-notes');

  // Load saved notes
  const saved = localStorage.getItem('frontier_discussion_notes') || '';
  if (textarea) textarea.value = saved;

  // Toggle drawer
  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      drawer.classList.toggle('open');
      if (drawer.classList.contains('open') && textarea) textarea.focus();
    });
  }
  if (closeBtn) {
    closeBtn.addEventListener('click', () => drawer.classList.remove('open'));
  }

  // Auto-save on typing (debounced)
  let saveTimer;
  if (textarea) {
    textarea.addEventListener('input', () => {
      clearTimeout(saveTimer);
      if (statusEl) statusEl.textContent = 'typing...';
      saveTimer = setTimeout(() => {
        localStorage.setItem('frontier_discussion_notes', textarea.value);
        if (statusEl) {
          statusEl.textContent = '\u2713 saved';
          setTimeout(() => { statusEl.textContent = ''; }, 2000);
        }
      }, 600);
    });
  }

  // Export
  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
      const text = textarea ? textarea.value.trim() : '';
      if (!text) { showToast('No notes to export'); return; }
      const content = '# Securing the Frontier \u2013 Discussion Notes\n'
        + '# Exported: ' + new Date().toLocaleDateString() + '\n\n'
        + text + '\n';
      const blob = new Blob([content], { type: 'text/markdown' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'frontier-briefing-notes.md';
      a.click();
      URL.revokeObjectURL(url);
      showToast('Notes exported');
    });
  }

  // Clear
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      if (confirm('Clear all notes? This cannot be undone.')) {
        if (textarea) textarea.value = '';
        localStorage.removeItem('frontier_discussion_notes');
        if (statusEl) statusEl.textContent = 'cleared';
        showToast('Notes cleared');
      }
    });
  }
}
/* --- Progress Bar --- */
function initProgressBar() {
  const fill = document.querySelector('.sidebar-progress-fill');
  if (!fill) return;
  
  function update() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100));
    fill.style.width = pct + '%';
  }
  window.addEventListener('scroll', update, { passive: true });
  update();
}

/* --- Back to Top --- */
function initBackToTop() {
  const btn = document.querySelector('.back-to-top');
  if (!btn) return;
  window.addEventListener('scroll', () => {
    if (window.scrollY > 500) {
      btn.classList.add('visible');
    } else {
      btn.classList.remove('visible');
    }
  }, { passive: true });
  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  });
}

/* --- Mobile Menu --- */
function initMobileMenu() {
  const toggle = document.querySelector('.menu-toggle');
  const sidebar = document.querySelector('.sidebar');
  if (!toggle || !sidebar) return;
  toggle.addEventListener('click', () => {
    sidebar.classList.toggle('open');
  });
}

/* --- Header Scroll Effect --- */
function initHeaderScroll() {
  const header = document.querySelector('.site-header');
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 20);
  }, { passive: true });
}

/* --- Session Save/Load --- */
function initSessionStorage() {
  const saveBtn = document.getElementById('save-session');
  const loadBtn = document.getElementById('load-session');

  if (saveBtn) {
    saveBtn.addEventListener('click', () => {
      const data = {
        notes: localStorage.getItem('frontier_notes') || '{}',
        timestamp: new Date().toISOString()
      };
      const json = JSON.stringify(data);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'frontier-session.json';
      a.click();
      URL.revokeObjectURL(url);
      showToast('Session saved');
    });
  }

  if (loadBtn) {
    loadBtn.addEventListener('click', () => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.json';
      input.onchange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
          try {
            const data = JSON.parse(ev.target.result);
            if (data.notes) {
              localStorage.setItem('frontier_notes', data.notes);
              updateNotesDrawer();
              showToast('Session loaded');
            }
          } catch {
            showToast('Invalid session file');
          }
        };
        reader.readAsText(file);
      };
      input.click();
    });
  }
}

/* --- Toast --- */
function showToast(message) {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();
  
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  toast.style.cssText = `
    position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%) translateY(10px);
    background: var(--ms-blue); color: #fff; padding: 10px 24px; border-radius: 8px;
    font-size: 0.85rem; z-index: 9999; opacity: 0; transition: all 0.3s ease;
    box-shadow: 0 4px 20px rgba(0,120,212,0.3);
  `;
  document.body.appendChild(toast);
  requestAnimationFrame(() => {
    toast.style.opacity = '1';
    toast.style.transform = 'translateX(-50%) translateY(0)';
  });
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(-50%) translateY(10px)';
    setTimeout(() => toast.remove(), 300);
  }, 2200);
}
