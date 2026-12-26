// Mtindo Wako — the personal customization panel. It sits on the right-hand side over
// the live game view; the camera behind it is a close-up of the real rider, so every
// swatch you click changes the 3D character immediately (onPreview → main → buildRider).

import { LOOK_OPTIONS, DEFAULT_LOOK, sanitizeLook, randomLook, lookSummary } from '../data/look.js';
import { makeRng } from '../core/rng.js';

const TABS = [
  { id: 'skin', label: 'Skin', fields: [{ field: 'skin', kind: 'color', options: LOOK_OPTIONS.skin }] },
  { id: 'hair', label: 'Hair', fields: [{ field: 'hairStyle', kind: 'style', options: LOOK_OPTIONS.hairStyles }, { field: 'hairColor', kind: 'color', options: LOOK_OPTIONS.hairColor }] },
  { id: 'top', label: 'Top', fields: [{ field: 'topStyle', kind: 'style', options: LOOK_OPTIONS.topStyles }, { field: 'top', kind: 'color', options: LOOK_OPTIONS.top }] },
  { id: 'pants', label: 'Pants', fields: [{ field: 'pants', kind: 'color', options: LOOK_OPTIONS.pants }] },
  { id: 'hat', label: 'Hat', fields: [{ field: 'hat', kind: 'style', options: LOOK_OPTIONS.hats }, { field: 'hatColor', kind: 'color', options: LOOK_OPTIONS.hatColor }] },
  { id: 'shoes', label: 'Shoes', fields: [{ field: 'shoes', kind: 'color', options: LOOK_OPTIONS.shoes }] },
  { id: 'bag', label: 'Bag', fields: [{ field: 'bag', kind: 'style', options: LOOK_OPTIONS.bags }, { field: 'bagColor', kind: 'color', options: LOOK_OPTIONS.bagColor }] },
];

const FIELD_LABEL = {
  skin: 'Skin tone', hairStyle: 'Hair style', hairColor: 'Hair colour', topStyle: 'Top style', top: 'Top colour',
  pants: 'Trousers', hat: 'Hat', hatColor: 'Hat colour', shoes: 'Shoes', bag: 'Bag', bagColor: 'Bag colour',
};
const STYLE_LABEL = {
  short: 'Short', afro: 'Afro', locs: 'Locs', fade: 'Fade', bald: 'Bald',
  tee: 'Tee', jacket: 'Jacket', hoodie: 'Hoodie',
  cap: 'Cap', beanie: 'Beanie', bucket: 'Bucket', headwrap: 'Headwrap',
  bag_small: 'Small', bag_big: 'Big', bag_sling: 'Sling',
};
function optLabel(field, value) {
  if (field === 'hat' && value === 'none') return 'None';
  if (field === 'bag' && value === 'none') return 'None';
  return STYLE_LABEL[value] || (value.charAt(0).toUpperCase() + value.slice(1));
}

