// Memes page JavaScript
let memesGallery;
let selectAllBtn;
let deselectAllBtn;
let downloadSelectedBtn;
let selectionCountSpan;

let selectedMemes = new Set();

// Initialize DOM references
function initDOMElements() {
  memesGallery = document.getElementById('memes-gallery');
  selectAllBtn = document.getElementById('select-all-btn');
  deselectAllBtn = document.getElementById('deselect-all-btn');
  downloadSelectedBtn = document.getElementById('download-selected-btn');
  selectionCountSpan = document.getElementById('selection-count');
}

// List of meme files (meme 39 - image50.jpg removed)
const memeFiles = [
  '20250610_092839.jpg',
  '6DE0F574-68DA-42B1-86FC-1678286979D4.png',
  'adde.png',
  'applause.png',
  'athos.jpg',
  'bibe.png',
  'billy.png',
  'bob-card.jpg',
  'bob.png',
  'bobalista.jpg',
  'bobfather.jpg',
  'bobhalla.jpg',
  'boblandia.jpg',
  'boboerman.png',
  'bobpheus.png',
  'bosty.png',
  'dump.jpg',
  'eh.jpg',
  'ej.png',
  'file_000000004f0c61f7b819fbc1ac5e9731.png',
  'flyinbob.png',
  'G3XsqEFXEAAk3vL.jpg',
  'ghucha.png',
  'gimme.jpg',
  'gj.jpg',
  'gmon.jpg',
  'greek.png',
  'grr.png',
  'GuHWAFyWMAAWNVV.png',
  'hhh.png',
  'hyea.jpg',
  'image0.jpg',
  'IMG_0291.JPG',
  'j.png',
  'jeanzybob.jpg',
  'kingbot.png',
  'kk.jpg',
  'kk.png',
  'mamke.jpg',
  'memem.jpg',
  'memenz.jpg',
  'mems.png',
  'mh.png',
  'mke.png',
  'mneme.png',
  'neuh.png',
  'pockin.jpg',
  'put it to.png',
  'raw.png',
  'sllots bo.png',
  'suebobo.jpg',
  'thesaythatwe.png',
  'uh.png',
  'warrior_bob.jpg',
  'watch.jpg',
  'whatchutold.png',
  'whath.png',
  'yahw.jpg',
  'ybb.png',
  'yea.jpg',
  'yeah iro.png',
  'yeah.png',
  'yeahy.png',
  'yessir.jpg',
  'yessuri.png',
  'yh.jpg',
  'yhea.jpg',
  'yhh.png',
  'youj en.jpg'
];

// Load memes into gallery
function loadMemes() {
  if (!memesGallery) {
    console.error('Memes gallery not found');
    return;
  }
  
  memeFiles.forEach((filename, index) => {
    const memeItem = document.createElement('div');
    memeItem.className = 'meme-item';
    memeItem.dataset.filename = filename;
    
    // Checkbox for selection
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'meme-checkbox';
    checkbox.id = `meme-${index}`;
    checkbox.addEventListener('change', (e) => {
      if (e.target.checked) {
        selectedMemes.add(filename);
      } else {
        selectedMemes.delete(filename);
      }
      updateSelectionUI();
    });
    
    const label = document.createElement('label');
    label.htmlFor = `meme-${index}`;
    label.className = 'meme-checkbox-label';
    
    const memeImg = document.createElement('img');
    memeImg.src = `public/memes/${filename}`;
    memeImg.alt = `$BOB Meme ${index + 1}`;
    memeImg.loading = 'lazy';
    
    // Add click handler to open in modal/lightbox (only if not clicking checkbox)
    memeImg.addEventListener('click', (e) => {
      if (e.target !== checkbox && !checkbox.checked) {
        openMemeModal(memeImg.src, filename);
      }
    });
    
    // Download button
    const downloadBtn = document.createElement('button');
    downloadBtn.className = 'meme-download-btn';
    downloadBtn.innerHTML = '⬇';
    downloadBtn.title = 'Download';
    downloadBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      downloadMeme(filename, memeImg.src);
    });
    
    label.appendChild(memeImg);
    label.appendChild(checkbox);
    memeItem.appendChild(label);
    memeItem.appendChild(downloadBtn);
    memesGallery.appendChild(memeItem);
  });
}

// Update selection UI
function updateSelectionUI() {
  const count = selectedMemes.size;
  selectionCountSpan.textContent = count;
  downloadSelectedBtn.disabled = count === 0;
  
  if (count === memeFiles.length) {
    selectAllBtn.textContent = 'Deselect All';
  } else {
    selectAllBtn.textContent = 'Select All';
  }
}

