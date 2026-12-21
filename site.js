/* Progressive enhancement, local only; no storage, telemetry or network calls. */
const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('#site-nav');
if (menu && nav) {
  const narrow = matchMedia('(max-width: 720px)');
  function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    nav.hidden = narrow.matches && !open;
    menu.querySelector('span').textContent = open ? '-' : '+';
  }
  function applyLayout() {
    menu.hidden = !narrow.matches;
    setMenu(false);
  }
  menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', event => {
    if (event.target.closest('a') && narrow.matches) {
      setMenu(false);
      const link = event.target.closest('a');
      if (link.pathname === location.pathname && link.hash) {
        const target = document.getElementById(link.hash.slice(1));
        if (target) { target.tabIndex = -1; target.focus({preventScroll:true}); }
      }
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && narrow.matches && menu.getAttribute('aria-expanded') === 'true') {
      setMenu(false); menu.focus();
    }
  });
  narrow.addEventListener('change', applyLayout);
  applyLayout();
}
const journey = document.querySelector('[data-journey]');
if (journey) {
  const list = journey.querySelector('.journey-navigation');
  const tabs = Array.from(list.querySelectorAll('[data-stage]'));
  const panels = tabs.map(tab => document.getElementById('stage-' + tab.dataset.stage));
  list.hidden = false;
  list.setAttribute('role', 'tablist');
  list.setAttribute('aria-label', 'Connection journey');
  list.setAttribute('aria-orientation', 'vertical');
  const stepper = document.querySelector('.journey-stepper');
  const prev = stepper.querySelector('[data-step-prev]');
  const next = stepper.querySelector('[data-step-next]');
  const count = stepper.querySelector('[data-step-count]');
  let current = 0;
  stepper.hidden = false;
  prev.addEventListener('click', () => select(current - 1, true));
  next.addEventListener('click', () => select(current + 1, true));
  function select(index, focus = false) {
    if (index < 0 || index >= tabs.length) return;
    current = index;
    prev.disabled = index === 0;
    next.disabled = index === tabs.length - 1;
    count.textContent = `Stage ${index + 1} of ${tabs.length}`;
    tabs.forEach((tab, i) => {
      const active = index === i;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      panels[i].hidden = !active;
      panels[i].setAttribute('aria-hidden', String(!active));
    });
    if (focus) tabs[index].focus();
  }
  tabs.forEach((tab, i) => {
    tab.id = 'tab-' + tab.dataset.stage;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panels[i].id);
    panels[i].setAttribute('role', 'tabpanel');
    panels[i].setAttribute('aria-labelledby', tab.id);
    panels[i].tabIndex = 0;
    tab.addEventListener('click', () => select(i));
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (i + 1) % tabs.length;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (i + tabs.length - 1) % tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      if (next !== undefined) { event.preventDefault(); select(next, true); }
    });
  });
  panels.forEach(panel => {
    const demo = panel.querySelector('[data-demo]');
    if (!demo) return;
    const choices = Array.from(demo.querySelectorAll('button'));
    const output = demo.querySelector('.demo-answer');
    const screen = panel.querySelector('[data-demo-screen]');
    const choose = button => {
      choices.forEach(choice => choice.setAttribute('aria-pressed', String(choice === button)));
      output.textContent = button.dataset.demoCopy;
      if (screen) screen.textContent = button.dataset.demoPreview;
      panel.classList.remove('demo-changed');
      requestAnimationFrame(() => panel.classList.add('demo-changed'));
    };
    demo.hidden = false;
    choices.forEach(button => button.addEventListener('click', () => choose(button)));
    choose(choices[0]);
  });
  select(0);
}
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      entry.target.classList.add('reveal-in');
      observer.unobserve(entry.target);
    }
  }, { threshold: .12 });
  document.querySelectorAll('[data-reveal]').forEach(node => observer.observe(node));
}