export function createWardrobe(root, { onPreview, onClose } = {}) {
  let open = false;
  let draft = { ...DEFAULT_LOOK };
  let activeTab = 'skin';
  let lastFocus = null;

  const el = document.createElement('section');
  el.className = 'wardrobe';
  el.id = 'wardrobe-panel';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', "Mtindo Wako — personal customization");
  el.innerHTML = `
    <header class="w-head">
      <div class="w-kicker">PERSONAL CUSTOMIZATION</div>
      <h2 class="w-title">MTINDO WAKO</h2>
      <p class="w-sub">Your look, your Nairobi. Every pick lands on the rider in the live view straight away.</p>
    </header>
    <nav class="w-tabs" role="tablist" aria-label="Wardrobe sections"></nav>
    <div class="w-body" role="tabpanel"></div>
    <div class="w-summary" aria-live="polite"></div>
    <footer class="w-actions">
      <button class="btn btn-ghost w-btn" type="button" data-act="random">SURPRISE ME</button>
      <button class="btn btn-ghost w-btn" type="button" data-act="reset">RESET</button>
      <button class="btn btn-primary w-btn" type="button" data-act="done">DONE</button>
    </footer>
  `;
  root.appendChild(el);

  const tabsEl = el.querySelector('.w-tabs');
  const bodyEl = el.querySelector('.w-body');
  const summaryEl = el.querySelector('.w-summary');

  tabsEl.innerHTML = TABS.map((t) => `<button class="w-tab" type="button" role="tab" data-tab="${t.id}">${t.label}</button>`).join('');
  tabsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-tab]');
    if (!btn) return;
    activeTab = btn.dataset.tab;
    render();
  });

  bodyEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-field]');
    if (!btn) return;
    const field = btn.dataset.field;
    const value = btn.dataset.value;
    if (draft[field] === value) return;
    draft = sanitizeLook({ ...draft, [field]: value });
    if (onPreview) onPreview({ ...draft });
    render();
  });

  el.querySelector('.w-actions').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    if (btn.dataset.act === 'random') {
      draft = randomLook(makeRng(`mtindo-${Date.now()}-${Math.random()}`));
      if (onPreview) onPreview({ ...draft });
      render();
    } else if (btn.dataset.act === 'reset') {
      draft = { ...DEFAULT_LOOK };
      if (onPreview) onPreview({ ...draft });
      render();
    } else if (btn.dataset.act === 'done') {
      if (onClose) onClose();
    }
  });

  function renderTabs() {
    tabsEl.querySelectorAll('.w-tab').forEach((b) => {
      const on = b.dataset.tab === activeTab;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
  }

  function optionButton(field, kind, opt) {
    if (kind === 'color') {
      const on = draft[field] === opt.color;
      return `<button class="w-opt w-swatch ${on ? 'selected' : ''}" type="button" data-field="${field}" data-value="${opt.color}" title="${opt.name}" aria-pressed="${on}">
        <span class="w-chip" style="background:${opt.color}"></span><span class="w-opt-name">${opt.name}</span>
      </button>`;
    }
    const on = draft[field] === opt;
    return `<button class="w-opt w-style ${on ? 'selected' : ''}" type="button" data-field="${field}" data-value="${opt}" aria-pressed="${on}">${optLabel(field, opt)}</button>`;
  }

  function renderBody() {
    const tab = TABS.find((t) => t.id === activeTab) || TABS[0];
    bodyEl.innerHTML = tab.fields.map((f) => `
      <div class="w-field">
        <div class="w-label">${FIELD_LABEL[f.field]}</div>
        <div class="w-options ${f.kind === 'style' ? 'w-options-style' : ''}">
          ${f.options.map((opt) => optionButton(f.field, f.kind, opt)).join('')}
        </div>
      </div>`).join('');
  }

  function renderSummary() {
    const s = lookSummary(draft);
    const rows = [['Skin', s.skin], ['Hair', s.hair], ['Top', s.top], ['Trousers', s.pants], ['Hat', s.hat], ['Shoes', s.shoes], ['Bag', s.bag]];
    summaryEl.innerHTML = rows.map(([k, v]) => `<div class="w-sum-row"><span>${k}</span><b>${v}</b></div>`).join('');
  }

  function render() {
    renderTabs();
    renderBody();
    renderSummary();
    el.dataset.tab = activeTab;
  }

  function openPanel(look) {
    draft = sanitizeLook(look);
    open = true;
    lastFocus = document.activeElement;
    el.classList.add('open');
    document.body.classList.add('wardrobe-open');
    render();
    setTimeout(() => {
      const first = el.querySelector('.w-tab.active') || el.querySelector('.w-tab');
      if (first) first.focus({ preventScroll: true });
    }, 30);
  }

  function hide() {
    if (!open) return;
    open = false;
    el.classList.remove('open');
    document.body.classList.remove('wardrobe-open');
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch { /* ignore */ } }
    lastFocus = null;
  }

  return {
    open: openPanel,
    hide,
    isOpen: () => open,
    get look() { return { ...draft }; },
    setTab(tab) { if (TABS.some((t) => t.id === tab)) { activeTab = tab; if (open) render(); } },
    refresh() { if (open) render(); },
  };
}

export const WARDROBE_TABS = TABS.map((t) => ({ id: t.id, label: t.label }));
