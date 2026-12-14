const styles = `
  .weknora-wb, .weknora-settings, .weknora-popover, .weknora-card, .weknora-tool-card, .weknora-toggle-group {
    --wk-bg: var(--dsw-alias-bg-base, #161618);
    --wk-sidebar: color-mix(in oklab, var(--dsw-alias-markdown-code-block, #1C1C1F) 55%, var(--dsw-alias-bg-base, #161618));
    --wk-surface: var(--dsw-alias-bg-elevated, var(--dsw-alias-markdown-code-block, #252528));
    --wk-hover: color-mix(in oklab, var(--dsw-alias-label-primary, #F2F2F3) 6%, transparent);
    --wk-border: var(--dsw-alias-border-l1, rgba(255, 255, 255, 0.08));
    --wk-text: var(--dsw-alias-label-primary, #F2F2F3);
    --wk-text-2: var(--dsw-alias-label-secondary, #A1A1AA);
    --wk-text-3: var(--dsw-alias-label-caption, #8B8B95);
    --wk-accent: #22C55E;
    --wk-accent-strong: #16A34A;
    --wk-accent-text: color-mix(in oklab, #16A34A 74%, var(--wk-text));
    --wk-accent-bg: color-mix(in oklab, #22C55E 12%, transparent);
    --wk-accent-bg-hover: color-mix(in oklab, #22C55E 18%, transparent);
    --wk-accent-border: color-mix(in oklab, #16A34A 38%, var(--wk-border));
    --wk-danger: var(--dsw-alias-state-error-primary, #F87171);
    --wk-radius-sm: 6px;
    --wk-radius-md: 8px;
    --wk-radius-lg: 10px;
    --wk-ease: 150ms ease-out;
  }
  .weknora-button { min-block-size: 30px; min-inline-size: 30px; padding: 0 10px;
    display: inline-flex; align-items: center; justify-content: center; gap: 6px;
    border: 1px solid var(--dsw-alias-border-l1, rgba(255,255,255,0.08)); border-radius: 6px;
    background: transparent; color: var(--dsw-alias-label-primary, #F2F2F3); font: inherit; font-size: 13px;
    cursor: pointer; transition: background-color 150ms ease-out, border-color 150ms ease-out, color 150ms ease-out; }
  .weknora-button-sm { min-block-size: 26px; min-inline-size: 26px; padding: 0 8px; font-size: 12px; }
  .weknora-button-ghost { border-color: transparent; background: transparent; color: var(--wk-text-2, var(--dsw-alias-label-caption)); }
  .weknora-button-ghost:hover:not(:disabled) { background: var(--wk-hover, rgba(255,255,255,0.05)); color: var(--wk-text, var(--dsw-alias-label-primary)); }
  .weknora-button-icon { min-inline-size: 30px; inline-size: 30px; padding: 0; }
  .weknora-button-icon.weknora-button-sm { min-inline-size: 26px; inline-size: 26px; }
  .weknora-toggle { display: inline-flex; align-items: center; gap: 5px; transition: border-color 150ms ease-out, background-color 150ms ease-out, color 150ms ease-out; }
  .weknora-toggle svg { flex: none; }
  .weknora-toggle-dot { inline-size: 6px; block-size: 6px; border-radius: 50%; background: #22c55e; flex: none; }
  .weknora-toggle[aria-pressed="true"] { border-color: color-mix(in srgb, #22c55e 55%, var(--dsw-alias-border-l1));
    background: color-mix(in srgb, #22c55e 14%, transparent); }
  .weknora-button:hover:not(:disabled), .weknora-button[aria-pressed="true"] {
    background: var(--wk-hover, var(--dsw-alias-markdown-code-block)); }
  .weknora-button:disabled { opacity: .45; cursor: default; }
  .weknora-button:focus-visible, .weknora-card :is(summary, a, button):focus-visible {
    outline: 2px solid #22c55e; outline-offset: 2px; }
  .weknora-btn-primary { background: #22c55e; color: #052e16; border-color: #22c55e; font-weight: 600; padding: 0 12px; }
  .weknora-btn-primary:hover:not(:disabled) { background: #15803d; border-color: #15803d; color: #fff; }
  .weknora-btn-danger { color: var(--wk-danger, #f87171); }
  .weknora-btn-danger:hover:not(:disabled) { background: rgba(248, 113, 113, 0.1); border-color: rgba(248, 113, 113, 0.35); color: #f87171; }

  /* Chat cards & Markdown */
  .weknora-card { display: grid; gap: 10px; min-inline-size: 0; padding: 12px;
    border: 1px solid var(--dsw-alias-border-l1); border-radius: 10px;
    color: var(--dsw-alias-label-primary); overflow-wrap: anywhere; }
  .weknora-tool-card { display: grid; gap: 8px; padding: 8px 10px;
    border: 1px solid var(--dsw-alias-border-l1); border-radius: 10px;
    color: var(--dsw-alias-label-primary); font-size: 0.92em; }
  .weknora-tool-thumb { display: grid; gap: 4px; max-inline-size: 244px; }
  .weknora-tool-thumb-cap { font-size: 11px; color: var(--dsw-alias-label-caption);
    overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .weknora-hidden-fence { display: none !important; }
  .weknora-inline-gallery { display: flex; flex-wrap: wrap; gap: 12px; margin: 12px 0; align-items: flex-start; }
  .weknora-inline-figure { margin: 0; display: inline-grid; gap: 6px; padding: 8px;
    max-inline-size: min(620px, 100%);
    border: 1px solid var(--dsw-alias-border-l1); border-radius: 10px;
    background: var(--dsw-alias-markdown-code-block);
    transition: border-color 150ms ease-out, box-shadow 150ms ease-out; }
  .weknora-inline-figure:hover {
    border-color: color-mix(in srgb, var(--dsw-alias-label-primary) 28%, var(--dsw-alias-border-l1));
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.06); }
  .weknora-inline-figure img { display: block; max-inline-size: 100%; max-block-size: 420px;
    border-radius: 6px; object-fit: contain; cursor: zoom-in; background: rgba(255, 255, 255, 0.02); }
  .weknora-inline-figure figcaption { font-size: 12px; line-height: 1.45; color: var(--dsw-alias-label-caption);
    overflow-wrap: anywhere; }
  .weknora-header { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
  .weknora-badge { display: inline-flex; align-items: center; gap: 4px; padding: 1px 7px; font-size: 11.5px;
    border: 1px solid var(--dsw-alias-border-l1); border-radius: 999px;
    color: var(--dsw-alias-label-caption); line-height: 1.5; }
  .weknora-badge-ok { color: var(--wk-accent-text); border-color: var(--wk-accent-border); background: var(--wk-accent-bg); }
  .weknora-badge-err { color: var(--dsw-alias-state-error-primary, #f87171); border-color: color-mix(in srgb, #f87171 40%, transparent); background: rgba(248, 113, 113, 0.08); }
  .weknora-card :is(p, pre, blockquote, h3, h4, h5, h6) { margin: 0; }
  .weknora-question, .weknora-excerpt { white-space: pre-wrap; }
  .weknora-caption { color: var(--wk-text-3, var(--dsw-alias-label-caption)); font-size: 12px; }
  .weknora-error { color: var(--wk-danger, var(--dsw-alias-state-error-primary)); white-space: pre-wrap; font-size: 13px; }
  .weknora-ok { color: var(--wk-accent-text); }

  /* Fixed Markdown typography (compact, Notion/Obsidian reading rhythm) */
  .weknora-body { display: grid; gap: 12px; min-inline-size: 0; font-size: 15px; line-height: 1.75; color: var(--wk-text, var(--dsw-alias-label-primary)); }
  .weknora-card .weknora-body { font-size: 14px; line-height: 1.6; gap: 8px; }
  .weknora-body :is(p, pre, blockquote, h1, h2, h3, h4, h5, h6, ul, ol, hr) { margin: 0; }
  .weknora-body h1 { font-size: 26px; font-weight: 600; line-height: 1.3; margin-top: 8px; letter-spacing: -0.015em; }
  .weknora-body h2 { font-size: 20px; font-weight: 600; line-height: 1.35; margin-top: 12px; padding-bottom: 4px; border-bottom: 1px solid var(--wk-border); scroll-margin-top: 16px; }
  .weknora-body h3 { font-size: 17px; font-weight: 600; line-height: 1.4; margin-top: 8px; scroll-margin-top: 16px; }
  .weknora-body h4, .weknora-body h5, .weknora-body h6 { font-size: 15px; font-weight: 600; line-height: 1.45; margin-top: 6px; scroll-margin-top: 16px; }
  .weknora-body :is(ol, ul) { padding-inline-start: 22px; display: grid; gap: 4px; }
  .weknora-body li { line-height: 1.7; }
  .weknora-body blockquote { border-inline-start: 2px solid #22c55e; padding: 4px 12px; color: var(--wk-text-2, var(--dsw-alias-label-caption)); background: var(--wk-hover); border-radius: 0 6px 6px 0; }
  .weknora-callout { border-inline-start: 3px solid #22c55e; padding: 10px 14px; border-radius: 0 8px 8px 0;
    background: color-mix(in srgb, #22c55e 7%, var(--wk-surface, #252528));
    border-top: 1px solid rgba(34, 197, 94, 0.16); border-right: 1px solid rgba(34, 197, 94, 0.16); border-bottom: 1px solid rgba(34, 197, 94, 0.16);
    color: var(--wk-text); font-size: 14px; line-height: 1.68; }
  .weknora-body pre { background: var(--dsw-alias-markdown-code-block); overflow: auto; padding: 10px 12px; border-radius: 8px; font-size: 13px; line-height: 1.55; border: 1px solid var(--wk-border); }
  .weknora-body code { background: var(--dsw-alias-markdown-code-block); padding: 1px 5px; border-radius: 4px; font-size: 0.88em; }
  .weknora-body pre code { background: transparent; padding: 0; }
  .weknora-code-block { display: grid; gap: 4px; min-inline-size: 0; }
  .weknora-code-lang { font-size: 11px; color: var(--wk-text-3); text-transform: uppercase; letter-spacing: 0.04em; }
  .weknora-body a { color: var(--wk-accent-text); text-decoration: none; border-bottom: 1px solid color-mix(in oklab, var(--wk-accent-text) 40%, transparent); }
  .weknora-body a:hover { border-bottom-color: var(--wk-accent-text); }
  .weknora-hr { border: 0; border-top: 1px solid var(--wk-border); margin: 4px 0; }
  .weknora-table-wrap { overflow-x: auto; max-inline-size: 100%; border-radius: 8px; border: 1px solid var(--wk-border); }
  .weknora-table { border-collapse: collapse; inline-size: 100%; font-size: 13.5px; }
  .weknora-table :is(th, td) { border-bottom: 1px solid var(--wk-border); padding: 7px 10px; text-align: start; vertical-align: top; min-inline-size: 84px; line-height: 1.55; }
  .weknora-table th { background: var(--dsw-alias-markdown-code-block); font-weight: 600; color: var(--wk-text-2); font-size: 12.5px; white-space: nowrap; }
  .weknora-table tr:last-child td { border-bottom: 0; }
  .weknora-sheet-wrap { display: flex; flex-direction: column; gap: 10px; inline-size: 100%; max-inline-size: 100%; min-inline-size: 0; }
  .weknora-sheet-tabs { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; padding-bottom: 6px; border-bottom: 1px solid var(--wk-border); }
  .weknora-sheet-tab { display: inline-flex; align-items: center; gap: 5px; block-size: 28px; padding: 0 10px; border-radius: 6px;
    border: 1px solid var(--wk-border); background: transparent; color: var(--wk-text-2); font: inherit; font-size: 12.5px; cursor: pointer; }
  .weknora-sheet-tab:hover { background: var(--wk-hover); color: var(--wk-text); }
  .weknora-sheet-tab.is-active { background: var(--wk-accent-bg); color: var(--wk-accent-text); border-color: var(--wk-accent-border); font-weight: 500; }
  .weknora-sheet-table { border-collapse: collapse; min-inline-size: 100%; font-size: 13px; }
  .weknora-sheet-table :is(th, td) { border: 1px solid var(--wk-border); padding: 6px 10px; text-align: start; vertical-align: top; min-inline-size: 92px; max-inline-size: 360px; white-space: pre-wrap; word-break: break-word; line-height: 1.5; }
  .weknora-sheet-table thead th { position: sticky; top: 0; z-index: 2; background: var(--wk-surface); font-weight: 600; color: var(--wk-text); }
  .weknora-sheet-rownum { min-inline-size: 38px !important; width: 38px; text-align: center !important; color: var(--wk-text-3); background: var(--wk-sidebar); font-variant-numeric: tabular-nums; user-select: none; }

  .weknora-ref-list { margin: 6px 0 0; padding-inline-start: 20px; display: grid; gap: 10px; }
  .weknora-ref-item { display: grid; gap: 4px; }
  .weknora-chunk-list { display: grid; gap: 10px; max-inline-size: 800px; }
  .weknora-chunk { display: grid; gap: 8px; padding: 12px 14px; border: 1px solid var(--wk-border); border-radius: 10px; background: color-mix(in srgb, var(--wk-surface) 45%, transparent); }
  .weknora-chunk-head { display: flex; align-items: center; justify-content: space-between; font-size: 11.5px; color: var(--wk-text-3); }
  .weknora-kv { display: grid; grid-template-columns: 120px 1fr; gap: 8px 16px; font-size: 13.5px; }
  .weknora-kv dt { color: var(--wk-text-3); }
  .weknora-kv dd { margin: 0; word-break: break-all; color: var(--wk-text); }
  .weknora-actions { display: inline-flex; gap: 6px; flex-wrap: wrap; align-items: center; }
  .weknora-gallery { display: flex; flex-wrap: wrap; gap: 10px; margin-block-start: 4px; justify-self: start; align-items: flex-start; }
  .weknora-image { display: inline-flex; align-items: center; justify-content: center; width: fit-content; max-inline-size: 100%; padding: 4px; border-radius: 8px; overflow: hidden; }
  .weknora-image img { display: block; width: auto; height: auto; max-inline-size: min(260px, 100%); max-block-size: 190px; border-radius: 6px; object-fit: contain; }
  .weknora-wiki-article .weknora-image img, .weknora-wb-reader-wrap .weknora-image img { max-inline-size: min(620px, 100%); max-block-size: 400px; }
  .weknora-dialog { max-inline-size: min(90vw, 1200px); max-block-size: 90dvh; padding: 14px;
    border: 1px solid var(--wk-border); border-radius: 10px;
    background: var(--wk-surface, #252528); color: var(--wk-text, #F2F2F3); }
  .weknora-dialog img { display: block; max-inline-size: 100%; max-block-size: 74dvh; object-fit: contain; margin-block-start: 8px; }
  .weknora-card summary { min-block-size: 24px; cursor: pointer; }
  .weknora-card footer { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
  .weknora-pending { display: inline-flex; align-items: center; flex-wrap: wrap; gap: 8px; color: var(--wk-text-2); font-size: 13px; }
  .weknora-spinner { inline-size: 14px; block-size: 14px; flex: none;
    border: 2px solid var(--wk-border); border-top-color: #22c55e;
    border-radius: 50%; animation: weknora-spin 850ms linear infinite; }
  @keyframes weknora-spin { to { transform: rotate(360deg); } }
  @media (prefers-reduced-motion: reduce) { .weknora-spinner { animation-duration: 2400ms; } }
  .weknora-elapsed { font-variant-numeric: tabular-nums; }
  .weknora-row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
  .weknora-grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px; align-items: start; }
  .weknora-field { display: grid; gap: 6px; align-content: start; }
  .weknora-field label { font-weight: 500; font-size: 13px; color: var(--wk-text); }
  .weknora-input { inline-size: 100%; box-sizing: border-box; block-size: 34px; padding: 0 10px;
    border: 1px solid var(--wk-border); border-radius: 6px;
    background: var(--dsw-alias-markdown-code-block, #1C1C1F); color: var(--wk-text); font: inherit; font-size: 13px;
    transition: border-color 150ms ease-out, box-shadow 150ms ease-out; }
  textarea.weknora-input { block-size: auto; padding: 8px 10px; }
  .weknora-input:focus-visible { outline: none; border-color: #22c55e;
    box-shadow: 0 0 0 2px rgba(34, 197, 94, 0.22); }
  .weknora-input-wrap { position: relative; display: flex; align-items: center; }
  .weknora-input-wrap .weknora-input { padding-inline-end: 34px; }
  .weknora-input-icon-left { position: relative; display: flex; align-items: center; flex: 1; min-inline-size: 0; }
  .weknora-input-icon-left > svg { position: absolute; left: 9px; color: var(--wk-text-3); pointer-events: none; flex: none; }
  .weknora-input-icon-left > input { padding-inline-start: 30px; }
  .weknora-input-action { position: absolute; right: 4px; border: 0; background: transparent; color: var(--wk-text-3);
    inline-size: 26px; block-size: 26px; border-radius: 5px; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; }
  .weknora-input-action:hover { color: var(--wk-text); background: var(--wk-hover); }

  /* Dropdown / Menu */
  .weknora-menu-anchor { position: relative; display: inline-flex; }
  .weknora-dropdown { position: absolute; top: calc(100% + 6px); left: 0; z-index: 80; min-inline-size: 220px;
    max-inline-size: min(320px, 90vw); padding: 6px; border-radius: 10px;
    border: 1px solid var(--wk-border); background: var(--wk-surface);
    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.36), 0 2px 8px rgba(0, 0, 0, 0.18);
    display: flex; flex-direction: column; gap: 4px; }
  .weknora-dropdown.is-right { left: auto; right: 0; }
  .weknora-dropdown-list { max-block-size: 260px; overflow-y: auto; overscroll-behavior: contain; display: flex; flex-direction: column; gap: 2px; }
  .weknora-dropdown-item { display: flex; align-items: center; justify-content: space-between; gap: 8px;
    width: 100%; min-block-size: 32px; padding: 0 8px; border: 0; border-radius: 6px; background: transparent;
    color: var(--wk-text); font: inherit; font-size: 13px; text-align: start; cursor: pointer;
    transition: background-color 150ms ease-out; }
  .weknora-dropdown-item:hover { background: var(--wk-hover); }
  .weknora-dropdown-item.is-active { background: var(--wk-accent-bg); color: var(--wk-accent-text); font-weight: 500; }
  .weknora-dropdown-item.is-danger { color: var(--wk-danger); }
  .weknora-dropdown-item.is-danger:hover { background: rgba(248, 113, 113, 0.1); }
  .weknora-dropdown-sep { height: 1px; background: var(--wk-border); margin: 3px 4px; }
  .weknora-dropdown-label { font-size: 11px; font-weight: 600; color: var(--wk-text-3); padding: 4px 8px 2px; text-transform: uppercase; letter-spacing: 0.04em; }

  /* Switch */
  .weknora-switch { position: relative; inline-size: 36px; block-size: 20px; flex: none; display: inline-block; }
  .weknora-switch input { position: absolute; opacity: 0; width: 0; height: 0; }
  .weknora-switch-track { position: absolute; inset: 0; border-radius: 999px;
    background: color-mix(in srgb, var(--wk-text-3) 35%, transparent); transition: background-color 150ms ease-out; }
  .weknora-switch-track::after { content: ''; position: absolute; top: 2px; left: 2px; width: 16px; height: 16px;
    border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,0.3); transition: transform 150ms ease-out; }
  .weknora-switch input:checked + .weknora-switch-track { background: #22c55e; }
  .weknora-switch input:checked + .weknora-switch-track::after { transform: translateX(16px); }
  .weknora-switch input:focus-visible + .weknora-switch-track { outline: 2px solid #22c55e; outline-offset: 2px; }

  /* Settings (macOS grouped tabs + sticky bottom footer) */
  .weknora-settings { display: flex; flex-direction: column; min-block-size: 100%; max-inline-size: 720px; color: var(--wk-text); }
  .weknora-set-header { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding-bottom: 12px; }
  .weknora-set-title { display: flex; align-items: center; gap: 8px; margin: 0; font-size: 16px; font-weight: 600; }
  .weknora-set-status-pill { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; padding: 2px 9px; border-radius: 999px;
    border: 1px solid var(--wk-border); color: var(--wk-text-2); }
  .weknora-set-status-pill.is-ok { color: var(--wk-accent-text); border-color: var(--wk-accent-border); background: var(--wk-accent-bg); }
  .weknora-set-tabs { display: flex; align-items: center; gap: 4px; border-bottom: 1px solid var(--wk-border); margin-bottom: 18px; }
  .weknora-set-tab { position: relative; padding: 8px 12px; border: 0; background: transparent; color: var(--wk-text-2);
    font: inherit; font-size: 13px; font-weight: 500; cursor: pointer; transition: color 150ms ease-out; }
  .weknora-set-tab:hover { color: var(--wk-text); }
  .weknora-set-tab.is-active { color: var(--wk-text); }
  .weknora-set-tab.is-active::after { content: ''; position: absolute; left: 8px; right: 8px; bottom: -1px; height: 2px; border-radius: 2px; background: #22c55e; }
  .weknora-set-body { display: grid; gap: 16px; padding-bottom: 20px; flex: 1 1 auto; align-content: start; }
  .weknora-set-section { display: grid; gap: 14px; padding: 16px; border: 1px solid var(--wk-border); border-radius: 10px;
    background: color-mix(in srgb, var(--wk-surface) 38%, transparent); }
  .weknora-set-banner { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px;
    padding: 9px 12px; border-radius: 8px; font-size: 12.5px; border: 1px solid var(--wk-border); }
  .weknora-set-banner.is-ok { border-color: var(--wk-accent-border); background: var(--wk-accent-bg); color: var(--wk-accent-text); }
  .weknora-set-banner.is-err { border-color: rgba(248, 113, 113, 0.35); background: rgba(248, 113, 113, 0.08); color: #f87171; }
  .weknora-set-switches { display: grid; }
  .weknora-set-switch-row { display: flex; align-items: center; justify-content: space-between; gap: 16px;
    padding: 11px 0; border-bottom: 1px solid var(--wk-border); cursor: pointer; }
  .weknora-set-switch-row:first-child { padding-top: 2px; }
  .weknora-set-switch-row:last-child { border-bottom: 0; padding-bottom: 2px; }
  .weknora-set-switch-meta { display: grid; gap: 2px; min-inline-size: 0; }
  .weknora-set-switch-title { font-size: 13.5px; font-weight: 500; color: var(--wk-text); }
  .weknora-set-details { border: 1px solid var(--wk-border); border-radius: 8px; overflow: hidden; }
  .weknora-set-details > summary { list-style: none; display: flex; align-items: center; gap: 6px;
    padding: 10px 12px; font-size: 13px; font-weight: 500; color: var(--wk-text-2); cursor: pointer; user-select: none; }
  .weknora-set-details > summary::-webkit-details-marker { display: none; }
  .weknora-set-details > summary::before { content: '▸'; font-size: 11px; color: var(--wk-text-3); transition: transform 150ms ease-out; }
  .weknora-set-details[open] > summary::before { transform: rotate(90deg); }
  .weknora-set-details > summary:hover { color: var(--wk-text); background: var(--wk-hover); }
  .weknora-set-details-body { display: grid; gap: 12px; padding: 12px; border-top: 1px solid var(--wk-border); }
  .weknora-set-footer { position: sticky; bottom: 0; z-index: 10; display: flex; align-items: center; justify-content: space-between; gap: 12px;
    padding: 12px 0 4px; margin-top: auto; border-top: 1px solid var(--wk-border);
    background: var(--wk-bg); }
  .weknora-set-kb-trigger { display: flex; align-items: center; justify-content: space-between; gap: 8px; width: 100%;
    min-block-size: 34px; padding: 4px 10px; border: 1px solid var(--wk-border); border-radius: 6px;
    background: var(--dsw-alias-markdown-code-block, #1C1C1F); color: var(--wk-text); font: inherit; font-size: 13px; cursor: pointer; text-align: start; }
  .weknora-set-kb-trigger:hover { border-color: color-mix(in srgb, var(--wk-text-3) 55%, var(--wk-border)); }

  /* Workbench shell & 48px Topbar */
  .weknora-wb { display: flex; flex-direction: column; height: 100%; min-block-size: 0; overflow: hidden;
    color: var(--wk-text); background: var(--wk-bg); }
  .weknora-wb-topbar { display: flex; align-items: center; justify-content: space-between; gap: 10px;
    block-size: 48px; padding: 0 14px; border-bottom: 1px solid var(--wk-border); flex: none;
    background: var(--wk-bg); }
  .weknora-wb-top-left { display: flex; align-items: center; gap: 8px; min-inline-size: 0; }
  .weknora-wb-top-right { display: flex; align-items: center; gap: 6px; flex: none; }
  .weknora-kb-switcher { display: inline-flex; align-items: center; gap: 7px; block-size: 30px; padding: 0 10px;
    border: 1px solid transparent; border-radius: 6px; background: transparent; color: var(--wk-text);
    font: inherit; font-size: 13.5px; font-weight: 600; cursor: pointer; max-inline-size: 220px;
    transition: background-color 150ms ease-out, border-color 150ms ease-out; }
  .weknora-kb-switcher:hover, .weknora-kb-switcher[aria-expanded="true"] { background: var(--wk-hover); border-color: var(--wk-border); }
  .weknora-kb-switcher-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .weknora-wb-navtabs { display: inline-flex; align-items: center; gap: 2px; padding: 2px;
    border-radius: 7px; background: color-mix(in srgb, var(--wk-surface) 60%, transparent); border: 1px solid var(--wk-border); }
  .weknora-wb-navtab { display: inline-flex; align-items: center; gap: 5px; block-size: 26px; padding: 0 10px; font-size: 12.5px;
    border: 0; border-radius: 5px; background: transparent; color: var(--wk-text-2); cursor: pointer; font: inherit; font-weight: 500;
    transition: background-color 150ms ease-out, color 150ms ease-out; }
  .weknora-wb-navtab:hover { color: var(--wk-text); }
  .weknora-wb-navtab.is-active { color: var(--wk-accent-text); background: var(--wk-accent-bg); }
  .weknora-wb-notice { flex: 0 1 380px; min-inline-size: 0; display: inline-flex; align-items: center; gap: 6px;
    padding: 3px 10px; border-radius: 6px; border: 1px solid rgba(245, 158, 11, 0.28);
    background: rgba(245, 158, 11, 0.08); color: var(--wk-text-2); font-size: 12px; }
  .weknora-wb-notice svg { flex: none; color: #f59e0b; }
  .weknora-wb-notice-text { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .weknora-wb-shell { display: flex; flex: 1; min-block-size: 0; overflow: hidden; position: relative; }
  .weknora-wb-main { flex: 1; min-inline-size: 0; display: flex; min-block-size: 0; overflow: hidden; }

  /* Resizer handle */
  .weknora-resizer { width: 5px; margin-inline: -2px; flex: none; cursor: col-resize; position: relative; z-index: 5; }
  .weknora-resizer::after { content: ''; position: absolute; inset-block: 0; left: 2px; width: 1px; background: var(--wk-border); transition: background-color 150ms ease-out, width 150ms ease-out; }
  .weknora-resizer:hover::after, .weknora-resizer.is-dragging::after { background: #22c55e; width: 2px; left: 1.5px; }

  /* Document List Pane */
  .weknora-wb-list-pane { flex: none; display: flex; flex-direction: column; min-block-size: 0; overflow: hidden;
    background: var(--wk-sidebar); }
  .weknora-wb-list-head { flex: none; display: grid; gap: 8px; padding: 12px 12px 10px; border-bottom: 1px solid var(--wk-border); }
  .weknora-wb-list-title-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
  .weknora-wb-list-title { display: inline-flex; align-items: center; gap: 6px; font-size: 13.5px; font-weight: 600; color: var(--wk-text); }
  .weknora-wb-count-pill { font-size: 11.5px; font-weight: 500; color: var(--wk-text-3); padding: 0 6px; border-radius: 999px;
    background: var(--wk-hover); font-variant-numeric: tabular-nums; }
  .weknora-wb-list-search-row { display: flex; align-items: center; gap: 6px; }
  .weknora-wb-search-input { inline-size: 100%; min-inline-size: 0; block-size: 30px; padding: 0 8px 0 30px; box-sizing: border-box;
    border: 1px solid var(--wk-border); border-radius: 6px; background: var(--wk-bg); color: var(--wk-text);
    font: inherit; font-size: 12.5px; transition: border-color 150ms ease-out; }
  .weknora-wb-search-input:focus-visible { outline: none; border-color: #22c55e; }
  .weknora-wb-status-bar { display: flex; align-items: center; gap: 4px; }
  .weknora-wb-status-pill { display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px; border: 0; border-radius: 5px;
    background: transparent; color: var(--wk-text-3); font: inherit; font-size: 11.5px; cursor: pointer;
    transition: background-color 150ms ease-out, color 150ms ease-out; font-variant-numeric: tabular-nums; }
  .weknora-wb-status-pill:hover { background: var(--wk-hover); color: var(--wk-text); }
  .weknora-wb-status-pill.is-active { background: var(--wk-accent-bg); color: var(--wk-accent-text); font-weight: 500; }
  .weknora-wb-doclist { flex: 1; min-block-size: 0; overflow-y: auto; overscroll-behavior: contain;
    padding: 6px 8px; display: flex; flex-direction: column; gap: 2px; }
  .weknora-wb-doclist.is-dragging { outline: 2px dashed #22c55e; outline-offset: -6px; background: var(--wk-accent-bg); }
  .weknora-wb-docitem { position: relative; display: flex; align-items: flex-start; gap: 10px; padding: 9px 10px; min-block-size: 56px;
    box-sizing: border-box; border-radius: 8px; border: 1px solid transparent; cursor: pointer;
    transition: background-color 150ms ease-out, border-color 150ms ease-out; }
  .weknora-wb-docitem:hover { background: var(--wk-hover); }
  .weknora-wb-docitem.is-active { background: var(--wk-accent-bg); border-color: var(--wk-accent-border); }
  .weknora-wb-docitem.is-active::before { content: ''; position: absolute; inset-block: 8px; inset-inline-start: 0; width: 3px;
    border-radius: 0 3px 3px 0; background: var(--wk-accent-strong); }
  .weknora-wb-docitem.is-active:hover { background: var(--wk-accent-bg-hover); }
  .weknora-wb-doccheck { inline-size: 15px; block-size: 15px; margin: 6px 0 0; flex: none; accent-color: #22c55e; cursor: pointer;
    opacity: 0; transition: opacity 150ms ease-out; }
  .weknora-wb-docitem:hover .weknora-wb-doccheck,
  .weknora-wb-doccheck:checked,
  .weknora-wb-doclist.is-batch .weknora-wb-doccheck { opacity: 1; }
  .weknora-wb-doccheck-slot { width: 0; overflow: hidden; flex: none; transition: width 150ms ease-out, margin 150ms ease-out; }
  .weknora-wb-docitem:hover .weknora-wb-doccheck-slot,
  .weknora-wb-docitem.is-checked .weknora-wb-doccheck-slot,
  .weknora-wb-doclist.is-batch .weknora-wb-doccheck-slot { width: 16px; }
  .weknora-wb-docitem-body { flex: 1; min-inline-size: 0; display: grid; gap: 4px; }
  .weknora-wb-docitem-title { font-size: 13px; font-weight: 500; line-height: 1.38; color: var(--wk-text);
    display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; word-break: break-word; }
  .weknora-wb-docitem.is-active .weknora-wb-docitem-title { color: var(--wk-text); font-weight: 600; }
  .weknora-wb-docitem.is-active .weknora-wb-docitem-meta { color: var(--wk-text-2); }
  .weknora-wb-docitem-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 5px;
    font-size: 11px; color: var(--wk-text-3); line-height: 1.2; }
  .weknora-wb-dot { inline-size: 6px; block-size: 6px; border-radius: 50%; background: var(--wk-text-3); flex: none; }
  .weknora-wb-dot.is-ok { background: #22c55e; opacity: 0.78; }
  .weknora-wb-dot.is-proc { background: #f59e0b; }
  .weknora-wb-dot.is-err { background: #f87171; }
  .weknora-wb-status { display: inline-flex; align-items: center; gap: 4px; }

  /* Unified SVG File Type Icon */
  .weknora-filetype-icon { inline-size: 28px; block-size: 28px; border-radius: 6px; flex: none; margin-top: 1px;
    display: inline-flex; align-items: center; justify-content: center; }

  /* Document Detail / Preview Pane */
  .weknora-wb-detail-pane { flex: 1; min-inline-size: 0; display: flex; flex-direction: column; min-block-size: 0; overflow: hidden; background: var(--wk-bg); }
  .weknora-wb-detail-top { flex: none; display: flex; align-items: center; justify-content: space-between; gap: 12px;
    block-size: 46px; padding: 0 20px; border-bottom: 1px solid var(--wk-border); }
  .weknora-wb-detail-title { display: flex; align-items: center; gap: 8px; min-inline-size: 0; flex: 1; }
  .weknora-wb-detail-title strong { font-size: 14px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--wk-text); }
  .weknora-wb-detail-subbar { flex: none; display: flex; align-items: center; justify-content: space-between; gap: 12px;
    padding: 0 20px; block-size: 38px; border-bottom: 1px solid var(--wk-border); }
  .weknora-wb-subtabs { display: flex; align-items: center; gap: 4px; height: 100%; }
  .weknora-wb-subtab { position: relative; display: inline-flex; align-items: center; gap: 5px; height: 100%; padding: 0 10px;
    border: 0; background: transparent; color: var(--wk-text-2); font: inherit; font-size: 12.5px; font-weight: 500; cursor: pointer;
    transition: color 150ms ease-out; }
  .weknora-wb-subtab:hover { color: var(--wk-text); }
  .weknora-wb-subtab.is-active { color: var(--wk-accent-text); }
  .weknora-wb-subtab.is-active::after { content: ''; position: absolute; left: 6px; right: 6px; bottom: 0; height: 2px; border-radius: 2px; background: #22c55e; }
  .weknora-wb-detail-body { flex: 1; min-block-size: 0; overflow-y: auto; overscroll-behavior: contain;
    padding: 24px 36px 36px; display: flex; flex-direction: column; align-items: stretch; }
  .weknora-wb-detail-body.is-frame { padding: 0; overflow: hidden; }
  .weknora-wb-reader-wrap { inline-size: 100%; max-inline-size: 820px; margin-inline: auto; display: grid; gap: 14px; }
  .weknora-wb.is-focus .weknora-wb-reader-wrap { max-inline-size: 980px; }
  .weknora-wb-reader-wrap.is-wide { max-inline-size: 100%; }
  .weknora-rag-drawer { margin: 12px 20px 0; padding: 14px 16px; border: 1px solid rgba(34, 197, 94, 0.28);
    border-radius: 10px; background: color-mix(in srgb, var(--wk-surface) 88%, transparent); display: grid; gap: 10px; flex: none; max-block-size: 46vh; overflow-y: auto; }
  .weknora-rag-hit { display: grid; gap: 6px; padding: 10px 12px; border-radius: 8px; border: 1px solid var(--wk-border); background: var(--wk-bg); }
  .weknora-wb-origin-frame { width: 100%; height: 100%; border: 0; background: #fff; flex: 1; }
  .weknora-wb-detail-empty { flex: 1; display: grid; place-content: center; text-align: center; gap: 8px;
    padding: 36px 24px; color: var(--wk-text-3); }
  .weknora-wb-panel { margin: 12px 20px 0; padding: 14px 16px; border: 1px solid var(--wk-border);
    border-radius: 10px; background: var(--wk-surface); display: grid; gap: 12px; flex: none; }
  .weknora-wb-tabs { display: flex; align-items: center; gap: 6px; border-bottom: 1px solid var(--wk-border); padding-bottom: 8px; }
  .weknora-wb-drop { border: 1.5px dashed var(--wk-border); border-radius: 8px; padding: 22px 16px;
    text-align: center; cursor: pointer; display: grid; gap: 6px; transition: border-color 150ms ease-out; }
  .weknora-wb-drop:hover { border-color: #22c55e; }
  .weknora-wb-textarea { min-block-size: 110px; resize: vertical; font-family: inherit; }
  .weknora-wb-empty { padding: 44px 20px; text-align: center; color: var(--wk-text-3); display: grid; gap: 10px; justify-items: center; }
  .weknora-wb-batchbar { margin: 6px 8px 2px; padding: 6px 8px; display: flex; flex-wrap: wrap; align-items: center; gap: 6px;
    border: 1px solid rgba(34, 197, 94, 0.35); border-radius: 8px; background: var(--wk-accent-bg); flex: none; }
  .weknora-wb-pager { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 12px;
    border-top: 1px solid var(--wk-border); flex: none; }
  .weknora-wb-tagrow { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 6px 10px;
    border-radius: 6px; border: 1px solid var(--wk-border); }
  .weknora-wb-select { block-size: 28px; padding: 0 8px; border: 1px solid var(--wk-border); border-radius: 6px;
    background: var(--wk-bg); color: var(--wk-text); font: inherit; font-size: 12px; }

  /* Wiki 3-column Notion/Obsidian layout */
  .weknora-wiki-layout { display: flex; flex: 1; min-block-size: 0; overflow: hidden; }
  .weknora-wiki-sidebar { flex: none; display: flex; flex-direction: column; min-block-size: 0; overflow: hidden;
    padding: 10px; gap: 8px; background: var(--wk-sidebar); }
  .weknora-wiki-seg { display: grid; grid-template-columns: 1fr 1fr; gap: 3px; padding: 2px; border-radius: 7px;
    background: var(--wk-bg); border: 1px solid var(--wk-border); }
  .weknora-wiki-seg-btn { block-size: 26px; border: 0; border-radius: 5px; background: transparent; color: var(--wk-text-2);
    font: inherit; font-size: 12px; font-weight: 500; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 5px;
    transition: background-color 150ms ease-out, color 150ms ease-out; }
  .weknora-wiki-seg-btn:hover { color: var(--wk-text); }
  .weknora-wiki-seg-btn.is-active { background: var(--wk-accent-bg); color: var(--wk-accent-text); }
  .weknora-wiki-tree { flex: 1; min-block-size: 0; overflow-y: auto; overflow-x: hidden; overscroll-behavior: contain;
    display: flex; flex-direction: column; gap: 2px; }
  .weknora-wiki-item { display: flex; align-items: center; justify-content: space-between; gap: 6px; width: 100%; min-inline-size: 0;
    block-size: 30px; text-align: start; padding: 0 8px; border: 0; border-radius: 6px; background: transparent;
    color: var(--wk-text-2); font: inherit; font-size: 13px; cursor: pointer; box-sizing: border-box;
    transition: background-color 150ms ease-out, color 150ms ease-out; }
  .weknora-wiki-item:hover { background: var(--wk-hover); color: var(--wk-text); }
  .weknora-wiki-item.is-active { color: var(--wk-accent-text); background: var(--wk-accent-bg); font-weight: 500; }
  .weknora-wiki-item-label { flex: 1; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .weknora-wiki-folder-head { display: flex; align-items: center; justify-content: space-between; gap: 6px; width: 100%; min-inline-size: 0;
    block-size: 30px; text-align: start; padding: 0 6px; border: 0; border-radius: 6px; background: transparent;
    color: var(--wk-text); font: inherit; font-size: 12.5px; font-weight: 600; cursor: pointer; box-sizing: border-box; }
  .weknora-wiki-folder-head:hover { background: var(--wk-hover); }
  .weknora-wiki-children { padding-inline-start: 12px; margin-inline-start: 8px; border-inline-start: 1px solid var(--wk-border);
    display: flex; flex-direction: column; gap: 1px; min-inline-size: 0; }
  .weknora-wiki-main { flex: 1; min-inline-size: 0; display: flex; min-block-size: 0; overflow: hidden; position: relative; }
  .weknora-wiki-reader { flex: 1; min-inline-size: 0; overflow-y: auto; overscroll-behavior: contain; padding: 24px 40px 48px; }
  .weknora-wiki-article { max-inline-size: 800px; margin-inline: auto; display: grid; gap: 14px; }
  .weknora-wiki-navrow { display: flex; align-items: center; justify-content: space-between; gap: 10px; min-block-size: 28px; }
  .weknora-wiki-crumb { display: flex; align-items: center; gap: 6px; font-size: 12.5px; color: var(--wk-text-3); min-inline-size: 0; }
  .weknora-wiki-h1 { margin: 4px 0 0; font-size: 26px; font-weight: 600; line-height: 1.3; letter-spacing: -0.015em; color: var(--wk-text); }
  .weknora-wiki-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; font-size: 12.5px; color: var(--wk-text-3); padding-bottom: 12px; border-bottom: 1px solid var(--wk-border); }
  .weknora-wiki-link { color: var(--wk-accent-text); background: none; border: 0; padding: 0; font: inherit; cursor: pointer;
    border-bottom: 1px solid color-mix(in oklab, var(--wk-accent-text) 40%, transparent); transition: border-color 150ms ease-out; }
  .weknora-wiki-link:hover { border-bottom-color: var(--wk-accent-text); }
  .weknora-wiki-aside { width: 224px; flex: none; box-sizing: border-box; border-inline-start: 1px solid var(--wk-border); padding: 20px 14px;
    overflow-y: auto; overflow-x: hidden; overscroll-behavior: contain; display: flex; flex-direction: column; gap: 20px; }
  .weknora-wiki-aside-sec { display: grid; gap: 6px; min-inline-size: 0; }
  .weknora-wiki-aside-title { font-size: 11.5px; font-weight: 600; color: var(--wk-text-3); text-transform: uppercase; letter-spacing: 0.04em; padding-inline: 6px; }
  .weknora-wiki-toc-list { display: grid; gap: 2px; min-inline-size: 0; }
  .weknora-wiki-toc-btn { display: flex; align-items: center; gap: 6px; width: 100%; min-inline-size: 0; border: 0; background: transparent;
    color: var(--wk-text-3); font: inherit; font-size: 12px; line-height: 1.4; padding: 4px 6px; border-radius: 5px;
    cursor: pointer; text-align: start; transition: color 150ms ease-out, background-color 150ms ease-out; box-sizing: border-box; }
  .weknora-wiki-toc-btn span { flex: 1; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .weknora-wiki-toc-btn:hover { color: var(--wk-text); background: var(--wk-hover); }
  .weknora-wiki-toc-btn.is-active { color: var(--wk-accent-text); font-weight: 500; background: var(--wk-accent-bg); }
  .weknora-wiki-rel-btn { display: flex; align-items: center; gap: 6px; width: 100%; min-inline-size: 0; border: 0; background: transparent;
    color: var(--wk-text-2); font: inherit; font-size: 12.5px; padding: 4px 6px; border-radius: 5px; cursor: pointer; text-align: start; box-sizing: border-box; }
  .weknora-wiki-rel-btn:hover { color: var(--wk-accent-text); background: var(--wk-hover); }
  .weknora-wiki-rel-btn span { flex: 1; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .weknora-wiki-overview { display: grid; gap: 18px; }
  .weknora-wiki-stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 10px; }
  .weknora-wiki-stat-card { padding: 12px 14px; border-radius: 10px; border: 1px solid var(--wk-border); background: color-mix(in srgb, var(--wk-surface) 50%, transparent); display: grid; gap: 4px; }
  .weknora-wiki-stat-val { font-size: 22px; font-weight: 700; color: var(--wk-text); font-variant-numeric: tabular-nums; line-height: 1.2; }
  .weknora-wiki-cat-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 10px; }
  .weknora-wiki-cat-card { min-inline-size: 0; overflow: hidden; padding: 12px 14px; border-radius: 10px; border: 1px solid var(--wk-border); background: color-mix(in srgb, var(--wk-surface) 40%, transparent); display: grid; gap: 8px; align-content: start; }
  .weknora-wiki-cat-head { display: flex; align-items: center; justify-content: space-between; gap: 6px; font-size: 13px; font-weight: 600; color: var(--wk-text); min-inline-size: 0; }
  .weknora-wiki-cat-links { display: flex; flex-wrap: wrap; gap: 5px; min-inline-size: 0; }
  .weknora-wiki-cat-chip { padding: 2px 8px; border-radius: 6px; border: 1px solid var(--wk-border); background: transparent; color: var(--wk-text-2); font: inherit; font-size: 12px; cursor: pointer; max-inline-size: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .weknora-wiki-cat-chip:hover { border-color: var(--wk-accent-border); color: var(--wk-accent-text); background: var(--wk-accent-bg); }
  .weknora-wiki-hovercard { position: fixed; z-index: 95; width: 280px; padding: 10px 12px; border-radius: 10px;
    border: 1px solid var(--wk-border); background: var(--wk-surface); pointer-events: none;
    box-shadow: 0 12px 28px rgba(0, 0, 0, 0.42); display: grid; gap: 5px; }
  @media (max-width: 1080px) { .weknora-wiki-aside { display: none; } }
  @media (max-width: 760px) { .weknora-wiki-reader { padding: 18px 20px 36px; } }

  /* Knowledge Graph (Obsidian style) */
  .weknora-graph-wrap { display: flex; flex-direction: column; flex: 1; min-block-size: 0; overflow: hidden; position: relative; background: var(--wk-bg); }
  .weknora-graph-layout { display: flex; flex: 1; min-block-size: 0; overflow: hidden; position: relative; }
  .weknora-graph-stage { position: relative; flex: 1; min-block-size: 0; overflow: hidden; user-select: none; cursor: grab; }
  .weknora-graph-stage:active { cursor: grabbing; }
  .weknora-graph-svg { width: 100%; height: 100%; display: block; }
  .weknora-graph-topbar { position: absolute; top: 12px; left: 14px; right: 14px; z-index: 20;
    display: flex; align-items: center; justify-content: space-between; gap: 8px; pointer-events: none; }
  .weknora-graph-bar-group { display: inline-flex; align-items: center; gap: 6px; padding: 4px; border-radius: 9px;
    border: 1px solid var(--wk-border); background: color-mix(in srgb, var(--wk-surface) 92%, transparent);
    backdrop-filter: blur(10px); pointer-events: auto; box-shadow: 0 4px 16px rgba(0, 0, 0, 0.24); }
  .weknora-graph-zoom { position: absolute; right: 68px; bottom: 56px; z-index: 20;
    display: flex; flex-direction: column; gap: 2px; padding: 3px; border-radius: 8px;
    border: 1px solid var(--wk-border); background: color-mix(in srgb, var(--wk-surface) 92%, transparent);
    backdrop-filter: blur(10px); box-shadow: 0 4px 16px rgba(0, 0, 0, 0.24); }
  .weknora-graph-bottom { position: absolute; left: 14px; right: 68px; bottom: 14px; z-index: 20;
    display: flex; align-items: center; justify-content: space-between; gap: 10px; pointer-events: none; }
  .weknora-graph-legend { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 4px; padding: 4px 8px;
    border-radius: 8px; border: 1px solid var(--wk-border);
    background: color-mix(in srgb, var(--wk-surface) 92%, transparent); backdrop-filter: blur(10px);
    font-size: 12px; pointer-events: auto; }
  .weknora-graph-legend-btn { display: inline-flex; align-items: center; gap: 5px; padding: 3px 7px; border: 0;
    border-radius: 5px; background: transparent; color: var(--wk-text-2); font: inherit; font-size: 12px; cursor: pointer;
    transition: background-color 150ms ease-out, opacity 150ms ease-out; }
  .weknora-graph-legend-btn:hover { background: var(--wk-hover); color: var(--wk-text); }
  .weknora-graph-legend-btn.is-off { opacity: 0.35; text-decoration: line-through; }
  .weknora-graph-stats { padding: 5px 10px; border-radius: 8px; border: 1px solid var(--wk-border);
    background: color-mix(in srgb, var(--wk-surface) 92%, transparent); backdrop-filter: blur(10px);
    font-size: 12px; color: var(--wk-text-3); font-variant-numeric: tabular-nums; pointer-events: auto; white-space: nowrap; }
  .weknora-graph-inspector { width: 304px; flex: none; box-sizing: border-box; border-inline-start: 1px solid var(--wk-border); padding: 16px 16px 68px;
    overflow-y: auto; display: flex; flex-direction: column; gap: 12px; background: var(--wk-sidebar); }
  .weknora-graph-label { paint-order: stroke; stroke: var(--wk-bg, #161618); stroke-width: 4px; stroke-linejoin: round; pointer-events: none; }

  /* Composer toggle & popover (preserved) */
  .weknora-toggle-group { position: relative; display: inline-flex; align-items: stretch; max-inline-size: 100%; }
  .weknora-toggle-group > .weknora-toggle { border-start-end-radius: 0; border-end-end-radius: 0; min-inline-size: 0; max-inline-size: min(320px, 52vw); }
  .weknora-toggle-label { flex: none; white-space: nowrap; }
  .weknora-toggle-kb { display: inline-flex; align-items: center; gap: 3px; min-inline-size: 0; max-inline-size: 148px;
    padding: 0 6px; block-size: 18px; border-radius: 999px; font-size: 11px; font-weight: 500; line-height: 1;
    border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-markdown-code-block);
    color: var(--dsw-alias-label-caption); }
  .weknora-toggle-kb.is-active { border-color: color-mix(in oklab, #16a34a 40%, var(--dsw-alias-border-l1));
    background: color-mix(in oklab, #16a34a 14%, transparent); color: var(--wk-accent-text); }
  .weknora-toggle-kb-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .weknora-toggle-kb-more { flex: none; opacity: 0.85; font-variant-numeric: tabular-nums; }
  .weknora-toggle-caret { min-inline-size: 26px; padding: 2px 6px; border-inline-start: 0; flex: none;
    border-start-start-radius: 0; border-end-start-radius: 0; display: inline-flex; align-items: center; justify-content: center;
    color: var(--dsw-alias-label-primary); transition: border-color 150ms, background-color 150ms, color 150ms; }
  .weknora-toggle-caret svg { flex: none; transition: transform 160ms ease; }
  .weknora-toggle-caret[aria-expanded="true"] svg { transform: rotate(180deg); }
  .weknora-toggle-caret.is-active { border-color: color-mix(in oklab, #22c55e 55%, var(--dsw-alias-border-l1));
    background: color-mix(in oklab, #22c55e 14%, transparent); color: var(--wk-accent-text); }
  .weknora-toggle-caret:hover:not(:disabled) { background: color-mix(in oklab, var(--dsw-alias-label-primary) 9%, transparent); }
  .weknora-toggle-caret.is-active:hover:not(:disabled) { background: color-mix(in oklab, #22c55e 22%, transparent); }
  .weknora-toggle-meta { flex: none; font-size: 11px; color: var(--wk-accent-text); font-weight: 500; white-space: nowrap; }
  .weknora-toggle-error { color: var(--dsw-alias-state-error-primary); }
  .weknora-popover { position: absolute; bottom: calc(100% + 8px); left: 0; z-index: 60;
    width: 340px; max-inline-size: calc(100vw - 24px); max-block-size: min(400px, calc(100dvh - 64px));
    padding: 10px 12px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 10px; box-sizing: border-box;
    background: var(--dsw-alias-bg-elevated, var(--dsw-alias-bg-layer, var(--dsw-alias-bg-base, var(--dsw-alias-markdown-code-block))));
    color: var(--dsw-alias-label-primary);
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.22), 0 2px 8px rgba(0, 0, 0, 0.1);
    display: flex; flex-direction: column; gap: 8px; overflow: hidden; }
  .weknora-popover.is-portal { position: fixed; z-index: 9999; margin: 0; }
  .weknora-popover-head { flex: none; display: flex; align-items: center; justify-content: space-between; gap: 8px; }
  .weknora-popover-kb-sec { flex: 1 1 auto; min-block-size: 0; display: flex; flex-direction: column; gap: 6px; }
  .weknora-popover-subhead { flex: none; display: flex; align-items: center; justify-content: space-between; gap: 8px; }
  .weknora-popover-submeta { display: inline-flex; align-items: center; gap: 6px; font-size: 11.5px; color: var(--dsw-alias-label-caption); }
  .weknora-popover-clear { border: 0; background: transparent; padding: 0 2px; color: var(--wk-accent-text); font: inherit; font-size: 11.5px; cursor: pointer; }
  .weknora-popover-clear:hover:not(:disabled) { text-decoration: underline; }
  .weknora-popover-clear:disabled { opacity: 0.5; cursor: default; }
  .weknora-popover-chips { flex: none; display: flex; flex-wrap: wrap; gap: 4px; max-block-size: 56px; overflow-y: auto; overscroll-behavior: contain; padding: 1px 0; }
  .weknora-popover-chip { display: inline-flex; align-items: center; gap: 4px; max-inline-size: 100%;
    padding: 2px 6px 2px 8px; border-radius: 999px; font-size: 11.5px; line-height: 1.3;
    border: 1px solid var(--wk-accent-border); background: var(--wk-accent-bg); color: var(--wk-accent-text); }
  .weknora-popover-chip-text { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-inline-size: 140px; }
  .weknora-popover-chip-x { border: 0; background: transparent; color: inherit; padding: 0 2px; margin: 0; font-size: 13px; line-height: 1; cursor: pointer; opacity: 0.75; flex: none; }
  .weknora-popover-chip-x:hover:not(:disabled) { opacity: 1; }
  .weknora-popover-search-wrap { flex: none; position: relative; display: flex; align-items: center; }
  .weknora-popover-search { inline-size: 100%; box-sizing: border-box; block-size: 28px; padding: 3px 26px 3px 9px;
    border: 1px solid var(--dsw-alias-border-l1); border-radius: 6px; font: inherit; font-size: 12.5px;
    background: var(--dsw-alias-markdown-code-block); color: var(--dsw-alias-label-primary); }
  .weknora-popover-search:focus-visible { outline: none; border-color: #22c55e; }
  .weknora-popover-search-clear { position: absolute; right: 4px; border: 0; background: transparent; color: var(--dsw-alias-label-caption); cursor: pointer; font-size: 14px; line-height: 1; padding: 2px 4px; border-radius: 4px; }
  .weknora-popover-list { flex: 1 1 auto; min-block-size: 64px; overflow-y: auto; overscroll-behavior: contain;
    display: flex; flex-direction: column; gap: 2px; padding: 5px 2px 5px 0; border-block: 1px solid var(--dsw-alias-border-l1); }
  .weknora-popover-item { flex: none; display: flex; align-items: center; gap: 8px; font-size: 13px; cursor: pointer;
    padding: 5px 8px; border-radius: 6px; color: var(--dsw-alias-label-primary); transition: background-color 150ms ease-out; }
  .weknora-popover-item:hover { background: var(--wk-hover); }
  .weknora-popover-item.is-selected { background: var(--wk-accent-bg); }
  .weknora-popover-item.is-default-row { border-bottom: 1px dashed var(--dsw-alias-border-l1); border-radius: 6px 6px 0 0; margin-bottom: 2px; padding-bottom: 6px; }
  .weknora-popover-item input[type="checkbox"] { accent-color: #22c55e; margin: 0; flex: none; cursor: pointer; }
  .weknora-popover-item-name { flex: 1 1 auto; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .weknora-popover-item-count { flex: none; font-size: 11px; color: var(--dsw-alias-label-caption);
    padding: 0 5px; border-radius: 999px; background: var(--dsw-alias-markdown-code-block); font-variant-numeric: tabular-nums; }
  .weknora-popover-foot { flex: none; display: grid; gap: 8px; }
  .weknora-popover-foot .weknora-field { gap: 4px; }
  .weknora-popover-foot .weknora-input { block-size: 30px; padding: 0 8px; font-size: 12.5px; }
  .weknora-popover-seg { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
  .weknora-popover-seg .weknora-button.is-active { border-color: var(--wk-accent-border); background: var(--wk-accent-bg); color: var(--wk-accent-text); font-weight: 500; }
  .weknora-inline-save { display: grid; gap: 8px; padding: 10px 12px; border: 1px solid var(--dsw-alias-border-l1);
    border-radius: 10px; background: var(--dsw-alias-markdown-code-block); }
  .weknora-ref-link { cursor: pointer; }
  .weknora-ref-link:hover { border-color: var(--wk-accent-border); color: var(--wk-accent-text); }

  @media (forced-colors: active) {
    .weknora-wb-docitem.is-active,
    .weknora-wb-navtab.is-active,
    .weknora-wb-status-pill.is-active,
    .weknora-sheet-tab.is-active,
    .weknora-wiki-item.is-active,
    .weknora-dropdown-item.is-active {
      outline: 2px solid Highlight;
      outline-offset: -2px;
    }
    .weknora-wb-docitem.is-active::before { background: Highlight; }
  }
`;
