// The Collector's Book: a sticker album with one slot per matatu (32 since v0.3), locked silhouettes, progress,
// rarity/status filters, a detail panel and a printable sheet. Sticker art comes from
// sticker.js (SVG strings).

import { MATATUS, MATATU_BY_ID } from '../data/matatus.js';
import { STAGE_BY_ID } from '../data/stages.js';
import { RARITY, RARITY_ORDER, PALETTE } from '../core/palette.js';
import { collectionStats, filterCollection, stickerRecord, formatRideDate } from '../game/collection.js';
import { stickerSvg } from './sticker.js';

export function createBook(root, { getState, onClose, onPrint }) {
  let open = false;
  let selectedId = null;
  let filter = { rarity: 'all', status: 'all' };

  const backdrop = document.createElement('div');
  backdrop.className = 'book-backdrop';
  backdrop.innerHTML = `
    <div class="book" role="dialog" aria-modal="true" aria-label="Collector's Book">
      <header class="book-head">
        <div>
          <div class="book-kicker">NAIROBI · STICKER PROOF</div>
          <h1 class="book-title">COLLECTOR'S BOOK</h1>
          <p class="book-sub">Every matatu you ride stamps its own sticker here. Ride all ${MATATUS.length} — even the rare ones.</p>
        </div>
        <div class="book-head-actions">
          <button class="btn btn-ghost" data-act="print" type="button">Print book</button>
          <button class="btn btn-ghost book-close" data-act="close" type="button" aria-label="Close Collector's Book">Close ✕</button>
        </div>
      </header>
      <div class="book-progress"></div>
      <div class="book-body">
        <div class="book-left">
          <div class="book-filters" role="group" aria-label="Filters"></div>
          <div class="book-grid" role="list"></div>
        </div>
        <aside class="book-detail" aria-live="polite"></aside>
      </div>
    </div>
    <section class="print-sheet" aria-hidden="true"></section>
  `;
  root.appendChild(backdrop);

  const el = {
    backdrop,
    progress: backdrop.querySelector('.book-progress'),
    filters: backdrop.querySelector('.book-filters'),
    grid: backdrop.querySelector('.book-grid'),
    detail: backdrop.querySelector('.book-detail'),
    print: backdrop.querySelector('.print-sheet'),
    close: backdrop.querySelector('.book-close'),
  };

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeBook();
  });
  backdrop.querySelector('[data-act="close"]').addEventListener('click', closeBook);
  backdrop.querySelector('[data-act="print"]').addEventListener('click', () => { if (onPrint) onPrint(); });
  backdrop.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.stopPropagation(); closeBook(); }
  });

  function renderFilters() {
    const buttons = [];
    buttons.push(`<button class="chip-btn ${filter.status === 'all' && filter.rarity === 'all' ? 'active' : ''}" data-status="all" type="button">All ${MATATUS.length}</button>`);
    buttons.push(`<button class="chip-btn ${filter.status === 'found' && filter.rarity === 'all' ? 'active' : ''}" data-status="found" type="button">Found</button>`);
    buttons.push(`<button class="chip-btn ${filter.status === 'missing' && filter.rarity === 'all' ? 'active' : ''}" data-status="missing" type="button">Missing</button>`);
    buttons.push('<span class="filter-sep"></span>');
    buttons.push(`<button class="chip-btn rarity-chip ${filter.rarity === 'all' ? 'active' : ''}" data-rarity="all" type="button">Any rarity</button>`);
    for (const r of RARITY_ORDER) {
      buttons.push(`<button class="chip-btn rarity-chip ${filter.rarity === r ? 'active' : ''}" data-rarity="${r}" type="button" style="--chip:${RARITY[r].color};--chip-ink:${RARITY[r].ink}">${RARITY[r].label}</button>`);
    }
    el.filters.innerHTML = buttons.join('');
    el.filters.querySelectorAll('[data-status]').forEach((b) => b.addEventListener('click', () => {
      filter.status = b.dataset.status;
      if (filter.status !== 'all') filter.rarity = 'all';
      refresh();
    }));
    el.filters.querySelectorAll('[data-rarity]').forEach((b) => b.addEventListener('click', () => {
      filter.rarity = b.dataset.rarity;
      if (filter.rarity !== 'all') filter.status = 'all';
      refresh();
    }));
  }

  function renderProgress(stats) {
    const rarityBits = RARITY_ORDER.map((r) => {
      const x = stats.byRarity[r];
      return `<span class="rarity-pill" style="--pill:${RARITY[r].color};--pill-ink:${RARITY[r].ink}">${RARITY[r].label} ${x.found}/${x.total}</span>`;
    }).join('');
    el.progress.innerHTML = `
      <div class="progress-row">
        <div class="progress-bar"><div class="progress-fill" style="width:${stats.percent}%"></div></div>
        <div class="progress-text"><b>${stats.found}</b> / ${stats.total} ridden · ${stats.percent}% · <span class="progress-stamp">${stats.found === stats.total ? 'FULL BOOK — LEGEND!' : 'keep riding'}</span></div>
      </div>
      <div class="rarity-row">${rarityBits}</div>
    `;
  }

  function slotHtml({ def, rec }) {
    const stage = STAGE_BY_ID[def.stageId];
    if (rec) {
      return `<button class="slot unlocked rarity-${def.rarity} ${selectedId === def.id ? 'selected' : ''}" data-id="${def.id}" type="button" role="listitem" aria-label="${def.name}, ridden ${rec.count} time${rec.count === 1 ? '' : 's'}">
        ${stickerSvg(def, rec)}
      </button>`;
    }
    return `<button class="slot locked rarity-${def.rarity} ${selectedId === def.id ? 'selected' : ''}" data-id="${def.id}" type="button" role="listitem" aria-label="Locked ${RARITY[def.rarity].label} matatu, home stage ${stage.name}">
      <span class="slot-q" aria-hidden="true">?</span>
      <span class="slot-rarity" style="--pill:${RARITY[def.rarity].color};--pill-ink:${RARITY[def.rarity].ink}">${RARITY[def.rarity].label}</span>
      <span class="slot-hint">${stage.name}</span>
      ${def.spawnWindow === 'night' ? '<span class="slot-window">After dark</span>' : '<span class="slot-window slot-window-any">Any time</span>'}
    </button>`;
  }

  function renderDetail() {
    const state = getState();
    if (!selectedId) {
      el.detail.innerHTML = `<div class="detail-empty"><div class="detail-big">?</div><p>Pick a sticker to inspect it.</p><p class="detail-small">Locked slots show only the rarity, the home stage and whether the matatu comes out after dark.</p></div>`;
      return;
    }
    const def = MATATU_BY_ID[selectedId];
    if (!def) { el.detail.innerHTML = ''; return; }
    const rec = stickerRecord(state, selectedId);
    const r = RARITY[def.rarity];
    if (!rec) {
      const stage = STAGE_BY_ID[def.stageId];
      el.detail.innerHTML = `
        <div class="detail-rarity" style="--pill:${r.color};--pill-ink:${r.ink}">${r.label} · not yet ridden</div>
        <div class="detail-sticker locked-preview"><span class="slot-q">?</span><span class="slot-rarity" style="--pill:${r.color};--pill-ink:${r.ink}">${r.label}</span></div>
        <h2 class="detail-name">???</h2>
        <div class="detail-meta">
          <div><span>Home stage</span><b>${stage.name}</b></div>
          <div><span>Comes out</span><b>${def.spawnWindow === 'night' ? 'After dark (20:00–06:00)' : 'Any time'}</b></div>
          <div><span>Route hint</span><b>${def.routeNo} · ${def.destination}</b></div>
        </div>
        <p class="detail-blurb">Ride this ${r.label.toLowerCase()} matatu to earn its sticker. Its name stays hidden until you do.</p>
      `;
      return;
    }
    const stage = STAGE_BY_ID[def.stageId];
    const fareAvg = Math.round(rec.totalFare / Math.max(1, rec.count));
    el.detail.innerHTML = `
      <div class="detail-rarity" style="--pill:${r.color};--pill-ink:${r.ink}">${r.label} · sticker ${rec.count > 1 ? `×${rec.count}` : 'earned'}</div>
      <div class="detail-sticker">${stickerSvg(def, rec)}</div>
      <h2 class="detail-name">${def.name}</h2>
      <p class="detail-slogan">“${def.slogan}”</p>
      <p class="detail-blurb">${def.blurb}</p>
      <div class="detail-meta">
        <div><span>Route</span><b>${def.routeNo} · ${def.destination}</b></div>
        <div><span>Home stage</span><b>${stage.name}</b></div>
        <div><span>Times ridden</span><b>${rec.count}</b></div>
        <div><span>First ride</span><b>${formatRideDate(rec.firstRideAt)}</b></div>
        <div><span>Fare paid (avg)</span><b>KES ${fareAvg}</b></div>
        <div><span>Seat fabric</span><b><span class="fabric-swatch" style="background:repeating-linear-gradient(45deg, ${def.seat.a} 0 6px, ${def.seat.b} 6px 12px, ${def.seat.c} 12px 18px)"></span> ${def.seat.pattern}</b></div>
      </div>
      <p class="detail-small">Sticker proof saved ${formatRideDate(rec.lastRideAt)}. Printed stickers are for the wall above the bed.</p>
    `;
  }

  function renderPrint(state) {
    const stats = collectionStats(state);
    const unlocked = MATATUS.filter((m) => state.ridden[m.id]);
    el.print.innerHTML = `
      <header class="print-head">
        <h1>GRAND MATATU RIDE</h1>
        <h2>Collector's Book — sticker proof</h2>
        <p>${stats.found} of ${stats.total} matatus ridden (${stats.percent}%). Ride them all. Even the rare ones.</p>
      </header>
      <div class="print-grid">
        ${unlocked.map((m) => `<figure class="print-sticker">${stickerSvg(m, state.ridden[m.id])}<figcaption>${m.name} · ${m.routeNo} ${m.destination} · ridden ×${state.ridden[m.id].count}</figcaption></figure>`).join('')}
        ${unlocked.length === 0 ? '<p>No stickers yet — go and ride a matatu!</p>' : ''}
      </div>
      <footer class="print-foot">Nairobi · ${stats.found}/${stats.total} · Grand Matatu Ride</footer>
    `;
  }

  function refresh() {
    const state = getState();
    const stats = collectionStats(state);
    renderProgress(stats);
    renderFilters();
    const items = filterCollection(state, MATATUS, filter);
    el.grid.innerHTML = items.map(slotHtml).join('') || '<p class="book-empty">No stickers match that filter yet.</p>';
    el.grid.querySelectorAll('.slot').forEach((btn) => btn.addEventListener('click', () => {
      selectedId = btn.dataset.id;
      el.grid.querySelectorAll('.slot').forEach((b) => b.classList.toggle('selected', b.dataset.id === selectedId));
      renderDetail();
    }));
    renderDetail();
    renderPrint(state);
  }

  function openBook() {
    open = true;
    backdrop.classList.add('open');
    document.body.classList.add('book-open');
    refresh();
    setTimeout(() => el.close.focus({ preventScroll: true }), 30);
  }
  function closeBook() {
    if (!open) return;
    open = false;
    backdrop.classList.remove('open');
    document.body.classList.remove('book-open');
    if (onClose) onClose();
  }

  return {
    open: openBook,
    close: closeBook,
    refresh,
    isOpen: () => open,
    select: (id) => { selectedId = id; if (open) refresh(); },
    get selected() { return selectedId; },
  };
}