// Initialize event listeners
function initEventListeners() {
  if (!selectAllBtn || !deselectAllBtn || !downloadSelectedBtn) {
    console.error('Buttons not found');
    return;
  }

  // Select/Deselect All handlers
  selectAllBtn.addEventListener('click', () => {
    const allSelected = selectedMemes.size === memeFiles.length;
    const checkboxes = document.querySelectorAll('.meme-checkbox');
    
    checkboxes.forEach((checkbox, index) => {
      const filename = memeFiles[index];
      checkbox.checked = !allSelected;
      if (!allSelected) {
        selectedMemes.add(filename);
      } else {
        selectedMemes.delete(filename);
      }
    });
    
    updateSelectionUI();
  });

  deselectAllBtn.addEventListener('click', () => {
    selectedMemes.clear();
    document.querySelectorAll('.meme-checkbox').forEach(cb => cb.checked = false);
    updateSelectionUI();
  });

  // Download selected memes
  downloadSelectedBtn.addEventListener('click', async () => {
    if (selectedMemes.size === 0) return;
    
    downloadSelectedBtn.disabled = true;
    downloadSelectedBtn.textContent = 'Downloading...';
    
    // For mobile or when multiple files, download one by one
    // Desktop browsers with better support can try parallel downloads
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    
    if (isMobile || selectedMemes.size > 5) {
      // Sequential download for mobile or many files
      for (const filename of selectedMemes) {
        const memeItem = document.querySelector(`[data-filename="${filename}"]`);
        const img = memeItem?.querySelector('img');
        if (img) {
          await downloadMemeAsync(filename, img.src);
          // Small delay between downloads
          await new Promise(resolve => setTimeout(resolve, 300));
        }
      }
    } else {
      // Parallel download for desktop
      const promises = Array.from(selectedMemes).map(filename => {
        const memeItem = document.querySelector(`[data-filename="${filename}"]`);
        const img = memeItem?.querySelector('img');
        return img ? downloadMemeAsync(filename, img.src) : Promise.resolve();
      });
      await Promise.all(promises);
    }
    
    downloadSelectedBtn.disabled = false;
    downloadSelectedBtn.innerHTML = '<span class="download-icon">⬇</span> Download Selected';
  });

  // Footer copy button
  const copyContractBtnFooter = document.getElementById('copy-contract-btn-footer');
  if (copyContractBtnFooter) {
    copyContractBtnFooter.addEventListener('click', () => {
      const address = '0x0000000000000000000000000000000000000000'; // TODO: Get from config
      navigator.clipboard.writeText(address).then(() => {
        const btn = copyContractBtnFooter;
        const originalText = btn.textContent;
        btn.textContent = 'Copied!';
        setTimeout(() => {
          btn.textContent = originalText;
        }, 2000);
      });
    });
  }
}

// Download single meme
function downloadMeme(filename, src) {
  fetch(src)
    .then(res => res.blob())
    .then(blob => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    })
    .catch(err => {
      console.error('Download failed:', err);
      // Fallback: open in new tab
      window.open(src, '_blank');
    });
}

// Async download helper
function downloadMemeAsync(filename, src) {
  return fetch(src)
    .then(res => res.blob())
    .then(blob => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      return Promise.resolve();
    })
    .catch(err => {
      console.error(`Download failed for ${filename}:`, err);
      // Fallback: try opening in new tab
      window.open(src, '_blank');
      return Promise.resolve();
    });
}

// Open meme in modal
function openMemeModal(src, filename) {
  // Create modal overlay
  const modal = document.createElement('div');
  modal.className = 'meme-modal';
  modal.innerHTML = `
    <div class="meme-modal-content">
      <button class="meme-modal-close">&times;</button>
      <img src="${src}" alt="${filename}" class="meme-modal-image" />
    </div>
  `;
  
  document.body.appendChild(modal);
  document.body.style.overflow = 'hidden';
  
  // Close modal handlers
  const closeBtn = modal.querySelector('.meme-modal-close');
  const closeModal = () => {
    document.body.removeChild(modal);
    document.body.style.overflow = '';
  };
  
  closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  
  // Close on ESC key
  document.addEventListener('keydown', function escHandler(e) {
    if (e.key === 'Escape') {
      closeModal();
      document.removeEventListener('keydown', escHandler);
    }
  });
}

// Initialize everything
function init() {
  initDOMElements();
  
  if (!memesGallery) {
    console.error('Memes gallery not found');
    return;
  }
  
  initEventListeners();
  loadMemes();
  updateSelectionUI();
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    // Wait a bit after page loader finishes
    setTimeout(() => {
      init();
    }, 2000);
  });
} else {
  // DOM already loaded
  setTimeout(() => {
    init();
  }, 2000);
}

