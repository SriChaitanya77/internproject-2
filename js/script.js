document.addEventListener('DOMContentLoaded', () => {
  // Initialize all interactive modules
  initMobileMenu();
  highlightActiveLink();
  initContactForm();
  initScrollAnimations();
});

/**
 * Mobile Navigation Drawer Toggle and Keyboard Trap
 */
function initMobileMenu() {
  const toggleBtn = document.querySelector('.nav-toggle');
  const navMenu = document.querySelector('.nav-menu');
  const navLinks = document.querySelectorAll('.nav-item a');

  if (!toggleBtn || !navMenu) return;

  function openMenu() {
    toggleBtn.setAttribute('aria-expanded', 'true');
    navMenu.classList.add('open');
    document.body.style.overflow = 'hidden'; // Stop background scrolling
    
    // Focus the first navigation link after drawer opens
    if (navLinks.length > 0) {
      setTimeout(() => navLinks[0].focus(), 100);
    }
  }

  function closeMenu() {
    toggleBtn.setAttribute('aria-expanded', 'false');
    navMenu.classList.remove('open');
    document.body.style.overflow = ''; // Restore scrolling
    toggleBtn.focus();
  }

  toggleBtn.addEventListener('click', () => {
    const isOpen = toggleBtn.getAttribute('aria-expanded') === 'true';
    if (isOpen) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  // Close navigation menu when a link is clicked (useful for anchors/single-page fallbacks)
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      if (navMenu.classList.contains('open')) {
        closeMenu();
      }
    });
  });

  // Handle keyboard escape key to close menu
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navMenu.classList.contains('open')) {
      closeMenu();
    }
  });

  // Basic Focus Trap inside mobile navigation menu when open
  navMenu.addEventListener('keydown', (e) => {
    if (!navMenu.classList.contains('open')) return;

    const focusables = [toggleBtn, ...navLinks];
    const firstFocusable = focusables[0];
    const lastFocusable = focusables[focusables.length - 1];

    if (e.key === 'Tab') {
      if (e.shiftKey) {
        // Shift + Tab (Backward navigation)
        if (document.activeElement === firstFocusable) {
          e.preventDefault();
          lastFocusable.focus();
        }
      } else {
        // Tab (Forward navigation)
        if (document.activeElement === lastFocusable) {
          e.preventDefault();
          firstFocusable.focus();
        }
      }
    }
  });
}

/**
 * Highlights the active navigation page link based on the URL pathname
 */
function highlightActiveLink() {
  const currentPath = window.location.pathname;
  const navLinks = document.querySelectorAll('.nav-item a, .footer-links a');

  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (!href) return;

    // Normalizing filenames
    const pageName = href.substring(href.lastIndexOf('/') + 1) || 'index.html';
    const currentFileName = currentPath.substring(currentPath.lastIndexOf('/') + 1) || 'index.html';

    if (currentFileName === pageName) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    } else {
      link.classList.remove('active');
      link.removeAttribute('aria-current');
    }
  });
}

/**
 * Accessible Contact Form validation and feedback handling
 */
function initContactForm() {
  const form = document.querySelector('.contact-form');
  if (!form) return;

  const successMessage = document.querySelector('.form-message.success');
  const errorMessage = document.querySelector('.form-message.error');

  form.addEventListener('submit', (e) => {
    e.preventDefault(); // Stop page reload

    // Reset messages
    if (successMessage) successMessage.style.display = 'none';
    if (errorMessage) errorMessage.style.display = 'none';

    // HTML5 Constraint Validation Check
    if (!form.checkValidity()) {
      // Focus on the first invalid field
      const firstInvalid = form.querySelector(':invalid');
      if (firstInvalid) {
        firstInvalid.focus();
      }
      if (errorMessage) {
        errorMessage.textContent = 'Please fill out all fields correctly.';
        errorMessage.style.display = 'block';
      }
      return;
    }

    // Mock API Submit Action
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending Message...';

    setTimeout(() => {
      // Mock Successful Sent state
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
      
      if (successMessage) {
        successMessage.textContent = 'Thank you! Your message was sent successfully.';
        successMessage.style.display = 'block';
        successMessage.focus();
      }
      
      form.reset(); // Clear all form inputs
    }, 1200);
  });

  // Client-side instant input visual validation
  const inputs = form.querySelectorAll('.form-control');
  inputs.forEach(input => {
    input.addEventListener('blur', () => {
      if (input.checkValidity()) {
        input.style.borderColor = 'rgba(16, 185, 129, 0.4)'; // green accent
      } else {
        input.style.borderColor = 'rgba(239, 68, 68, 0.4)'; // red accent
      }
    });

    input.addEventListener('input', () => {
      input.style.borderColor = ''; // reset color while typing
    });
  });
}

/**
 * Scroll Reveal Animation module using IntersectionObserver
 */
function initScrollAnimations() {
  // Check if IntersectionObserver is supported
  if (!('IntersectionObserver' in window)) {
    // Fallback: make all animated elements visible instantly
    document.querySelectorAll('.animate-on-scroll').forEach(el => {
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
    });
    return;
  }

  const animOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target); // Trigger only once
      }
    });
  }, animOptions);

  // Setup elements to animate
  const targets = document.querySelectorAll('.animate-on-scroll');
  targets.forEach(target => {
    // Initialize element inline styles if needed, or handle in CSS
    target.style.opacity = '0';
    target.style.transform = 'translateY(25px)';
    target.style.transition = 'opacity 0.6s ease-out, transform 0.6s ease-out';
    observer.observe(target);
  });
}

// Add a helper stylesheet transition rule dynamically for observer targets
const style = document.createElement('style');
style.innerHTML = `
  .animate-on-scroll.visible {
    opacity: 1 !important;
    transform: translateY(0) !important;
  }
`;
document.head.appendChild(style);
