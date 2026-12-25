// ============================================================
// image-picker.js — Reusable Image Picker
// ------------------------------------------------------------
// Provides URL input, file upload (base64), paste, and preview.
//
// Usage:
//   ImagePicker.open('myImageInputId');              // sets value (URL or base64)
//   ImagePicker.open(callbackFn);                    // callback(value)
//   ImagePicker.open('myImageInputId', {
//     title: 'Pick Product Image',
//     initial: 'https://...'
//   });
//
//   ImagePicker.close();
// ============================================================

(function () {
  'use strict';

  const STYLE_ID = 'imgp-styles';
  const MAX_FILE_MB = 5;
  const FAV_KEY = 'imagePickerFavorites';
  const RECENT_KEY = 'imagePickerRecent';
  const MAX_RECENT = 12;

  // -----------------------------------------------------------
  // STORAGE HELPERS (Favorites & Recent)
  // -----------------------------------------------------------
  function getFavorites() {
    try { return JSON.parse(localStorage.getItem(FAV_KEY) || '[]'); } catch (e) { return []; }
  }
  function saveFavorites(arr) {
    try { localStorage.setItem(FAV_KEY, JSON.stringify(arr.slice(0, 50))); } catch (e) {}
  }
  function isFavorite(url) { return getFavorites().indexOf(url) !== -1; }
  
  function toggleFavorite(url) {
    const list = getFavorites();
    const idx = list.indexOf(url);
    if (idx === -1) list.push(url);
    else list.splice(idx, 1);
    saveFavorites(list);
    return idx === -1;
  }

  function getRecent() {
    try { return JSON.parse(localStorage.getItem(RECENT_KEY) || '[]'); } catch (e) { return []; }
  }
  function pushRecent(url) {
    if (!url) return;
    const list = getRecent().filter(x => x !== url);
    list.unshift(url);
    try { localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, MAX_RECENT))); } catch (e) {}
  }

  // -----------------------------------------------------------
  // STYLES
  // -----------------------------------------------------------
  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .imgp-overlay{position:fixed;inset:0;background:rgba(0,0,0,.55);backdrop-filter:blur(6px);
        display:none;justify-content:center;align-items:flex-start;z-index:100001;padding:20px;overflow-y:auto}
      .imgp-overlay.open{display:flex}
      .imgp-box{background:var(--card-bg);color:var(--text-color);border-radius:var(--radius-lg);width:100%;max-width:600px;
        display:flex;flex-direction:column;overflow:hidden;box-shadow:var(--shadow-md);
        animation:imgpIn .22s ease;font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;
        border:1px solid var(--border-color);margin:auto}
      @keyframes imgpIn{from{transform:translateY(-18px);opacity:0}to{transform:translateY(0);opacity:1}}
      
      .imgp-header{display:flex;justify-content:space-between;align-items:center;
        padding:16px 20px;border-bottom:1px solid var(--border-color)}
      .imgp-header h3{margin:0;font-size:16px;display:flex;align-items:center;gap:10px;color:var(--text-color)}
      .imgp-header h3 i{color:var(--primary)}
      .imgp-close{background:none;border:none;font-size:22px;cursor:pointer;color:var(--text-muted);
        line-height:1;padding:4px 10px;border-radius:8px;transition:all .15s}
      .imgp-close:hover{background:var(--bg-color);color:var(--danger)}

      .imgp-tabs{display:flex;gap:4px;padding:0 20px;border-bottom:1px solid var(--border-color);background:var(--card-bg)}
      .imgp-tab{padding:10px 16px;border:none;background:none;cursor:pointer;font-weight:600;
        font-size:13px;color:var(--text-muted);border-bottom:2px solid transparent;transition:all .15s;font-family:inherit}
      .imgp-tab:hover{color:var(--text-color)}
      .imgp-tab.active{color:var(--primary);border-bottom-color:var(--primary)}

      .imgp-body{padding:18px 20px;display:flex;flex-direction:column;gap:14px;overflow-y:auto;max-height:calc(100vh - 200px)}
      
      /* Dropzone */
      .imgp-preview-wrap{width:100%;height:260px;border:2px dashed var(--border-color);border-radius:12px;
        display:flex;align-items:center;justify-content:center;background:var(--bg-color);overflow:hidden;
        position:relative;transition:all .15s}
      .imgp-preview-wrap.dragover{border-color:var(--primary);background:var(--hover-bg)}
      .imgp-preview-img{max-width:100%;max-height:100%;object-fit:contain;display:none}
      .imgp-preview-placeholder{text-align:center;color:var(--text-muted);padding:20px}
      .imgp-preview-placeholder i{font-size:3rem;display:block;margin-bottom:12px;color:var(--border-color)}
      .imgp-preview-placeholder span{font-size:13px;font-weight:500}
      .imgp-preview-info{position:absolute;bottom:8px;left:8px;right:8px;background:rgba(0,0,0,0.6);color:#fff;
        padding:4px 10px;border-radius:6px;font-size:11px;display:none;justify-content:space-between;backdrop-filter:blur(4px)}
      
      /* Inputs & Buttons */
      .imgp-label{font-size:12px;font-weight:700;color:var(--text-muted);margin-bottom:6px;
        display:block;text-transform:uppercase;letter-spacing:.5px}
      .imgp-input-row{display:flex;gap:8px}
      .imgp-input-row input{flex:1;padding:10px 12px;border:1px solid var(--border-color);border-radius:8px;
        font-size:14px;background:var(--input-bg);color:#000;transition:all .15s;font-family:inherit}
      .imgp-input-row input:focus{outline:none;border-color:var(--primary);box-shadow:0 0 0 3px rgba(220,38,38,.15)}
      
      .imgp-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:10px 16px;border:none;
        border-radius:8px;font-weight:600;cursor:pointer;font-size:13px;transition:all .15s;
        white-space:nowrap;font-family:inherit}
      .imgp-btn-primary{background:var(--primary);color:#fff}
      .imgp-btn-primary:hover{background:var(--primary-dark)}
      .imgp-btn-secondary{background:var(--bg-color);color:var(--text-color);border:1px solid var(--border-color)}
      .imgp-btn-secondary:hover{background:var(--border-color)}
      .imgp-btn-danger{background:rgba(231,76,60,.1);color:var(--danger)}
      .imgp-btn-danger:hover{background:rgba(231,76,60,.2)}
      
      /* Divider */
      .imgp-divider{display:flex;align-items:center;gap:10px;color:var(--text-muted);font-size:11px;
        text-transform:uppercase;letter-spacing:1px;font-weight:600;margin:4px 0}
      .imgp-divider::before,.imgp-divider::after{content:"";flex:1;height:1px;background:var(--border-color)}
      
      /* Gallery Grid */
      .imgp-gallery{display:grid;grid-template-columns:repeat(auto-fill, minmax(70px, 1fr));gap:8px}
      .imgp-gallery-item{position:relative;aspect-ratio:1;border:1px solid var(--border-color);border-radius:8px;
        overflow:hidden;cursor:pointer;background:var(--bg-color);transition:all .15s}
      .imgp-gallery-item:hover{border-color:var(--primary);transform:scale(1.05);box-shadow:var(--shadow-sm)}
      .imgp-gallery-item img{width:100%;height:100%;object-fit:cover}
      .imgp-gallery-empty{grid-column:1/-1;text-align:center;padding:20px;color:var(--text-muted);font-size:13px;font-style:italic}
      
      /* Spinner & Loading */
      .imgp-spinner{width:20px;height:20px;border:2px solid var(--border-color);border-left-color:var(--primary);border-radius:50%;animation:imgpSpin 1s linear infinite}
      @keyframes imgpSpin{to{transform:rotate(360deg)}}

      /* Footer */
      .imgp-footer{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:14px 20px;
        border-top:1px solid var(--border-color);background:var(--bg-color)}
      .imgp-footer-right{display:flex;gap:8px}
      
      @media (max-width:480px){
        .imgp-preview-wrap{height:180px}
        .imgp-input-row{flex-direction:column}
        .imgp-footer{flex-direction:column;align-items:stretch}
        .imgp-footer-right{flex-direction:column}
        .imgp-btn{width:100%}
      }
    `;
    document.head.appendChild(style);
  }

  // -----------------------------------------------------------
  // MODAL BUILDER & STATE
  // -----------------------------------------------------------
  let overlay, previewImg, previewPlaceholder, previewInfo, urlInput, fileInput, applyBtn;
  let onPickCallback = null;
  let targetInputId = null;
  let currentValue = '';
  let currentTab = 'main'; // 'main' | 'favorites' | 'recent'
  let searchEl, galleryEl, tabMainBtn, tabFavBtn, tabRecBtn;

  function buildModal() {
    if (overlay) return;
    injectStyles();

    overlay = document.createElement('div');
    overlay.className = 'imgp-overlay';
    overlay.innerHTML = `
      <div class="imgp-box" role="dialog" aria-modal="true" aria-labelledby="imgp-title">
        <div class="imgp-header">
          <h3 id="imgp-title"><i class="fas fa-image"></i> Pick an Image</h3>
          <button class="imgp-close" type="button" aria-label="Close">&times;</button>
        </div>
        <div class="imgp-tabs">
          <button class="imgp-tab active" data-tab="main" type="button"><i class="fas fa-upload"></i> Upload / URL</button>
          <button class="imgp-tab" data-tab="favorites" type="button"><i class="fas fa-star"></i> Favorites</button>
          <button class="imgp-tab" data-tab="recent" type="button"><i class="fas fa-clock-rotate-left"></i> Recent</button>
        </div>
        <div class="imgp-body">
          <!-- TAB: MAIN -->
          <div id="imgp-tab-main" style="display:flex;flex-direction:column;gap:14px;">
            <div class="imgp-preview-wrap" id="imgp-dropzone">
              <img class="imgp-preview-img" id="imgp-preview-img" alt="Preview">
              <div class="imgp-preview-placeholder" id="imgp-placeholder">
                <i class="fas fa-cloud-arrow-up"></i>
                <span>Drop image here, paste, or use the fields below</span>
              </div>
              <div class="imgp-preview-info" id="imgp-preview-info">
                <span id="imgp-info-size">—</span>
                <span id="imgp-info-dims">—</span>
              </div>
            </div>
            <div>
              <label class="imgp-label">Image URL</label>
              <div class="imgp-input-row">
                <input type="text" id="imgp-url-input" placeholder="https://example.com/image.png">
                <button type="button" class="imgp-btn imgp-btn-secondary" id="imgp-load-url">
                  <i class="fas fa-link"></i> Load
                </button>
              </div>
              <div class="imgp-hint" style="font-size:11.5px;color:var(--text-muted);margin-top:4px;">External URL or data URI (base64)</div>
            </div>
            <div class="imgp-divider">or</div>
            <div>
              <label class="imgp-label">Upload from device</label>
              <div class="imgp-input-row">
                <input type="file" id="imgp-file-input" accept="image/*" style="display:none">
                <button type="button" class="imgp-btn imgp-btn-primary" id="imgp-pick-file" style="width:100%;justify-content:center">
                  <i class="fas fa-upload"></i> Choose Image File
                </button>
              </div>
              <div class="imgp-hint" style="font-size:11.5px;color:var(--text-muted);margin-top:4px;">Max ${MAX_FILE_MB}MB. Stored as base64.</div>
            </div>
          </div>

          <!-- TAB: FAVORITES -->
          <div id="imgp-tab-favorites" style="display:none;">
             <div class="imgp-gallery" id="imgp-gallery-favs"></div>
          </div>

          <!-- TAB: RECENT -->
          <div id="imgp-tab-recent" style="display:none;">
             <div class="imgp-gallery" id="imgp-gallery-recent"></div>
          </div>
        </div>
        <div class="imgp-footer">
          <button type="button" class="imgp-btn imgp-btn-danger" id="imgp-clear">Clear</button>
          <div class="imgp-footer-right">
            <button type="button" class="imgp-btn imgp-btn-secondary" id="imgp-cancel">Cancel</button>
            <button type="button" class="imgp-btn imgp-btn-primary" id="imgp-apply">Apply</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    previewImg = overlay.querySelector('#imgp-preview-img');
    previewPlaceholder = overlay.querySelector('#imgp-placeholder');
    previewInfo = overlay.querySelector('#imgp-preview-info');
    urlInput = overlay.querySelector('#imgp-url-input');
    fileInput = overlay.querySelector('#imgp-file-input');
    applyBtn = overlay.querySelector('#imgp-apply');
    searchEl = null; // Removed for simplicity
    galleryEl = overlay.querySelector('#imgp-gallery-favs');
    tabMainBtn = overlay.querySelector('[data-tab="main"]');
    tabFavBtn = overlay.querySelector('[data-tab="favorites"]');
    tabRecBtn = overlay.querySelector('[data-tab="recent"]');
    const dropzone = overlay.querySelector('#imgp-dropzone');

    // Event Listeners
    overlay.querySelector('.imgp-close').addEventListener('click', close);
    overlay.querySelector('#imgp-cancel').addEventListener('click', close);
    overlay.querySelector('#imgp-clear').addEventListener('click', () => {
      currentValue = '';
      urlInput.value = '';
      updatePreview();
    });
    
    overlay.querySelector('#imgp-load-url').addEventListener('click', () => {
      currentValue = urlInput.value.trim();
      updatePreview();
    });
    urlInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        currentValue = urlInput.value.trim();
        updatePreview();
      }
    });
    
    overlay.querySelector('#imgp-pick-file').addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', handleFile);
    applyBtn.addEventListener('click', apply);
    overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
    document.addEventListener('keydown', e => {
      if (overlay.classList.contains('open') && e.key === 'Escape') close();
    });

    // Drag & drop
    ['dragenter', 'dragover'].forEach(ev => dropzone.addEventListener(ev, e => {
      e.preventDefault(); dropzone.classList.add('dragover');
    }));
    ['dragleave', 'drop'].forEach(ev => dropzone.addEventListener(ev, e => {
      e.preventDefault(); dropzone.classList.remove('dragover');
    }));
    dropzone.addEventListener('drop', e => {
      const f = e.dataTransfer.files && e.dataTransfer.files[0];
      if (f) readFile(f);
    });

    // Paste
    overlay.addEventListener('paste', e => {
      const items = (e.clipboardData || window.clipboardData).items;
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') === 0) {
          const blob = items[i].getAsFile();
          if (blob) { readFile(blob); e.preventDefault(); return; }
        }
      }
    });

    // Tabs
    tabMainBtn.addEventListener('click', () => switchTab('main'));
    tabFavBtn.addEventListener('click', () => switchTab('favorites'));
    tabRecBtn.addEventListener('click', () => switchTab('recent'));
  }

  function switchTab(tab) {
    currentTab = tab;
    [tabMainBtn, tabFavBtn, tabRecBtn].forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
    overlay.querySelector('#imgp-tab-main').style.display = tab === 'main' ? 'flex' : 'none';
    overlay.querySelector('#imgp-tab-favorites').style.display = tab === 'favorites' ? 'block' : 'none';
    overlay.querySelector('#imgp-tab-recent').style.display = tab === 'recent' ? 'block' : 'none';
    
    if (tab === 'favorites') renderGallery('favorites');
    if (tab === 'recent') renderGallery('recent');
  }

  function renderGallery(type) {
    const container = overlay.querySelector(type === 'favorites' ? '#imgp-gallery-favs' : '#imgp-gallery-recent');
    container.innerHTML = '';
    
    const list = type === 'favorites' ? getFavorites() : getRecent();
    
    if (!list.length) {
      container.innerHTML = `<div class="imgp-gallery-empty">No ${type} images yet.</div>`;
      return;
    }

    list.forEach(url => {
      const div = document.createElement('div');
      div.className = 'imgp-gallery-item';
      div.innerHTML = `<img src="${url}" onerror="this.src='https://via.placeholder.com/70?text=Error'">`;
      
      // Delete button for favorites
      if (type === 'favorites') {
        const delBtn = document.createElement('button');
        delBtn.innerHTML = '&times;';
        delBtn.style.cssText = 'position:absolute;top:2px;right:2px;background:rgba(0,0,0,0.5);color:#fff;border:none;border-radius:50%;width:18px;height:18px;font-size:12px;cursor:pointer;display:flex;align-items:center;justify-content:center;';
        delBtn.onclick = (e) => {
          e.stopPropagation();
          toggleFavorite(url);
          renderGallery('favorites');
        };
        div.appendChild(delBtn);
      }

      div.onclick = () => {
        currentValue = url;
        urlInput.value = url.startsWith('data:') ? '' : url;
        switchTab('main');
        updatePreview();
      };
      
      container.appendChild(div);
    });
  }

  function handleFile(e) {
    const f = e.target.files && e.target.files[0];
    if (f) readFile(f);
  }

  function readFile(file) {
    if (!file.type || file.type.indexOf('image/') !== 0) {
      alert('Please choose a valid image file.');
      return;
    }
    if (file.size > MAX_FILE_MB * 1024 * 1024) {
      alert('File too large. Max ' + MAX_FILE_MB + 'MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      currentValue = reader.result;
      urlInput.value = '';
      updatePreview();
    };
    reader.readAsDataURL(file);
  }

  function updatePreview() {
    previewInfo.style.display = 'none';
    if (currentValue) {
      previewImg.style.display = 'none'; // Hide until loaded
      previewPlaceholder.innerHTML = '<div class="imgp-spinner"></div>';
      previewPlaceholder.style.display = 'block';

      const img = new Image();
      img.onload = () => {
        previewImg.src = currentValue;
        previewImg.style.display = 'block';
        previewPlaceholder.style.display = 'none';
        
        // Show info
        previewInfo.style.display = 'flex';
        overlay.querySelector('#imgp-info-dims').textContent = img.width + ' x ' + img.height;
        
        if (currentValue.startsWith('data:')) {
          const sizeKB = Math.round((currentValue.length * 3) / 4 / 1024);
          overlay.querySelector('#imgp-info-size').textContent = sizeKB + ' KB';
        } else {
          overlay.querySelector('#imgp-info-size').textContent = 'External URL';
        }
      };
      img.onerror = () => {
        previewImg.style.display = 'none';
        previewPlaceholder.innerHTML = '<i class="fas fa-exclamation-triangle" style="color:var(--danger);"></i><br><span>Failed to load image</span>';
      };
      img.src = currentValue;
      
      // Add favorite star logic
      if (!overlay.querySelector('#imgp-star')) {
        const starBtn = document.createElement('button');
        starBtn.id = 'imgp-star';
        starBtn.className = 'imgp-btn imgp-btn-secondary';
        starBtn.style.cssText = 'position:absolute;top:10px;right:10px;padding:6px 10px;border-radius:50%;';
        starBtn.innerHTML = '<i class="fas fa-star"></i>';
        overlay.querySelector('#imgp-dropzone').appendChild(starBtn);
        starBtn.onclick = () => {
          if (!currentValue) return;
          const added = toggleFavorite(currentValue);
          starBtn.style.color = added ? 'var(--warning)' : 'var(--text-color)';
        };
      }
      overlay.querySelector('#imgp-star').style.color = isFavorite(currentValue) ? 'var(--warning)' : 'var(--text-color)';

    } else {
      previewImg.removeAttribute('src');
      previewImg.style.display = 'none';
      previewPlaceholder.style.display = 'block';
      previewPlaceholder.innerHTML = '<i class="fas fa-cloud-arrow-up"></i><span>Drop image here, paste, or use the fields below</span>';
      const star = overlay.querySelector('#imgp-star');
      if (star) star.remove();
    }
    applyBtn.disabled = false;
  }

  function apply() {
    const value = currentValue || '';
    if (value) pushRecent(value);
    
    if (typeof onPickCallback === 'function') {
      onPickCallback(value);
    } else if (targetInputId) {
      const el = document.getElementById(targetInputId);
      if (el) el.value = value;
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
    currentValue = '';
  }

  // -----------------------------------------------------------
  // PUBLIC API
  // -----------------------------------------------------------
  const ImagePicker = {
    open(targetOrCallback, options) {
      buildModal();
      options = options || {};

      const titleEl = overlay.querySelector('#imgp-title');
      if (options.title) {
        titleEl.innerHTML = '<i class="fas fa-image"></i> ' + escapeHtml(options.title);
      } else {
        titleEl.innerHTML = '<i class="fas fa-image"></i> Pick an Image';
      }

      currentValue = options.initial || '';
      urlInput.value = (currentValue && currentValue.indexOf('data:') !== 0) ? currentValue : '';
      fileInput.value = '';
      
      switchTab('main');
      updatePreview();

      if (typeof targetOrCallback === 'function') {
        onPickCallback = targetOrCallback;
        targetInputId = null;
      } else if (typeof targetOrCallback === 'string') {
        targetInputId = targetOrCallback;
        onPickCallback = null;
        const input = document.getElementById(targetInputId);
        if (input && input.value) {
          currentValue = input.value;
          urlInput.value = currentValue.indexOf('data:') !== 0 ? currentValue : '';
          updatePreview();
        }
      } else if (options.onPick && typeof options.onPick === 'function') {
        onPickCallback = options.onPick;
        targetInputId = null;
      }

      overlay.classList.add('open');
      setTimeout(() => { if (!currentValue) urlInput.focus(); }, 80);
    },
    close,
  };

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
  }

  window.ImagePicker = ImagePicker;
})();