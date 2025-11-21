// Page loader with progress bar
(function() {
  'use strict';

  const pageLoader = document.getElementById('page-loader');
  const loaderBar = document.getElementById('loader-bar');
  
  if (!pageLoader || !loaderBar) return;

  // Simulate loading progress
  let progress = 0;
  const duration = 1500; // 1.5 seconds
  const interval = 16; // ~60fps
  const increment = 100 / (duration / interval);

  function updateProgress() {
    progress += increment;
    
    if (progress >= 100) {
      progress = 100;
      loaderBar.style.width = '100%';
      
      // Fade out loader
      setTimeout(() => {
        pageLoader.style.opacity = '0';
        pageLoader.style.visibility = 'hidden';
        document.body.style.overflow = '';
      }, 300);
    } else {
      loaderBar.style.width = progress + '%';
      requestAnimationFrame(updateProgress);
    }
  }

  // Start loading animation
  document.body.style.overflow = 'hidden';
  requestAnimationFrame(updateProgress);
})();

