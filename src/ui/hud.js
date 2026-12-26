// Heads-up display: wordmark, stage/clock chips, wallet, Collector's Book progress,
// the bottom interaction prompt, the ride progress bar, toasts and the minimap canvas.

import { stickerSvg } from './sticker.js';
import { RARITY } from '../core/palette.js';

export function createHud(root, { onOpenBook }) {
  const wrap = document.createElement('div');
  wrap.id = 'hud';
  wrap.className = 'hud';
  wrap.innerHTML = `
    <div class="hud-tl">
      <div class="wordmark"><span class="wordmark-gold">GRAND</span> MATATU RIDE</div>
      <div class="hud-chips">
        <span class="chip chip-stage" id="hud-stage">Nairobi CBD</span>
        <span class="chip chip-clock" id="hud-clock">17:15 · Golden Hour</span>
      </div>
    </div>
    <div class="hud-tr">
      <span class="chip chip-wallet" id="hud-wallet" title="Your wallet in Kenyan shillings">KES 2,500</span>
      <button class="chip chip-book" id="hud-book" type="button" title="Open the Collector's Book (B)">
        <span class="chip-star">★</span> <span id="hud-progress">0/24</span>
      </button>
    </div>
    <div class="minimap-wrap">
      <canvas class="minimap" id="minimap" width="184" height="184" aria-label="Minimap of Nairobi with stages and parked matatus"></canvas>
    </div>
    <div class="hud-prompt" id="hud-prompt" aria-live="polite">
      <span class="hud-prompt-key">E</span><span id="hud-prompt-text"></span>
    </div>
    <div class="hud-ride" id="hud-ride">
      <div class="ride-label" id="hud-ride-label"></div>
      <div class="ride-bar"><div class="ride-fill" id="hud-ride-fill"></div></div>
    </div>
    <div class="hud-hints">WASD move · drag look · <b>E</b> board/shuka · <b>B</b> book · <b>C</b> look · <b>M</b> mute · <b>Esc</b> pause</div>
    <div class="hud-toasts" id="hud-toasts" aria-live="polite"></div>
    <div class="hud-sticker-toast" id="hud-sticker-toast" aria-live="polite"></div>
  `;
  root.appendChild(wrap);

  const els = {
    wrap,
    stage: wrap.querySelector('#hud-stage'),
    clock: wrap.querySelector('#hud-clock'),
    wallet: wrap.querySelector('#hud-wallet'),
    progress: wrap.querySelector('#hud-progress'),
    book: wrap.querySelector('#hud-book'),
    prompt: wrap.querySelector('#hud-prompt'),
    promptKey: wrap.querySelector('.hud-prompt-key'),
    promptText: wrap.querySelector('#hud-prompt-text'),
    ride: wrap.querySelector('#hud-ride'),
    rideLabel: wrap.querySelector('#hud-ride-label'),
    rideFill: wrap.querySelector('#hud-ride-fill'),
    toasts: wrap.querySelector('#hud-toasts'),
    stickerToast: wrap.querySelector('#hud-sticker-toast'),
    minimap: wrap.querySelector('#minimap'),
  };
  const minimapCtx = els.minimap.getContext('2d');
  els.book.addEventListener('click', () => onOpenBook && onOpenBook());

  let stickerTimer = null;

  function setVisible(v) {
    wrap.classList.toggle('visible', !!v);
  }

  function update({ wallet, clockText, phaseName, stageName, found, total, night }) {
    els.wallet.textContent = `KES ${Math.round(wallet).toLocaleString('en-KE')}`;
    els.clock.textContent = `${clockText} · ${phaseName}`;
    els.stage.textContent = stageName || 'Nairobi CBD';
    els.progress.textContent = `${found}/${total}`;
    wrap.classList.toggle('is-night', !!night);
  }

  function setPrompt(text, { key = 'E', visible = true, kind = 'info' } = {}) {
    if (!visible || !text) { els.prompt.classList.remove('show'); return; }
    els.promptKey.textContent = key;
    els.promptText.textContent = text;
    els.prompt.classList.add('show');
    els.prompt.dataset.kind = kind;
  }

  function setRide({ visible, label = '', progress = 0 }) {
    els.ride.classList.toggle('show', !!visible);
    if (!visible) return;
    els.rideLabel.textContent = label;
    els.rideFill.style.width = `${Math.round(Math.max(0, Math.min(1, progress)) * 100)}%`;
  }

  function toast(html, kind = 'info', ms = 3200) {
    const div = document.createElement('div');
    div.className = `toast toast-${kind}`;
    div.innerHTML = html;
    els.toasts.appendChild(div);
    while (els.toasts.children.length > 3) els.toasts.removeChild(els.toasts.firstChild);
    setTimeout(() => { div.classList.add('out'); setTimeout(() => div.remove(), 350); }, ms);
  }

  function stickerToast(def, rec, isNew, onOpen) {
    if (stickerTimer) clearTimeout(stickerTimer);
    const r = RARITY[def.rarity];
    els.stickerToast.innerHTML = `
      <div class="sticker-toast-inner" style="--rarity:${r.color};--rarity-ink:${r.ink}">
        <div class="sticker-toast-art">${stickerSvg(def, rec)}</div>
        <div class="sticker-toast-copy">
          <div class="sticker-toast-kicker">${isNew ? 'NEW STICKER — PROOF OF RIDE' : 'STICKER STAMPED AGAIN'}</div>
          <div class="sticker-toast-name">${def.name}</div>
          <div class="sticker-toast-sub">${r.label} · ${def.routeNo} ${def.destination} · ridden ×${rec.count}</div>
          <button class="btn btn-small" type="button" data-open-book>Open Collector's Book</button>
        </div>
      </div>`;
    els.stickerToast.classList.add('show');
    const btn = els.stickerToast.querySelector('[data-open-book]');
    if (btn && onOpen) btn.addEventListener('click', onOpen);
    stickerTimer = setTimeout(() => els.stickerToast.classList.remove('show'), 6500);
  }

  return {
    el: wrap, els, minimapCtx,
    setVisible, update, setPrompt, setRide, toast, stickerToast,
  };
}
