document.addEventListener('DOMContentLoaded', () => {

  /* ==========================================
     1. STICKY HEADER & SCROLL STYLING
     ========================================== */
  const header = document.getElementById('header');
  
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  // Dynamic Nav Link Highlighting on Scroll
  const sections = document.querySelectorAll('section');
  const navLinks = document.querySelectorAll('.nav-link:not(.nav-btn)');

  window.addEventListener('scroll', () => {
    let currentSectionId = '';
    
    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.clientHeight;
      if (window.scrollY >= sectionTop - 150) {
        currentSectionId = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${currentSectionId}`) {
        link.classList.add('active');
      }
    });
  });

  /* ==========================================
     2. MOBILE MENU HAMBURGER TOGGLE
     ========================================== */
  const menuToggle = document.getElementById('menu-toggle');
  const navMenu = document.getElementById('nav-menu');
  const links = document.querySelectorAll('.nav-links a');

  menuToggle.addEventListener('click', () => {
    menuToggle.classList.toggle('active');
    navMenu.classList.toggle('active');
  });

  links.forEach(link => {
    link.addEventListener('click', () => {
      menuToggle.classList.remove('active');
      navMenu.classList.remove('active');
    });
  });

  /* ==========================================
     3. SERVICES TAB SWITCHING
     ========================================== */
  const tabButtons = document.querySelectorAll('.tab-btn');
  const servicePanes = document.querySelectorAll('.services-pane');

  tabButtons.forEach(button => {
    button.addEventListener('click', () => {
      const targetId = button.getAttribute('data-target');
      
      // Deactivate all buttons
      tabButtons.forEach(btn => btn.classList.remove('active'));
      // Deactivate all panes
      servicePanes.forEach(pane => pane.classList.remove('active'));

      // Activate current
      button.classList.add('active');
      const targetPane = document.getElementById(targetId);
      if (targetPane) {
        targetPane.classList.add('active');
      }
    });
  });

  /* ==========================================
     4. GALLERY LIGHTBOX MODAL
     ========================================== */
  const galleryItems = document.querySelectorAll('.gallery-item');
  const lightbox = document.getElementById('galleryLightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');

  galleryItems.forEach(item => {
    item.addEventListener('click', () => {
      const imgSrc = item.getAttribute('data-img');
      const imgCaption = item.getAttribute('data-caption');

      lightboxImg.src = imgSrc;
      lightboxCaption.textContent = imgCaption;
      lightbox.classList.add('active');
    });
  });

  // Close lightbox clicks
  lightboxClose.addEventListener('click', () => {
    lightbox.classList.remove('active');
  });

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox || e.target.classList.contains('lightbox-content')) {
      lightbox.classList.remove('active');
    }
  });

  // ESC key to close lightbox
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox.classList.contains('active')) {
      lightbox.classList.remove('active');
    }
  });

  /* ==========================================
     5. RESERVATION FORM VALIDATION & MODAL
     ========================================== */
  const bookingForm = document.getElementById('bookingForm');
  const dateInput = document.getElementById('booking-date');
  const successModal = document.getElementById('successModal');
  const modalClose = document.getElementById('modalClose');

  // Dynamic Confirm Info Fields
  const confirmName = document.getElementById('confirm-name');
  const confirmDate = document.getElementById('confirm-date');
  const confirmTime = document.getElementById('confirm-time');
  const confirmGuests = document.getElementById('confirm-guests');
  const confirmPhone = document.getElementById('confirm-phone');

  // Restrict calendar to today or future dates
  const today = new Date().toISOString().split('T')[0];
  dateInput.setAttribute('min', today);

  bookingForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('booking-name').value.trim();
    const phone = document.getElementById('booking-phone').value.trim();
    const date = dateInput.value;
    const timeSelect = document.getElementById('booking-time');
    const timeText = timeSelect.options[timeSelect.selectedIndex].text;
    const guestsSelect = document.getElementById('booking-guests');
    const guestsText = guestsSelect.options[guestsSelect.selectedIndex].text;

    // Set details in custom success modal
    confirmName.textContent = name;
    confirmPhone.textContent = phone;
    confirmDate.textContent = date;
    confirmTime.textContent = timeText;
    confirmGuests.textContent = guestsText;

    // Display confirmation modal
    successModal.classList.add('active');
    
    // Reset Form fields
    bookingForm.reset();
  });

  modalClose.addEventListener('click', () => {
    successModal.classList.remove('active');
  });

  successModal.addEventListener('click', (e) => {
    if (e.target === successModal) {
      successModal.classList.remove('active');
    }
  });

  /* ==========================================
     6. SCROLL REVEAL ANIMATIONS
     ========================================== */
  const revealElements = document.querySelectorAll('.reveal');

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        observer.unobserve(entry.target); // Trigger once
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  });

  revealElements.forEach(element => {
    revealObserver.observe(element);
  });

});
