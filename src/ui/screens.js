// Title screen, how-to-play card and pause menu. All buttons call the handlers passed
// in by main.js, so this module owns markup and nothing else.

export function createScreens(root, handlers = {}) {
  const title = document.createElement('section');
  title.id = 'title-screen';
  title.className = 'screen title-screen';
  title.innerHTML = `
    <div class="title-inner">
      <div class="title-kicker">NAIROBI · 32 CUSTOM MATATUS · ONE CITY</div>
      <h1 class="title-logo"><span>GRAND</span><span class="title-logo-big">MATATU</span><span class="title-logo-ride">RIDE</span></h1>
      <p class="title-tag">Ride them all. Even the rare ones.</p>
      <p class="title-lede">Walk the CBD from Kencom to Country Bus, board every custom matatu — murals, coloured lights, nice chairs and all — ride inside while it works its route, then collect the sticker that proves you did.</p>
      <div class="title-actions">
        <button class="btn btn-primary btn-xl" id="btn-start" type="button">START RIDING</button>
        <button class="btn btn-ghost btn-xl" id="btn-customize-title" type="button">CUSTOMIZE RIDER</button>
        <button class="btn btn-ghost btn-xl" id="btn-howto" type="button">HOW TO PLAY</button>
      </div>
      <div class="title-meta" id="title-meta"></div>
      <div class="title-foot">GTA-VI sunset grade · slight posterisation · every model drawn in code</div>
    </div>
  `;
  root.appendChild(title);

  const help = document.createElement('section');
  help.id = 'help-screen';
  help.className = 'screen help-screen';
  help.innerHTML = `
    <div class="card help-card">
      <div class="card-kicker">HOW TO PLAY</div>
      <h2>The whole game in thirty seconds</h2>
      <div class="help-grid">
        <div><h3>1 · Walk to a stage</h3><p>WASD or the arrow keys to walk (Shift to sprint). Drag the mouse to swing the camera around the rider. The minimap bottom-left shows all eight stages and every parked matatu — dots are coloured by rarity.</p></div>
        <div><h3>2 · Board a matatu</h3><p>Step up to the sliding door on the kerb side. When the prompt names a matatu and its fare, press <b>E</b>. Night fares cost 20% more. If you're short on shillings, the makanga will tell you.</p></div>
        <div><h3>3 · Ride inside</h3><p>You're in a window seat: patterned fabric, chrome rails, LEDs overhead. Look around by dragging or with the arrow keys. After ten seconds (or when the loop ends) press <b>E</b> to shuka — get off — at the stage.</p></div>
        <div><h3>4 · Fill the book</h3><p>Every qualifying ride stamps a die-cut sticker in the Collector's Book (<b>B</b>). There are 24 to find across six rarity tiers. Legendary and Mythic matatus only come out after dark — press <b>T</b> to push the clock forward 2 hours.</p></div>
      </div>
      <div class="help-controls">
        <span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> walk</span>
        <span><kbd>C</kbd> customize rider</span>
        <span><kbd>Shift</kbd> sprint</span>
        <span><kbd>drag</kbd> look</span>
        <span><kbd>E</kbd> board / shuka</span>
        <span><kbd>B</kbd> Collector's Book</span>
        <span><kbd>M</kbd> mute</span>
        <span><kbd>T</kbd> +2 hours</span>
        <span><kbd>Esc</kbd> pause</span>
      </div>
      <div class="card-actions">
        <button class="btn btn-primary" id="btn-help-close" type="button">GOT IT — TWENDE!</button>
      </div>
    </div>
  `;
  root.appendChild(help);

  const pause = document.createElement('section');
  pause.id = 'pause-screen';
  pause.className = 'screen pause-screen';
  pause.innerHTML = `
    <div class="card pause-card">
      <div class="card-kicker">PAUSED</div>
      <h2>Kaa chonjo — take a breath</h2>
      <div class="pause-actions">
        <button class="btn btn-primary" id="btn-resume" type="button">RESUME THE RIDE</button>
        <button class="btn btn-ghost" id="btn-pause-book" type="button">COLLECTOR'S BOOK</button>
        <button class="btn btn-ghost" id="btn-pause-customize" type="button">CUSTOMIZE RIDER (C)</button>
        <button class="btn btn-ghost" id="btn-pause-help" type="button">HOW TO PLAY</button>
        <button class="btn btn-ghost" id="btn-pause-mute" type="button">SOUND: ON</button>
        <button class="btn btn-ghost" id="btn-pause-title" type="button">BACK TO TITLE</button>
        <button class="btn btn-danger" id="btn-pause-reset" type="button">RESET COLLECTION</button>
      </div>
      <p class="card-small" id="pause-note">Reset clears your stickers and fares but keeps your wallet, clock and settings. It asks twice.</p>
    </div>
  `;
  root.appendChild(pause);

  const $ = (sel) => root.querySelector(sel);
  const btnStart = $('#btn-start');
  const btnCustomizeTitle = $('#btn-customize-title');
  const btnPauseCustomize = $('#btn-pause-customize');
  const btnHowto = $('#btn-howto');
  const btnHelpClose = $('#btn-help-close');
  const btnResume = $('#btn-resume');
  const btnPauseBook = $('#btn-pause-book');
  const btnPauseHelp = $('#btn-pause-help');
  const btnPauseMute = $('#btn-pause-mute');
  const btnPauseTitle = $('#btn-pause-title');
  const btnPauseReset = $('#btn-pause-reset');
  const meta = $('#title-meta');

  let resetArmed = false;
  let resetTimer = null;

  btnStart.addEventListener('click', () => handlers.onStart && handlers.onStart());
  btnCustomizeTitle.addEventListener('click', () => handlers.onCustomizeFromTitle && handlers.onCustomizeFromTitle());
  btnPauseCustomize.addEventListener('click', () => handlers.onCustomize && handlers.onCustomize());
  btnHowto.addEventListener('click', () => showHelp());
  btnHelpClose.addEventListener('click', () => hideHelp());
  btnResume.addEventListener('click', () => handlers.onResume && handlers.onResume());
  btnPauseBook.addEventListener('click', () => handlers.onBook && handlers.onBook());
  btnPauseHelp.addEventListener('click', () => showHelp());
  btnPauseMute.addEventListener('click', () => handlers.onToggleMute && handlers.onToggleMute());
  btnPauseTitle.addEventListener('click', () => handlers.onTitle && handlers.onTitle());
  btnPauseReset.addEventListener('click', () => {
    if (!resetArmed) {
      resetArmed = true;
      btnPauseReset.textContent = 'TAP AGAIN TO ERASE YOUR STICKERS';
      btnPauseReset.classList.add('armed');
      resetTimer = setTimeout(() => disarmReset(), 4000);
      return;
    }
    disarmReset();
    if (handlers.onReset) handlers.onReset();
  });
  function disarmReset() {
    resetArmed = false;
    if (resetTimer) clearTimeout(resetTimer);
    btnPauseReset.textContent = 'RESET COLLECTION';
    btnPauseReset.classList.remove('armed');
  }

  function showHelp() { help.classList.add('open'); }
  function hideHelp() { help.classList.remove('open'); }

  return {
    showTitle({ found = 0, total = 32 } = {}) {
      title.classList.add('open');
      btnStart.textContent = found > 0 ? 'CONTINUE RIDING' : 'START RIDING';
      meta.textContent = found > 0 ? `Welcome back — ${found} of ${total} stickers in your Collector's Book.` : `${total} matatus waiting · start at Kencom at golden hour`;
    },
    hideTitle() { title.classList.remove('open'); },
    isTitleOpen() { return title.classList.contains('open'); },
    showPause({ muted = false } = {}) {
      pause.classList.add('open');
      btnPauseMute.textContent = muted ? 'SOUND: OFF' : 'SOUND: ON';
      disarmReset();
    },
    hidePause() { pause.classList.remove('open'); },
    isPauseOpen() { return pause.classList.contains('open'); },
    showHelp, hideHelp,
    isHelpOpen() { return help.classList.contains('open'); },
    setMutedLabel(muted) { btnPauseMute.textContent = muted ? 'SOUND: OFF' : 'SOUND: ON'; },
  };
}
