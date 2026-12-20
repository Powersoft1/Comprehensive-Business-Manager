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

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .imgp-overlay{position:fixed;inset:0;background:rgba(15,23,42,.62);backdrop-filter:blur(6px);
        display:none;justify-content:center;align-items:center;z-index:100001;padding:16px}
      .imgp-overlay.open{display:flex}
      .imgp-box{background:#fff;color:#1a202c;border-radius:16px;width:100%;max-width:520px;
        display:flex;flex-direction:column;overflow:hidden;box-shadow:0 30px 80px rgba(0,0,0,.4);
        animation:imgpIn .22s ease;font-family:"Segoe UI",Tahoma,Geneva,Verdana,sans-serif}
      @keyframes imgpIn{from{transform:translateY(-18px);opacity:0}to{transform:translateY(0);opacity:1}}
      .imgp-header{display:flex;justify-content:space-between;align-items:center;
        padding:16px 20px;border-bottom:1px solid #e2e8f0}
      .imgp-header h3{margin:0;font-size:16px;display:flex;align-items:center;gap:10px;color:#1a202c}
      .imgp-header h3 i{color:#4361ee}
      .imgp-close{background:none;border:none;font-size:22px;cursor:pointer;color:#94a3b8;
        line-height:1;padding:4px 10px;border-radius:8px;transition:all .15s}
      .imgp-close:hover{background:#f1f5f9;color:#e74c3c}
      .imgp-body{padding:18px 20px;display:flex;flex-direction:column;gap:14px}
      .imgp-preview-wrap{width:100%;height:200px;border:2px dashed #cbd5e1;border-radius:12px;
        display:flex;align-items:center;justify-content:center;background:#f8fafc;overflow:hidden;
        position:relative;transition:all .15s}
      .imgp-preview-wrap.dragover{border-color:#4361ee;background:rgba(67,97,238,.06)}
      .imgp-preview-img{max-width:100%;max-height:100%;object-fit:contain;display:none}
      .imgp-preview-placeholder{text-align:center;color:#94a3b8;padding:10px}
      .imgp-preview-placeholder i{font-size:2.4rem;display:block;margin-bottom:8px}
      .imgp-preview-placeholder span{font-size:12px}
      .imgp-label{font-size:12.5px;font-weight:600;color:#475569;margin-bottom:6px;
        display:block;text-transform:uppercase;letter-spacing:.5px}
      .imgp-input-row{display:flex;gap:8px}
      .imgp-input-row input{flex:1;padding:10px 12px;border:1px solid #e2e8f0;border-radius:8px;
        font-size:14px;background:#fff;color:#000;transition:all .15s;font-family:inherit}
      .imgp-input-row input:focus{outline:none;border-color:#4361ee;box-shadow:0 0 0 3px rgba(67,97,238,.12)}
      .imgp-btn{display:inline-flex;align-items:center;gap:6px;padding:10px 16px;border:none;
        border-radius:8px;font-weight:600;cursor:pointer;font-size:13px;transition:all .15s;
        white-space:nowrap;font-family:inherit}
      .imgp-btn-primary{background:#4361ee;color:#fff}
      .imgp-btn-primary:hover{background:#3a56d4}
      .imgp-btn-secondary{background:#f1f5f9;color:#1a202c;border:1px solid #e2e8f0}
      .imgp-btn-secondary:hover{background:#e2e8f0}
      .imgp-btn-danger{background:rgba(231,76,60,.1);color:#e74c3c}
      .imgp-btn-danger:hover{background:rgba(231,76,60,.2)}
      .imgp-divider{display:flex;align-items:center;gap:10px;color:#94a3b8;font-size:11px;
        text-transform:uppercase;letter-spacing:1px;font-weight:600}
      .imgp-divider::before,.imgp-divider::after{content:"";flex:1;height:1px;background:#e2e8f0}
      .imgp-footer{display:flex;justify-content:flex-end;gap:8px;padding:14px 20px;
        border-top:1px solid #e2e8f0;background:#f8fafc}
      .imgp-hint{font-size:11.5px;color:#94a3b8;margin-top:4px}
      @media (max-width:480px){
        .imgp-preview-wrap{height:160px}
        .imgp-input-row{flex-direction:column}
      }
    `;
    document.head.appendChild(style);
  }

  let overlay, previewImg, previewPlaceholder, urlInput, fileInput, applyBtn;
  let onPickCallback = null;
  let targetInputId = null;
  let currentValue = '';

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
        <div class="imgp-body">
          <div class="imgp-preview-wrap" id="imgp-dropzone">
            <img class="imgp-preview-img" id="imgp-preview-img" alt="Preview">
            <div class="imgp-preview-placeholder" id="imgp-placeholder">
              <i class="fas fa-cloud-arrow-up"></i>
              <span>Drop image here, paste, or use the fields below</span>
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
            <div class="imgp-hint">External URL or data URI (base64)</div>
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
            <div class="imgp-hint">Max ${MAX_FILE_MB}MB. Stored as base64.</div>
          </div>
        </div>
        <div class="imgp-footer">
          <button type="button" class="imgp-btn imgp-btn-danger" id="imgp-clear">Clear</button>
          <button type="button" class="imgp-btn imgp-btn-secondary" id="imgp-cancel">Cancel</button>
          <button type="button" class="imgp-btn imgp-btn-primary" id="imgp-apply">Apply</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    previewImg = overlay.querySelector('#imgp-preview-img');
    previewPlaceholder = overlay.querySelector('#imgp-placeholder');
    urlInput = overlay.querySelector('#imgp-url-input');
    fileInput = overlay.querySelector('#imgp-file-input');
    applyBtn = overlay.querySelector('#imgp-apply');
    const dropzone = overlay.querySelector('#imgp-dropzone');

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

    // Paste from clipboard anywhere in modal
    overlay.addEventListener('paste', e => {
      const items = (e.clipboardData || window.clipboardData).items;
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') === 0) {
          const blob = items[i].getAsFile();
          if (blob) { readFile(blob); e.preventDefault(); return; }
        }
      }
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
    if (currentValue) {
      previewImg.src = currentValue;
      previewImg.style.display = 'block';
      previewPlaceholder.style.display = 'none';
    } else {
      previewImg.removeAttribute('src');
      previewImg.style.display = 'none';
      previewPlaceholder.style.display = 'block';
    }
    applyBtn.disabled = false;
  }

  function apply() {
    const value = currentValue || '';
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