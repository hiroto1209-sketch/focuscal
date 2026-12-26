(() => {
  'use strict';

  // FocusCal v101: mobile portrait P1 fixes.
  // Loaded last (defer) from index.html, following the existing overlay
  // pattern (ui-polish-v57.js, src/v76/feature-menu.js): inject a style
  // block plus small, guarded DOM adjustments. Every rule below is scoped
  // to max-width:600px so the desktop layout is untouched.
  const BUILD = '101';
  const MOBILE = '(max-width:600px)';

  const STYLE = `
  @media ${MOBILE}{
    /* ── P1-4: auxiliary text contrast ─────────────────────────────
       --muted (#4a4a70 on #09090f) is the root cause of most
       unreadable helper text; lift the token once, on mobile only. */
    :root{--muted:#8b8bb8}
    .bp-sub,.strip-lbl,#agenda-peek-label,.more-count,.tf-time,
    .ag-day-info,.ag-ev-time,.ev-meta,.form-label{
      font-size:.66rem!important;color:#9d9dc6!important;
    }
    .bp-title{font-size:.74rem!important;color:#c9c9e8!important}
    .tf-empty,.qm-empty,.ev-empty,.ag-empty,.pb-empty{
      color:#7d7da8!important;font-size:.74rem!important;
    }

    /* ── P1-3: weekday header clipping ─────────────────────────────
       .dl had no line-height and only 2px vertical padding, so the
       glyph box was shaved top and bottom. Give it a real line box;
       layout() re-measures #day-labels, so the slider shifts down. */
    #day-labels{padding:6px 8px 5px!important}
    .dl{
      font-size:.68rem!important;line-height:1.6!important;
      padding:3px 0!important;color:#9d9dc6!important;
    }
    .dl.sun{color:#e07070!important}
    .dl.sat{color:#6fa8dc!important}

    /* ── P1-4: in-cell event names ─────────────────────────────────
       Bigger, brighter pills. The leading time is stripped by JS
       below so the title itself gets the width; ellipsis remains as
       the final guard and the pill no longer bleeds past the cell. */
    .event-pills{max-width:100%}
    .pill{
      font-size:.58rem!important;line-height:1.35!important;
      padding:2px 4px!important;box-sizing:border-box;
    }
    .pill>span:last-child{
      min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;
    }
    .pill.done-pill{opacity:.55!important}
    .pill.cat-work{color:#8ab4ff!important}
    .pill.cat-personal{color:#c09aff!important}
    .pill.cat-health{color:#6fe08a!important}
    .pill.cat-family{color:#f5a854!important}
    .pill.cat-event{color:#f58fc4!important}
    .pill.cat-other{color:#a8a8cc!important}
    .more-count{font-size:.58rem!important}

    /* ── P1-1: bottom sheet + FAB overlap ──────────────────────────
       The peek sheet duplicated the header streak strip in its stats
       row; dropping that row (mobile only) makes the fixed sheet
       thinner and removes one competing information block. The
       stats themselves remain visible in the header strip. */
    #agenda-stats-row{display:none!important}
    #agenda-peek{
      padding:6px 14px calc(var(--safe-b) + 6px)!important;gap:3px!important;
    }
    #agenda-next-ev{font-size:.76rem!important}
    /* Let the last cards scroll fully clear of the FAB instead of
       ending underneath it (quick-memo "+" was hidden behind ✦). */
    .bottom-panels{gap:8px!important;padding-bottom:108px!important}
    .bp-card{padding:11px 12px!important}
    .month-page{padding-bottom:108px!important}
    /* Label the ✦ button. The caption sits in the margin reserved
       below the cluster so it never covers card content, and the
       open state no longer rotates the whole button (caption too). */
    #fab-cluster{right:12px!important;margin-bottom:20px}
    #fab-main{position:relative;overflow:visible}
    #fab-main::after{
      content:'メニュー';position:absolute;left:50%;top:calc(100% + 3px);
      transform:translateX(-50%);white-space:nowrap;pointer-events:none;
      font-size:.6rem;font-weight:700;letter-spacing:.06em;color:#c9c9e8;
      background:rgba(19,19,31,.88);border:1px solid var(--border2);
      border-radius:999px;padding:2px 8px;line-height:1.4;
    }
    body #fab-cluster.open #fab-main{transform:none!important}

    /* ── P1-2: celebration text ────────────────────────────────────
       Danmaku comments flew edge-to-edge, clipping at both sides and
       covering the content underneath for 3.4-6.6s. On mobile they
       become short, centred praise pills that stay inside the
       screen, fade out quickly, and clear on the next tap (JS). */
    #danmaku-layer{overflow:hidden}
    .dm-comment{
      left:50%!important;max-width:92vw;white-space:normal!important;
      text-align:center;box-sizing:border-box;
      font-size:1.02rem!important;line-height:1.35;
      background:rgba(13,13,24,.72);border-radius:999px;
      padding:6px 16px;
      animation:fcDmPraise 2.4s ease-out forwards!important;
    }
    .dm-sub{font-size:.72em!important;opacity:.95!important}
    @keyframes fcDmPraise{
      0%{transform:translate(-50%,10px) scale(.92);opacity:0}
      12%{transform:translate(-50%,0) scale(1);opacity:1}
      78%{transform:translate(-50%,0) scale(1);opacity:1}
      100%{transform:translate(-50%,-8px) scale(.98);opacity:0}
    }
    #combo-popup{max-width:92vw}
    #ach-card{max-width:92vw;box-sizing:border-box}
  }
  @media ${MOBILE} and (prefers-reduced-motion:reduce){
    .dm-comment{animation-duration:1.2s!important}
  }
  `;

  function injectStyle() {
    if (document.getElementById('fc-mobile-p1-v101')) return;
    const s = document.createElement('style');
    s.id = 'fc-mobile-p1-v101';
    s.textContent = STYLE;
    document.head.appendChild(s);
  }

  const isMobile = () => window.matchMedia(MOBILE).matches;

  // P1-1: make the ✦ button say what it is, for sighted and AT users.
  function labelFab() {
    const main = document.getElementById('fab-main');
    if (!main) return;
    main.title = 'メニュー';
    main.setAttribute('aria-label', 'メニュー');
  }

  // P1-4: drop the leading "9:00 " from in-cell pills on mobile so the
  // event title gets the full cell width. The time stays available in
  // the day sheet; it is also kept on the pill's title attribute.
  const TIME_PREFIX = /^(\d{1,2}:\d{2})\s+(.+)$/;
  function stripPillTimes(root) {
    if (!isMobile()) return;
    (root || document).querySelectorAll('.pill > span:last-child').forEach((span) => {
      const m = TIME_PREFIX.exec(span.textContent || '');
      if (!m) return;
      span.textContent = m[2];
      const pill = span.closest('.pill');
      if (pill && !pill.title) pill.title = `${m[1]} ${m[2]}`;
    });
  }

  // P1-2: cap simultaneous praise pills and let any tap end the
  // celebration immediately. The tap itself is never blocked.
  function clearCelebration() {
    const layer = document.getElementById('danmaku-layer');
    if (layer) while (layer.firstChild) layer.removeChild(layer.firstChild);
    document.getElementById('combo-popup')?.classList.remove('show');
    document.getElementById('achievement-popup')?.classList.remove('show');
  }

  function watchDanmaku() {
    const layer = document.getElementById('danmaku-layer');
    if (!layer || layer.dataset.fcMobileP1 === '1') return;
    layer.dataset.fcMobileP1 = '1';
    new MutationObserver(() => {
      if (!isMobile()) return;
      // Keep at most 3 praise pills on screen; drop the oldest first.
      while (layer.children.length > 3) layer.removeChild(layer.firstChild);
      [...layer.children].forEach((el) => {
        el.style.animationDuration = '2.4s';
      });
    }).observe(layer, { childList: true });
  }

  function run() {
    injectStyle();
    labelFab();
    stripPillTimes();
    watchDanmaku();

    // Calendar grids and panels are rebuilt on navigation; re-apply
    // the pill and FAB adjustments after rebuilds, debounced.
    let timer = 0;
    new MutationObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(() => { labelFab(); stripPillTimes(); watchDanmaku(); }, 60);
    }).observe(document.documentElement, { subtree: true, childList: true });

    // Tap-to-dismiss for the celebration (mobile only, non-blocking).
    document.addEventListener('pointerdown', () => {
      if (!isMobile()) return;
      const layer = document.getElementById('danmaku-layer');
      if (layer && layer.children.length) clearCelebration();
    }, { passive: true });

    // The weekday header is taller now; ask the app to re-measure its
    // fixed layout (its own resize handler calls layout()).
    requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));

    window.FOCUSCAL_MOBILE_P1_BUILD = BUILD;
  }

  // Inject CSS immediately (before first layout measurement), then run
  // DOM adjustments once the body exists.
  injectStyle();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run, { once: true });
  } else {
    run();
  }
})();
