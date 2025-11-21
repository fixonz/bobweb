// Parallax scroll reveal functionality
(function() {
  'use strict';

  // Intersection Observer for scroll reveals
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        // Optional: unobserve after first reveal for performance
        // observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  // Observe all sections with parallax reveal
  function initParallax() {
    // Landing page sections
    const sections = document.querySelectorAll('.about-section, .stats-section, .cta-section, .presale-status-card, .presale-stats');
    sections.forEach(section => {
      observer.observe(section);
    });

    // Also observe about items and stat items for staggered effect
    const aboutItems = document.querySelectorAll('.about-item, .stat-item');
    aboutItems.forEach((item, index) => {
      item.style.transitionDelay = `${index * 0.1}s`;
      observer.observe(item);
    });

    // Observe all fade-in-on-scroll elements (all pages)
    const fadeElements = document.querySelectorAll('.fade-in-on-scroll');
    fadeElements.forEach((element, index) => {
      // Stagger delay for elements
      element.style.transitionDelay = `${Math.min(index * 0.1, 0.5)}s`;
      observer.observe(element);
    });
  }

  // Initialize on DOM load
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initParallax);
  } else {
    initParallax();
  }
})();

