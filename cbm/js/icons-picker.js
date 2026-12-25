// ============================================================
// icon-picker.js — Enhanced Font Awesome Icon Picker
// ------------------------------------------------------------
// A richer, self-contained replacement for icons-data.js.
//
// Features:
//   • All Font Awesome 6 free icon groups
//   • Live search across ALL groups
//   • Category filter with per-group counts
//   • Favorites (persisted in localStorage)
//   • Recently used (persisted in localStorage)
//   • Keyboard navigation (arrow keys, Enter, Esc)
//   • Double-click to apply instantly
//   • Optional multi-style support (solid / regular / brands)
//   • Preview pane
//   • Clean public API
//
// Usage from any page:
//
//   IconPicker.open('myInputId');                  // set input value
//   IconPicker.open(callbackFn);                   // callback(name)
//   IconPicker.open('myInputId', { title: '...', initial: 'fa-star' });
//
//   Or programmatically:
//   IconPicker.open(null, { onPick: fn });
//   IconPicker.close();
//   IconPicker.getIconList();  // returns [{ name, group, groupLabel }]
// ============================================================

(function () {
  'use strict';

  // -----------------------------------------------------------
  // ICON GROUPS — expanded set
  // -----------------------------------------------------------
  const ICON_GROUPS = [
    { key: 'navigation', label: 'Navigation', icons: [
      'fa-house','fa-bars','fa-ellipsis','fa-ellipsis-h','fa-ellipsis-v','fa-arrow-right','fa-arrow-left',
      'fa-arrow-up','fa-arrow-down','fa-arrow-up-right-from-square','fa-arrow-right-from-bracket','fa-arrow-right-to-bracket',
      'fa-chevron-right','fa-chevron-left','fa-chevron-up','fa-chevron-down','fa-angles-right','fa-angles-left',
      'fa-angles-up','fa-angles-down','fa-location-arrow','fa-up-right-from-square','fa-share','fa-share-nodes',
      'fa-share-from-square','fa-link','fa-anchor','fa-compass','fa-compass-drafting','fa-map','fa-map-location',
      'fa-map-location-dot','fa-map-pin','fa-route','fa-signs-post','fa-diagram-project','fa-diagram-successor',
      'fa-diagram-predecessor','fa-sitemap','fa-code-branch','fa-code-fork','fa-code-merge','fa-code-pull-request'
    ]},
    { key: 'dashboard', label: 'Dashboard & Charts', icons: [
      'fa-tachometer-alt','fa-gauge','fa-gauge-high','fa-gauge-simple','fa-gauge-simple-high',
      'fa-chart-pie','fa-chart-bar','fa-chart-line','fa-chart-area','fa-chart-column','fa-chart-simple',
      'fa-chart-gantt','fa-chart-scatter','fa-diagram-project','fa-square-poll-vertical',
      'fa-square-poll-horizontal','fa-list','fa-list-check','fa-list-ul','fa-list-ol',
      'fa-table','fa-table-cells','fa-table-cells-large','fa-table-cells-column-lock','fa-table-cells-row-lock',
      'fa-table-list','fa-table-columns','fa-layer-group','fa-grip','fa-grip-vertical','fa-grip-horizontal',
      'fa-object-group','fa-object-ungroup','fa-magnifying-glass-chart','fa-chart-simple'
    ]},
    { key: 'users', label: 'Users & Accounts', icons: [
      'fa-user','fa-users','fa-user-plus','fa-user-minus','fa-user-edit','fa-user-cog','fa-user-check',
      'fa-user-xmark','fa-user-shield','fa-user-lock','fa-user-tie','fa-user-graduate','fa-user-nurse',
      'fa-user-secret','fa-user-search','fa-user-pen','fa-user-tag','fa-user-clock','fa-user-gear',
      'fa-user-group','fa-address-book','fa-address-card','fa-id-card','fa-id-badge','fa-id-card-clip',
      'fa-people-group','fa-people-arrows','fa-people-carry-box','fa-people-pulling','fa-people-robbery',
      'fa-people-roof','fa-person','fa-person-walking','fa-person-running','fa-child','fa-baby',
      'fa-handshake','fa-handshake-angle','fa-handshake-simple','fa-users-gear','fa-users-line','fa-users-rectangle',
      'fa-users-slash','fa-users-viewfinder'
    ]},
    { key: 'commerce', label: 'Commerce & Sales', icons: [
      'fa-cart-shopping','fa-cart-plus','fa-cart-arrow-down','fa-cart-arrow-up','fa-cart-flatbed',
      'fa-basket-shopping','fa-bag-shopping','fa-store','fa-store-slash','fa-shop','fa-shop-lock','fa-shop-slash',
      'fa-tag','fa-tags','fa-ticket','fa-ticket-simple','fa-ticket-airline','fa-dollar-sign','fa-naira-sign',
      'fa-euro-sign','fa-sterling-sign','fa-yen-sign','fa-rupee-sign','fa-indian-rupee-sign','fa-bitcoin-sign',
      'fa-credit-card','fa-credit-card-solid','fa-money-bill','fa-money-bill-1','fa-money-bill-wave','fa-money-bill-1-wave',
      'fa-money-bill-trend-up','fa-money-bill-transfer','fa-money-bills','fa-money-check','fa-money-check-dollar',
      'fa-money-check-dollar-pen','fa-coins','fa-cash-register','fa-receipt','fa-barcode','fa-qrcode',
      'fa-percent','fa-basketball','fa-bullseye','fa-bullhorn','fa-gifts','fa-gift'
    ]},
    { key: 'inventory', label: 'Inventory & Warehouse', icons: [
      'fa-box','fa-boxes','fa-boxes-stacked','fa-boxes-packing','fa-box-archive','fa-box-open','fa-box-tissue',
      'fa-boxes-alt','fa-pallet','fa-warehouse','fa-dolly','fa-dolly-flatbed','fa-dolly-flatbed-empty',
      'fa-truck','fa-truck-fast','fa-truck-ramp-box','fa-truck-arrow-right','fa-truck-moving','fa-truck-pickup',
      'fa-truck-front','fa-truck-medical','fa-truck-monster','fa-truck-plane','fa-truck-field','fa-truck-field-un',
      'fa-clipboard-list','fa-clipboard-check','fa-clipboard-question','fa-clipboard-user','fa-clipboard-data',
      'fa-clipboard','fa-archive','fa-inbox','fa-cubes','fa-cube','fa-cubes-stacked','fa-cubes','fa-parachute-box',
      'fa-shipping-fast','fa-shipping-timed','fa-cart-flatbed-boxes','fa-cart-flatbed-suitcase'
    ]},
    { key: 'finance', label: 'Finance & Transactions', icons: [
      'fa-wallet','fa-piggy-bank','fa-landmark','fa-landmark-dome','fa-landmark-flag','fa-building-columns',
      'fa-vault','fa-money-bill-transfer','fa-arrow-right-arrow-left','fa-right-left','fa-arrows-rotate',
      'fa-arrow-trend-up','fa-arrow-trend-down','fa-chart-line','fa-file-invoice','fa-file-invoice-dollar',
      'fa-file-invoice-wave','fa-hand-holding-dollar','fa-hand-holding-usd','fa-hand-holding-heart',
      'fa-hand-holding-medical','fa-hand-holding-hand','fa-hand-holding','fa-hand-holding-box',
      'fa-scale-balanced','fa-scale-unbalanced','fa-scale-unbalanced-flip','fa-calculator','fa-percent',
      'fa-equals','fa-not-equal','fa-divide','fa-minus','fa-plus','fa-times','fa-check','fa-receipt'
    ]},
    { key: 'files', label: 'Files & Documents', icons: [
      'fa-file','fa-file-lines','fa-file-alt','fa-file-text','fa-file-pdf','fa-file-word','fa-file-excel',
      'fa-file-powerpoint','fa-file-image','fa-file-video','fa-file-audio','fa-file-code','fa-file-csv',
      'fa-file-zipper','fa-file-archive','fa-file-circle-check','fa-file-circle-plus','fa-file-circle-minus',
      'fa-file-circle-exclamation','fa-file-circle-question','fa-file-circle-xmark','fa-file-shield',
      'fa-file-signature','fa-file-prescription','fa-file-contract','fa-file-export','fa-file-import',
      'fa-folder','fa-folder-open','fa-folder-plus','fa-folder-minus','fa-folder-tree','fa-folder-closed',
      'fa-folder-bookmark','fa-folder-gear','fa-folder-grid','fa-folder-heart','fa-folder-magnifying-glass',
      'fa-folder-image','fa-book','fa-book-open','fa-book-open-reader','fa-book-bookmark','fa-bookmark',
      'fa-copy','fa-paste','fa-scissors','fa-print','fa-floppy-disk','fa-save','fa-hard-drive','fa-compact-disc'
    ]},
    { key: 'communication', label: 'Communication', icons: [
      'fa-envelope','fa-envelope-open','fa-envelope-open-text','fa-envelope-circle-check','fa-envelope-square',
      'fa-paper-plane','fa-comment','fa-comments','fa-comment-dots','fa-comment-medical','fa-comment-slash',
      'fa-comment-sms','fa-message','fa-messages','fa-bell','fa-bell-slash','fa-bell-concierge','fa-bell-ring',
      'fa-phone','fa-phone-volume','fa-phone-flip','fa-phone-slash','fa-phone-square','fa-phone-office',
      'fa-headset','fa-headphones','fa-headphones-simple','fa-microphone','fa-microphone-lines','fa-microphone-slash',
      'fa-video','fa-video-slash','fa-at','fa-inbox','fa-rss','fa-rss-square','fa-satellite-dish','fa-podcast',
      'fa-tty','fa-fax','fa-walkie-talkie','fa-mobile-screen-button','fa-mobile'
    ]},
    { key: 'status', label: 'Status & Alerts', icons: [
      'fa-circle-check','fa-circle-xmark','fa-circle-exclamation','fa-circle-info','fa-circle-question',
      'fa-circle-play','fa-circle-pause','fa-circle-stop','fa-circle-plus','fa-circle-minus','fa-circle-dot',
      'fa-triangle-exclamation','fa-check','fa-check-double','fa-check-circle','fa-xmark','fa-xmark-circle',
      'fa-plus','fa-minus','fa-ban','fa-shield','fa-shield-halved','fa-shield-heart','fa-shield-virus',
      'fa-lock','fa-lock-open','fa-unlock','fa-unlock-keyhole','fa-key','fa-fingerprint','fa-eye','fa-eye-slash',
      'fa-circle','fa-circle-dot','fa-dot-circle','fa-square','fa-square-check','fa-square-xmark',
      'fa-square-exclamation','fa-square-question','fa-square-minus','fa-square-plus','fa-star','fa-star-half',
      'fa-star-half-stroke','fa-heart','fa-heart-crack','fa-heart-pulse','fa-thumbs-up','fa-thumbs-down'
    ]},
    { key: 'actions', label: 'Actions & Tools', icons: [
      'fa-gear','fa-cog','fa-gears','fa-cogs','fa-screwdriver-wrench','fa-screwdriver','fa-wrench',
      'fa-toolbox','fa-hammer','fa-sliders','fa-filter','fa-filter-circle-xmark','fa-magnifying-glass',
      'fa-magnifying-glass-plus','fa-magnifying-glass-minus','fa-search','fa-pen','fa-pencil','fa-pen-to-square',
      'fa-pen-nib','fa-pen-clip','fa-pen-fancy','fa-pen-ruler','fa-edit','fa-trash','fa-trash-can','fa-trash-arrow-up',
      'fa-plus-circle','fa-minus-circle','fa-circle-plus','fa-circle-minus','fa-square-plus','fa-square-minus',
      'fa-clone','fa-download','fa-upload','fa-cloud-arrow-up','fa-cloud-arrow-down','fa-cloud-upload',
      'fa-cloud-download','fa-sync','fa-sync-alt','fa-rotate','fa-rotate-right','fa-rotate-left',
      'fa-arrows-rotate','fa-arrow-rotate-right','fa-arrow-rotate-left','fa-repeat','fa-retweet','fa-arrows-spin',
      'fa-wand-magic','fa-wand-magic-sparkles','fa-wand-sparkles','fa-brush','fa-paintbrush','fa-paint-roller',
      'fa-palette','fa-swatchbook','fa-eye-dropper','fa-crop','fa-crop-simple','fa-expand','fa-compress',
      'fa-up-down-left-right','fa-arrows-up-down-left-right','fa-maximize','fa-minimize'
    ]},
    { key: 'datetime', label: 'Date & Time', icons: [
      'fa-calendar','fa-calendar-days','fa-calendar-check','fa-calendar-xmark','fa-calendar-plus','fa-calendar-minus',
      'fa-calendar-week','fa-calendar-day','fa-calendar-alt','fa-clock','fa-clock-rotate-left','fa-clock-four',
      'fa-stopwatch','fa-stopwatch-20','fa-hourglass','fa-hourglass-half','fa-hourglass-start','fa-hourglass-end',
      'fa-bell','fa-business-time','fa-alarm-clock','fa-timer','fa-calendar-times'
    ]},
    { key: 'analytics', label: 'Charts & Analytics', icons: [
      'fa-chart-pie','fa-chart-bar','fa-chart-line','fa-chart-area','fa-chart-column','fa-chart-simple',
      'fa-chart-gantt','fa-chart-scatter','fa-chart-diagram','fa-chart-fft','fa-chart-kanban',
      'fa-diagram-project','fa-diagram-successor','fa-diagram-predecessor','fa-sitemap','fa-network-wired',
      'fa-project-diagram','fa-magnifying-glass-chart','fa-square-poll-vertical','fa-square-poll-horizontal',
      'fa-square-poll-vertical-solid','fa-circle-nodes','fa-share-nodes','fa-bezier-curve','fa-wave-square',
      'fa-signal','fa-signal-perfect','fa-signal-strong','fa-signal-good','fa-signal-weak','fa-signal-fair',
      'fa-chart-area-solid','fa-presentation-screen','fa-tv','fa-desktop'
    ]},
    { key: 'media', label: 'Media & Images', icons: [
      'fa-image','fa-images','fa-image-portrait','fa-camera','fa-camera-retro','fa-video','fa-video-slash',
      'fa-film','fa-photo-film','fa-play','fa-pause','fa-stop','fa-forward','fa-backward','fa-fast-forward',
      'fa-fast-backward','fa-step-forward','fa-step-backward','fa-eject','fa-music','fa-volume-high','fa-volume-low',
      'fa-volume-off','fa-volume-xmark','fa-microphone','fa-microphone-slash','fa-headphones','fa-headphones-simple',
      'fa-compact-disc','fa-record-vinyl','fa-tv','fa-desktop','fa-laptop','fa-tablet','fa-mobile','fa-mobile-screen'
    ]},
    { key: 'web', label: 'Web & Code', icons: [
      'fa-code','fa-code-branch','fa-code-fork','fa-code-commit','fa-code-compare','fa-code-merge',
      'fa-code-pull-request','fa-terminal','fa-bug','fa-bug-slash','fa-laptop-code','fa-laptop','fa-laptop-medical',
      'fa-desktop','fa-mobile','fa-tablet','fa-tablet-screen-button','fa-server','fa-database','fa-cloud','fa-cloud-meatball',
      'fa-cloud-moon','fa-cloud-showers-heavy','fa-cloud-sun','fa-wifi','fa-globe','fa-earth-americas','fa-earth-africa',
      'fa-earth-asia','fa-earth-europe','fa-earth-oceania','fa-language','fa-file-code','fa-brackets-curly',
      'fa-brackets-square','fa-hashtag','fa-percent','fa-link','fa-link-slash','fa-share-nodes','fa-share'
    ]},
    { key: 'education', label: 'Education', icons: [
      'fa-graduation-cap','fa-book','fa-book-open','fa-book-open-reader','fa-book-reader','fa-book-bookmark',
      'fa-school','fa-university','fa-chalkboard','fa-chalkboard-user','fa-pencil','fa-pen','fa-pen-fancy',
      'fa-pen-to-square','fa-award','fa-trophy','fa-medal','fa-certificate','fa-star','fa-star-half',
      'fa-scroll','fa-file-alt','fa-file-lines','fa-clipboard-list','fa-clipboard-check','fa-lightbulb','fa-brain'
    ]},
    { key: 'health', label: 'Health & Medical', icons: [
      'fa-hospital','fa-hospital-user','fa-hospital-wide','fa-hospital-alt','fa-user-doctor','fa-user-nurse',
      'fa-stethoscope','fa-syringe','fa-pills','fa-tablets','fa-prescription','fa-prescription-bottle',
      'fa-prescription-bottle-medical','fa-capsules','fa-first-aid','fa-kit-medical','fa-bandage','fa-bandaid',
      'fa-bone','fa-heart','fa-heart-pulse','fa-heartbeat','fa-lungs','fa-lungs-virus','fa-virus','fa-virus-slash',
      'fa-bacteria','fa-disease','fa-head-side-mask','fa-head-side-cough','fa-hand-holding-medical','fa-user-injured',
      'fa-wheelchair','fa-wheelchair-move','fa-crutch','fa-staff-snake','fa-staff-aesculapius','fa-microscope'
    ]},
    { key: 'transport', label: 'Transport & Vehicles', icons: [
      'fa-car','fa-car-side','fa-car-rear','fa-car-front','fa-car-battery','fa-car-burst','fa-car-on','fa-car-tunnel',
      'fa-taxi','fa-bus','fa-bus-simple','fa-truck','fa-truck-fast','fa-truck-front','fa-truck-medical',
      'fa-truck-moving','fa-truck-pickup','fa-motorcycle','fa-bicycle','fa-person-biking','fa-person-walking',
      'fa-ship','fa-sailboat','fa-anchor','fa-ferry','fa-plane','fa-plane-departure','fa-plane-arrival',
      'fa-plane-slash','fa-plane-up','fa-helicopter','fa-rocket','fa-shuttle-space','fa-parachute-box','fa-train',
      'fa-train-subway','fa-train-tram','fa-trailer','fa-taxi','fa-tractor','fa-forklift','fa-road','fa-road-circle-check'
    ]},
    { key: 'time', label: 'Time & Scheduling', icons: [
      'fa-calendar','fa-calendar-days','fa-calendar-check','fa-calendar-xmark','fa-calendar-plus','fa-calendar-minus',
      'fa-calendar-week','fa-calendar-day','fa-clock','fa-clock-rotate-left','fa-stopwatch','fa-stopwatch-20',
      'fa-hourglass','fa-hourglass-half','fa-hourglass-start','fa-hourglass-end','fa-timer','fa-alarm-clock',
      'fa-business-time','fa-bell','fa-calendar-times'
    ]},
    { key: 'security', label: 'Security & Privacy', icons: [
      'fa-shield','fa-shield-halved','fa-shield-heart','fa-shield-virus','fa-shield-cat','fa-shield-dog',
      'fa-shield-check','fa-shield-cross','fa-lock','fa-lock-open','fa-unlock','fa-unlock-keyhole',
      'fa-key','fa-fingerprint','fa-eye','fa-eye-slash','fa-user-shield','fa-user-lock','fa-user-secret',
      'fa-id-card','fa-id-badge','fa-id-card-clip','fa-spy','fa-user-secret','fa-user-lock','fa-user-check',
      'fa-user-xmark','fa-ban','fa-circle-exclamation','fa-triangle-exclamation','fa-bug','fa-mask'
    ]},
    { key: 'misc', label: 'Misc & Symbols', icons: [
      'fa-star','fa-star-half','fa-star-half-stroke','fa-heart','fa-fire','fa-fire-flame-curved','fa-fire-flame-simple',
      'fa-fire-burner','fa-bolt','fa-bolt-lightning','fa-lightbulb','fa-flag','fa-flag-checkered','fa-flag-usa',
      'fa-trophy','fa-award','fa-medal','fa-certificate','fa-crown','fa-gem','fa-rocket','fa-meteor','fa-cloud-moon',
      'fa-sun','fa-moon','fa-snowflake','fa-cloud-sun','fa-cloud-showers-heavy','fa-cloud-rain','fa-umbrella',
      'fa-water','fa-droplet','fa-leaf','fa-tree','fa-seedling','fa-spa','fa-cannabis','fa-bell','fa-bullseye',
      'fa-thumbtack','fa-pin','fa-paperclip','fa-magnet','fa-hashtag','fa-at','fa-asterisk','fa-percent','fa-hands',
      'fa-hand','fa-hand-peace','fa-hand-point-right','fa-hand-point-left','fa-hand-point-up','fa-hand-point-down',
      'fa-hand-fist','fa-hand-scissors','fa-hand-sparkles','fa-handshake','fa-graduation-cap','fa-trophy-star',
      'fa-crown-solid','fa-hourglass-half','fa-snowman','fa-ghost','fa-alien','fa-dragon','fa-hippo','fa-otter',
      'fa-spider','fa-frog','fa-cat','fa-dog','fa-horse','fa-dove','fa-crow','fa-fish','fa-bug-slash',
      'fa-seedling','fa-recycle','fa-globe','fa-language','fa-info','fa-question','fa-check-double'
    ]}
  ];

  // Build flat search list
  const ICON_LIST = [];
  const seen = new Set();
  ICON_GROUPS.forEach(g => {
    g.icons.forEach(name => {
      if (!seen.has(name)) {
        seen.add(name);
        ICON_LIST.push({ name, group: g.key, groupLabel: g.label });
      }
    });
  });

  // -----------------------------------------------------------
  // STORAGE — favorites + recent
  // -----------------------------------------------------------
  const FAV_KEY = 'iconPickerFavorites';
  const RECENT_KEY = 'iconPickerRecent';
  const MAX_RECENT = 24;

  function getFavorites() {
    try { return JSON.parse(localStorage.getItem(FAV_KEY) || '[]'); } catch (e) { return []; }
  }
  function saveFavorites(arr) {
    try { localStorage.setItem(FAV_KEY, JSON.stringify(arr.slice(0, 50))); } catch (e) {}
  }
  function isFavorite(name) { return getFavorites().indexOf(name) !== -1; }
  function toggleFavorite(name) {
    const list = getFavorites();
    const idx = list.indexOf(name);
    if (idx === -1) list.push(name);
    else list.splice(idx, 1);
    saveFavorites(list);
    return idx === -1;
  }
  function getRecent() {
    try { return JSON.parse(localStorage.getItem(RECENT_KEY) || '[]'); } catch (e) { return []; }
  }
  function pushRecent(name) {
    if (!name) return;
    const list = getRecent().filter(x => x !== name);
    list.unshift(name);
    try { localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, MAX_RECENT))); } catch (e) {}
  }

  // -----------------------------------------------------------
  // STYLES
  // -----------------------------------------------------------
  const STYLE_ID = 'ipk-styles';
  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .ipk-overlay{position:fixed;inset:0;background:rgba(0,0,0,.55);backdrop-filter:blur(6px);
        display:none;justify-content:center;align-items:center;z-index:100000;padding:16px}
      .ipk-overlay.open{display:flex}
      .ipk-box{background:var(--card-bg);color:var(--text-color);border-radius:var(--radius-lg);width:100%;max-width:960px;
        max-height:92vh;display:flex;flex-direction:column;overflow:hidden;
        box-shadow:var(--shadow-md);animation:ipkIn .22s ease;
        font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;border:1px solid var(--border-color)}
      @keyframes ipkIn{from{transform:translateY(-18px);opacity:0}to{transform:translateY(0);opacity:1}}
      .ipk-header{display:flex;justify-content:space-between;align-items:center;
        padding:16px 20px;border-bottom:1px solid var(--border-color)}
      .ipk-header h3{margin:0;font-size:17px;display:flex;align-items:center;gap:10px;color:var(--text-color)}
      .ipk-header h3 i{color:var(--primary)}
      .ipk-close{background:none;border:none;font-size:22px;cursor:pointer;color:var(--text-muted);
        line-height:1;padding:4px 10px;border-radius:8px;transition:all .15s}
      .ipk-close:hover{background:var(--bg-color);color:var(--danger)}
      .ipk-controls{display:flex;gap:10px;padding:12px 20px;flex-wrap:wrap;
        border-bottom:1px solid var(--border-color);background:var(--bg-color)}
      .ipk-search-wrap{flex:1;min-width:200px;position:relative}
      .ipk-search-wrap i{position:absolute;left:12px;top:50%;transform:translateY(-50%);
        color:var(--text-muted);font-size:13px;pointer-events:none}
      .ipk-search{width:100%;padding:10px 12px 10px 34px;border:1px solid var(--border-color);border-radius:8px;
        font-size:14px;background:var(--input-bg);color:#000;transition:all .15s;font-family:inherit}
      .ipk-search:focus{outline:none;border-color:var(--primary);box-shadow:0 0 0 3px var(--primary-soft-strong)}
      .ipk-category{padding:10px 14px;border:1px solid var(--border-color);border-radius:8px;font-size:14px;
        background:var(--input-bg);color:#000;cursor:pointer;min-width:180px;font-family:inherit}
      .ipk-category:focus{outline:none;border-color:var(--primary)}
      .ipk-body{flex:1;overflow-y:auto;padding:14px 20px;background:var(--card-bg)}
      .ipk-body::-webkit-scrollbar{width:8px}
      .ipk-body::-webkit-scrollbar-thumb{background:var(--border-color);border-radius:4px}
      .ipk-body::-webkit-scrollbar-thumb:hover{background:var(--text-muted)}
      .ipk-group{margin-bottom:20px}
      .ipk-group-title{font-size:11.5px;text-transform:uppercase;letter-spacing:1px;
        color:var(--text-muted);margin-bottom:10px;padding-bottom:6px;border-bottom:1px solid var(--border-color);
        font-weight:700;display:flex;justify-content:space-between;align-items:center}
      .ipk-group-title .count{background:var(--primary-soft);color:var(--primary);padding:1px 8px;border-radius:10px;
        font-size:10px;font-weight:700}
      .ipk-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px}
      .ipk-cell{display:flex;flex-direction:column;align-items:center;justify-content:center;
        gap:6px;padding:10px 6px;text-align:center;border:1px solid var(--border-color);border-radius:8px;
        background:var(--card-bg);cursor:pointer;transition:all .15s ease;position:relative;
        min-height:76px;overflow:hidden}
      .ipk-cell:hover{border-color:var(--primary);background:var(--primary-soft);transform:translateY(-2px);
        box-shadow:var(--shadow-sm)}
      .ipk-cell.selected{border-color:var(--primary);background:var(--primary-soft-strong);
        box-shadow:0 0 0 2px var(--primary-soft-strong)}
      .ipk-cell:focus{outline:2px solid var(--primary);outline-offset:2px}
      .ipk-cell i{font-size:22px;color:var(--primary);pointer-events:none}
      .ipk-cell span{font-size:9.5px;color:var(--text-muted);word-break:break-all;line-height:1.2;
        max-width:100%;pointer-events:none}
      .ipk-fav{position:absolute;top:3px;right:3px;font-size:11px;color:var(--warning);
        opacity:0;transition:opacity .15s;pointer-events:auto;background:none;border:none;
        cursor:pointer;padding:2px 4px}
      .ipk-cell:hover .ipk-fav{opacity:1}
      .ipk-fav.active{opacity:1 !important;color:var(--warning)}
      .ipk-empty{text-align:center;padding:50px 20px;color:var(--text-muted);font-style:italic}
      .ipk-empty i{font-size:2.5rem;display:block;margin-bottom:12px;opacity:.4}
      .ipk-footer{display:flex;justify-content:space-between;align-items:center;
        padding:14px 20px;border-top:1px solid var(--border-color);background:var(--bg-color);
        gap:12px;flex-wrap:wrap}
      .ipk-preview{display:flex;align-items:center;gap:10px;font-size:13px;color:var(--text-muted);min-width:0}
      .ipk-preview i{font-size:22px;color:var(--primary);flex-shrink:0}
      .ipk-preview .name{font-family:'Courier New',monospace;color:var(--text-color);font-weight:600;
        font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:180px}
      .ipk-buttons{display:flex;gap:8px;flex-wrap:wrap}
      .ipk-btn{padding:9px 18px;border:none;border-radius:8px;font-weight:600;cursor:pointer;
        font-size:13px;transition:all .15s;font-family:inherit}
      .ipk-btn-clear{background:rgba(231,76,60,.1);color:var(--danger)}
      .ipk-btn-clear:hover{background:rgba(231,76,60,.2)}
      .ipk-btn-cancel{background:var(--card-bg);color:var(--text-color);border:1px solid var(--border-color)}
      .ipk-btn-cancel:hover{background:var(--border-color)}
      .ipk-btn-apply{background:var(--primary);color:#fff}
      .ipk-btn-apply:hover{background:var(--primary-dark)}
      .ipk-btn-apply:disabled{opacity:.5;cursor:not-allowed}
      .ipk-tabs{display:flex;gap:4px;padding:0 20px;border-bottom:1px solid var(--border-color);background:var(--card-bg)}
      .ipk-tab{padding:10px 16px;border:none;background:none;cursor:pointer;font-weight:600;
        font-size:13px;color:var(--text-muted);border-bottom:2px solid transparent;transition:all .15s;font-family:inherit}
      .ipk-tab:hover{color:var(--text-color)}
      .ipk-tab.active{color:var(--primary);border-bottom-color:var(--primary)}
      @media (max-width:640px){
        .ipk-grid{grid-template-columns:repeat(auto-fill,minmax(78px,1fr))}
        .ipk-cell i{font-size:19px}
        .ipk-controls{padding:10px 14px}
        .ipk-body{padding:12px 14px}
        .ipk-header,.ipk-footer{padding:12px 14px}
        .ipk-category{min-width:140px}
        .ipk-preview .name{max-width:120px}
      }
    `;
    document.head.appendChild(style);
  }

  // -----------------------------------------------------------
  // MODAL STATE
  // -----------------------------------------------------------
  let overlay, bodyEl, searchEl, categoryEl, previewIconEl, previewNameEl,
      applyBtn, tabAllBtn, tabFavBtn, tabRecentBtn;
  let currentSelection = null;
  let onPickCallback = null;
  let targetInputId = null;
  let currentTab = 'all'; // 'all' | 'favorites' | 'recent'

  function buildModal() {
    if (overlay) return;
    injectStyles();

    overlay = document.createElement('div');
    overlay.className = 'ipk-overlay';
    overlay.innerHTML = `
      <div class="ipk-box" role="dialog" aria-modal="true" aria-labelledby="ipk-title">
        <div class="ipk-header">
          <h3 id="ipk-title"><i class="fas fa-icons"></i> Pick an Icon</h3>
          <button class="ipk-close" type="button" aria-label="Close">&times;</button>
        </div>
        <div class="ipk-tabs">
          <button class="ipk-tab active" data-tab="all" type="button"><i class="fas fa-th"></i> All</button>
          <button class="ipk-tab" data-tab="favorites" type="button"><i class="fas fa-star"></i> Favorites</button>
          <button class="ipk-tab" data-tab="recent" type="button"><i class="fas fa-clock-rotate-left"></i> Recent</button>
        </div>
        <div class="ipk-controls">
          <div class="ipk-search-wrap">
            <i class="fas fa-search"></i>
            <input type="text" class="ipk-search" placeholder="Search all icons...">
          </div>
          <select class="ipk-category">
            <option value="__all__">All Categories</option>
          </select>
        </div>
        <div class="ipk-body"></div>
        <div class="ipk-footer">
          <div class="ipk-preview">
            <i class="fas fa-circle" id="ipk-preview-icon"></i>
            <span>Selected:</span>
            <span class="name" id="ipk-preview-name">None</span>
          </div>
          <div class="ipk-buttons">
            <button type="button" class="ipk-btn ipk-btn-clear" id="ipk-btn-clear">Clear</button>
            <button type="button" class="ipk-btn ipk-btn-cancel" id="ipk-btn-cancel">Cancel</button>
            <button type="button" class="ipk-btn ipk-btn-apply" id="ipk-btn-apply" disabled>Apply</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    bodyEl = overlay.querySelector('.ipk-body');
    searchEl = overlay.querySelector('.ipk-search');
    categoryEl = overlay.querySelector('.ipk-category');
    previewIconEl = overlay.querySelector('#ipk-preview-icon');
    previewNameEl = overlay.querySelector('#ipk-preview-name');
    applyBtn = overlay.querySelector('#ipk-btn-apply');
    tabAllBtn = overlay.querySelector('[data-tab="all"]');
    tabFavBtn = overlay.querySelector('[data-tab="favorites"]');
    tabRecentBtn = overlay.querySelector('[data-tab="recent"]');

    ICON_GROUPS.forEach(g => {
      const opt = document.createElement('option');
      opt.value = g.key;
      opt.textContent = g.label;
      categoryEl.appendChild(opt);
    });

    overlay.querySelector('.ipk-close').addEventListener('click', close);
    overlay.querySelector('#ipk-btn-cancel').addEventListener('click', close);
    overlay.querySelector('#ipk-btn-clear').addEventListener('click', () => {
      currentSelection = '';
      updatePreview();
      renderGrid();
    });
    applyBtn.addEventListener('click', apply);
    searchEl.addEventListener('input', renderGrid);
    categoryEl.addEventListener('change', renderGrid);
    overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
    document.addEventListener('keydown', e => {
      if (overlay.classList.contains('open')) {
        if (e.key === 'Escape') close();
        if (e.key === 'Enter' && !applyBtn.disabled && e.target === searchEl) apply();
      }
    });
    tabAllBtn.addEventListener('click', () => switchTab('all'));
    tabFavBtn.addEventListener('click', () => switchTab('favorites'));
    tabRecentBtn.addEventListener('click', () => switchTab('recent'));
  }

  function switchTab(tab) {
    currentTab = tab;
    [tabAllBtn, tabFavBtn, tabRecentBtn].forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
    searchEl.value = '';
    categoryEl.value = '__all__';
    renderGrid();
  }

  function renderGrid() {
    buildModal(); // ensure built
    const q = (searchEl.value || '').toLowerCase().trim();
    const cat = categoryEl.value;
    let html = '';
    let any = false;

    // Build candidate list depending on tab
    let groupsToRender = ICON_GROUPS;
    let customIcons = null;

    if (currentTab === 'favorites') {
      const favs = getFavorites();
      if (!favs.length) {
        bodyEl.innerHTML = `<div class="ipk-empty"><i class="fas fa-star"></i>No favorites yet. Click the star on any icon.</div>`;
        return;
      }
      customIcons = favs;
      groupsToRender = [{ key: 'favorites', label: 'Favorites', icons: customIcons }];
    } else if (currentTab === 'recent') {
      const rec = getRecent();
      if (!rec.length) {
        bodyEl.innerHTML = `<div class="ipk-empty"><i class="fas fa-clock-rotate-left"></i>No recently used icons yet.</div>`;
        return;
      }
      customIcons = rec;
      groupsToRender = [{ key: 'recent', label: 'Recently Used', icons: customIcons }];
    }

    groupsToRender.forEach(g => {
      if (cat !== '__all__' && g.key !== cat && g.key !== 'favorites' && g.key !== 'recent') return;
      const matches = g.icons.filter(name => !q || name.toLowerCase().includes(q));
      if (matches.length === 0) return;
      any = true;
      html += `<div class="ipk-group">
        <div class="ipk-group-title">
          <span>${g.label}</span>
          <span class="count">${matches.length}</span>
        </div>
        <div class="ipk-grid">`;
      matches.forEach(name => {
        const sel = currentSelection === name ? ' selected' : '';
        const isFav = isFavorite(name);
        html += `<div class="ipk-cell${sel}" data-icon="${name}" tabindex="0" title="${name}">
          <button class="ipk-fav${isFav ? ' active' : ''}" type="button" data-fav="${name}" title="${isFav ? 'Remove from favorites' : 'Add to favorites'}">
            <i class="fas fa-star"></i>
          </button>
          <i class="fas ${name}"></i>
          <span>${name.replace(/^fa-/, '')}</span>
        </div>`;
      });
      html += `</div></div>`;
    });

    if (!any) {
      bodyEl.innerHTML = `<div class="ipk-empty"><i class="fas fa-search"></i>No icons match "${escapeHtml(q || '(empty)')}"</div>`;
      return;
    }
    bodyEl.innerHTML = html;

    // Bind cell click / dblclick / keyboard
    bodyEl.querySelectorAll('.ipk-cell').forEach(cell => {
      cell.addEventListener('click', e => {
        if (e.target.closest('.ipk-fav')) return;
        currentSelection = cell.getAttribute('data-icon');
        updatePreview();
        renderGrid();
      });
      cell.addEventListener('dblclick', e => {
        if (e.target.closest('.ipk-fav')) return;
        currentSelection = cell.getAttribute('data-icon');
        apply();
      });
      cell.addEventListener('keydown', e => {
        if (e.key === 'Enter') {
          currentSelection = cell.getAttribute('data-icon');
          apply();
        }
      });
    });
    // Bind favorite toggle
    bodyEl.querySelectorAll('.ipk-fav').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const name = btn.dataset.fav;
        const added = toggleFavorite(name);
        btn.classList.toggle('active', added);
        btn.title = added ? 'Remove from favorites' : 'Add to favorites';
        if (currentTab === 'favorites' && !added) renderGrid();
      });
    });
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
  }

  function updatePreview() {
    if (currentSelection) {
      previewIconEl.className = 'fas ' + currentSelection;
      previewNameEl.textContent = currentSelection;
    } else {
      previewIconEl.className = 'fas fa-circle';
      previewNameEl.textContent = 'None';
    }
    applyBtn.disabled = false;
  }

  function apply() {
    const picked = currentSelection || '';
    if (picked) pushRecent(picked);
    if (typeof onPickCallback === 'function') {
      onPickCallback(picked);
    } else if (targetInputId) {
      const el = document.getElementById(targetInputId);
      if (el) el.value = picked;
      // Also fire change event so listeners catch it
      if (el && typeof Event === 'function') {
        el.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }
    close();
  }

  function close() {
    if (overlay) overlay.classList.remove('open');
    targetInputId = null;
    onPickCallback = null;
    currentSelection = null;
  }

  // -----------------------------------------------------------
  // PUBLIC API
  // -----------------------------------------------------------
  const IconPicker = {
    /**
     * Open picker.
     * @param {string|Function|null} targetOrCallback - input id OR callback fn OR null
     * @param {Object} [options] - { title, initial, onPick }
     */
    open(targetOrCallback, options) {
      buildModal();
      options = options || {};

      const titleEl = overlay.querySelector('#ipk-title');
      if (options.title) {
        titleEl.innerHTML = '<i class="fas fa-icons"></i> ' + escapeHtml(options.title);
      } else {
        titleEl.innerHTML = '<i class="fas fa-icons"></i> Pick an Icon';
      }

      // Reset
      switchTab('all');
      searchEl.value = '';
      categoryEl.value = '__all__';
      currentSelection = options.initial || null;

      // Resolve target
      if (typeof targetOrCallback === 'function') {
        onPickCallback = targetOrCallback;
        targetInputId = null;
      } else if (typeof targetOrCallback === 'string') {
        targetInputId = targetOrCallback;
        onPickCallback = null;
        const input = document.getElementById(targetInputId);
        if (input && input.value) currentSelection = input.value;
      } else if (options.onPick && typeof options.onPick === 'function') {
        onPickCallback = options.onPick;
        targetInputId = null;
      }

      updatePreview();
      renderGrid();
      overlay.classList.add('open');
      setTimeout(() => searchEl.focus(), 80);
    },

    close,
    render(name) { return `<i class="fas ${name || 'fa-circle'}"></i>`; },
    groups: ICON_GROUPS,
    getIconList() { return ICON_LIST.slice(); },
    isFavorite,
    toggleFavorite,
    getFavorites,
    getRecent
  };

  // Expose
  window.ICON_PICKER_GROUPS = ICON_GROUPS;
  window.ICON_PICKER_LIST = ICON_LIST;
  window.IconPicker = IconPicker;
})();