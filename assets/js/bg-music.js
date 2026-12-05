/*
 * Lagu latar "Sang Maestro Quantum" + tombol putar/jeda mengambang (kiri bawah).
 * Dipasang di semua halaman lewat <script src=".../assets/js/bg-music.js" defer>.
 *
 * - Browser memblokir audio bersuara yang mulai sendiri, jadi lagu mulai saat pengunjung menekan tombol.
 * - Setelah pengunjung memutar, lagu berlanjut di halaman berikutnya dari detik terakhir
 *   (status disimpan di localStorage). Kalau browser menolak memutar otomatis, lagu lanjut
 *   pada klik/sentuhan/tombol keyboard pertama.
 * - File audio baru diunduh saat diputar (preload="none"), jadi tidak memperlambat halaman.
 * - Lagu dijeda saat video YouTube di halaman diputar (event "qvideo:play").
 */
(function () {
  'use strict';

  // Ubah ke true kalau lagu harus mulai sendiri pada interaksi pertama pengunjung baru.
  var AUTO_START_ON_FIRST_INTERACTION = false;
  var TITLE = 'Sang Maestro Quantum';
  var VOLUME = 0.6;
  var KEY = 'qbgm';

  var script = document.currentScript;
  var src = new URL('../audio/sang-maestro-quantum.mp3', script ? script.src : location.href).href;

  function readState() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
  }
  function saveState(playing) {
    try {
      localStorage.setItem(KEY, JSON.stringify({ playing: playing, t: audio.currentTime || 0, at: Date.now() }));
    } catch (e) { /* mode privat: abaikan */ }
  }

  var audio = new Audio();
  audio.preload = 'none';
  audio.loop = true;
  audio.volume = VOLUME;

  var css = [
    '.qbgm{position:fixed;left:20px;bottom:20px;z-index:90;display:flex;align-items:center;gap:10px;',
    'margin:0;padding:6px 16px 6px 6px;border:1px solid rgba(26,60,110,.1);border-radius:999px;cursor:pointer;',
    'background:rgba(255,255,255,.94);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);',
    'box-shadow:0 8px 24px rgba(26,60,110,.18);color:#1a3c6e;font:600 13px/1.25 "Poppins",system-ui,sans-serif;text-align:left;',
    'transition:box-shadow .2s ease,background-color .2s ease}',
    '.qbgm:hover{box-shadow:0 10px 28px rgba(26,60,110,.26)}',
    '.qbgm:focus-visible{outline:3px solid #5cc8f0;outline-offset:3px}',
    '.qbgm__ico{flex:0 0 40px;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;',
    'background:linear-gradient(135deg,#16a5e4,#064ec1);color:#fff}',
    '.qbgm__ico svg{width:18px;height:18px;fill:currentColor}',
    '.qbgm__txt{display:flex;flex-direction:column;min-width:0}',
    '.qbgm__lbl{font-size:11px;font-weight:500;color:#64748b}',
    '.qbgm__ttl{white-space:nowrap}',
    '.qbgm__eq{display:flex;align-items:flex-end;gap:2px;height:14px;margin-left:2px}',
    '.qbgm__eq i{display:block;width:3px;height:4px;border-radius:2px;background:#16a5e4}',
    '.qbgm.is-playing .qbgm__eq i:nth-child(1){height:10px}',
    '.qbgm.is-playing .qbgm__eq i:nth-child(2){height:14px}',
    '.qbgm.is-playing .qbgm__eq i:nth-child(3){height:7px}',
    '@media (prefers-reduced-motion:no-preference){',
    '.qbgm.is-playing .qbgm__eq i{animation:qbgmEq .9s ease-in-out infinite alternate}',
    '.qbgm.is-playing .qbgm__eq i:nth-child(2){animation-delay:-.3s}',
    '.qbgm.is-playing .qbgm__eq i:nth-child(3){animation-delay:-.6s}}',
    '@keyframes qbgmEq{from{transform:scaleY(.35)}to{transform:scaleY(1)}}',
    '.qbgm__eq i{transform-origin:bottom}',
    '@media (max-width:600px){.qbgm{left:16px;bottom:16px;padding:4px;gap:0}.qbgm__txt,.qbgm__eq{display:none}',
    '.qbgm__ico{width:46px;height:46px;flex-basis:46px}}',
    '@media print{.qbgm{display:none}}'
  ].join('');

  var ICON_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l10.98-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14z"/></svg>';
  var ICON_PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="4.5" width="4" height="15" rx="1.2"/><rect x="14" y="4.5" width="4" height="15" rx="1.2"/></svg>';

  var btn, ico, lbl;

  function render() {
    var playing = !audio.paused;
    btn.classList.toggle('is-playing', playing);
    ico.innerHTML = playing ? ICON_PAUSE : ICON_PLAY;
    lbl.textContent = playing ? 'Sedang diputar' : 'Putar lagu';
    btn.setAttribute('aria-label', (playing ? 'Jeda' : 'Putar') + ' lagu latar: ' + TITLE);
  }

  function play() {
    if (!audio.src) audio.src = src;
    return audio.play();
  }

  function build() {
    var style = document.createElement('style');
    style.id = 'qbgm-style';
    style.textContent = css;
    document.head.appendChild(style);

    btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'qbgm';
    btn.innerHTML = '<span class="qbgm__ico"></span>' +
      '<span class="qbgm__txt"><span class="qbgm__lbl"></span><span class="qbgm__ttl">' + TITLE + '</span></span>' +
      '<span class="qbgm__eq" aria-hidden="true"><i></i><i></i><i></i></span>';
    ico = btn.querySelector('.qbgm__ico');
    lbl = btn.querySelector('.qbgm__lbl');
    document.body.appendChild(btn);

    btn.addEventListener('click', function () {
      if (audio.paused) {
        play().then(function () { saveState(true); }).catch(function () { render(); });
      } else {
        audio.pause();
        saveState(false);
      }
    });

    ['play', 'pause'].forEach(function (e) { audio.addEventListener(e, render); });
    render();
  }

  // Simpan posisi lagu saat pindah halaman / menutup tab
  addEventListener('pagehide', function () { if (audio.src) saveState(!audio.paused); });

  // Jeda saat video YouTube diputar
  document.addEventListener('qvideo:play', function () {
    if (!audio.paused) { audio.pause(); saveState(false); }
  });

  // Media Session: judul lagu di kontrol media HP / OS
  if ('mediaSession' in navigator) {
    navigator.mediaSession.metadata = new MediaMetadata({ title: TITLE, artist: 'LPK Quantum Telecommunication' });
    navigator.mediaSession.setActionHandler('play', function () { play().then(function () { saveState(true); }); });
    navigator.mediaSession.setActionHandler('pause', function () { audio.pause(); saveState(false); });
  }

  function resumeOnInteraction() {
    var events = ['pointerdown', 'keydown', 'touchstart'];
    function go(e) {
      if (btn && btn.contains(e.target)) return cleanup(); // klik tombol diurus handler tombol
      play().then(function () { saveState(true); }).catch(function () {});
      cleanup();
    }
    function cleanup() { events.forEach(function (ev) { removeEventListener(ev, go, true); }); }
    events.forEach(function (ev) { addEventListener(ev, go, { capture: true, passive: true }); });
  }

  function init() {
    build();
    var st = readState();
    if (st.playing) {
      audio.src = src;
      if (st.t) audio.currentTime = st.t;
      play().then(render).catch(resumeOnInteraction);
    } else if (AUTO_START_ON_FIRST_INTERACTION && !('playing' in st)) {
      resumeOnInteraction();
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
