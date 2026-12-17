// ショート制限 for YouTube
// ページ再読み込みを伴わないサイト内移動（SPA遷移）でショートに入った場合に、
// 通常の再生画面（/watch?v=）へ転送する。ページ読み込み時の転送は rules.json が担当。
(() => {
  'use strict';

  const SHORTS_RE = /^\/shorts\/([A-Za-z0-9_-]{6,})/;

  function toWatchUrl(pathname) {
    const m = pathname.match(SHORTS_RE);
    return m ? `${location.origin}/watch?v=${m[1]}` : null;
  }

  // 現在地がショートなら転送
  function checkLocation() {
    const url = toWatchUrl(location.pathname);
    if (url) location.replace(url);
  }

  // ショートへのリンクをクリックした時点で横取りする（YouTube側の画面切替より先に処理）
  document.addEventListener(
    'click',
    (e) => {
      const a = e.target instanceof Element ? e.target.closest('a[href]') : null;
      if (!a) return;
      let u;
      try {
        u = new URL(a.href, location.href);
      } catch {
        return;
      }
      if (!/(^|\.)youtube\.com$/.test(u.hostname)) return;
      const url = toWatchUrl(u.pathname);
      if (!url) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      location.assign(url);
    },
    true
  );

  // YouTubeのサイト内移動完了イベント
  document.addEventListener('yt-navigate-finish', checkLocation, true);
  window.addEventListener('popstate', checkLocation, true);

  // 取りこぼし対策：URLの変化を定期的に確認
  let lastHref = location.href;
  setInterval(() => {
    if (location.href !== lastHref) {
      lastHref = location.href;
      checkLocation();
    }
  }, 500);

  checkLocation();
})();
