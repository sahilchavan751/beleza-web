/* ==========================================================================
   BELLEZA LUXURY SALON — INTERACTIVE JAVASCRIPT
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  // ---------------------------------------------------------
  // 1. Data Store
  // ---------------------------------------------------------

  // Default Services
  let services = [
    { id: 'bespoke-cut', name: 'Bespoke Cut & Finish', category: 'cut', price: 120, duration: 75, description: 'Includes personalized styling consultation, sensory scalp massage, and custom finishing.' },
    { id: 'signature-balayage', name: 'Signature Balayage', category: 'color', price: 240, duration: 180, description: 'Hand-painted, sun-kissed dimension. A bespoke colour journey with our master colourists.' },
    { id: 'caviar-treatment', name: 'Caviar Revitalizing Treatment', category: 'treatment', price: 180, duration: 60, description: 'Deep-conditioning cell therapy to restore hair shaft elasticity, shine, and structural integrity.' },
    { id: 'editorial-styling', name: 'Editorial Styling', category: 'styling', price: 95, duration: 75, description: 'Blow-outs, updos, and event-ready glamour styled by our session stylists.' },
    { id: 'bridal-experience', name: 'Bridal Experience', category: 'styling', price: 480, duration: 180, description: 'A private suite, champagne service, and a stylist devoted to your wedding day vision.' },
    { id: 'scalp-ritual', name: 'Scalp Ritual', category: 'treatment', price: 70, duration: 45, description: 'A therapeutic detox and massage ritual to revive scalp health and hair density.' }
  ];

  // Stylists
  const stylists = [
    { id: 'marco', name: 'Marco Rossi', role: 'Founder & Master Stylist', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150&h=150' },
    { id: 'elena', name: 'Elena Vucci', role: 'Creative Color Director', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150&h=150' },
    { id: 'aria', name: 'Aria Moretti', role: 'Trichologist & Spa Leader', avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=150&h=150' }
  ];

  // Dummy bookings to seed system on first run
  const seedBookings = [
    { id: 'b-1', clientName: 'Gabriella Vance', clientEmail: 'gabriella@example.com', clientPhone: '+39 342 987654', serviceId: 'signature-balayage', stylistId: 'elena', date: '2026-06-28', time: '10:30 AM', notes: 'Prefers mild organic hair tones.', status: 'confirmed' },
    { id: 'b-2', clientName: 'Alexander D\'Angelo', clientEmail: 'alex@designmilano.it', clientPhone: '+39 335 129034', serviceId: 'bespoke-cut', stylistId: 'marco', date: '2026-06-28', time: '02:00 PM', notes: 'First appointment at salon.', status: 'pending' },
    { id: 'b-3', clientName: 'Sophia Lorenzi', clientEmail: 'sophia@lore.com', clientPhone: '+39 333 555667', serviceId: 'scalp-ritual', stylistId: 'aria', date: '2026-06-29', time: '09:00 AM', notes: 'Scalp micro-peeling treatment.', status: 'confirmed' },
    { id: 'b-4', clientName: 'Isabella Ross', clientEmail: 'isa.ross@fashion.com', clientPhone: '+44 7712 345678', serviceId: 'bridal-experience', stylistId: 'marco', date: '2026-06-30', time: '12:00 PM', notes: 'Bridal consultation and suite setup.', status: 'confirmed' },
    { id: 'b-5', clientName: 'Matteo Ghiberti', clientEmail: 'matteo.ghib@arch.it', clientPhone: '+39 392 481023', serviceId: 'editorial-styling', stylistId: 'elena', date: '2026-06-29', time: '05:00 PM', notes: 'Event presentation styling.', status: 'completed' },
    { id: 'b-6', clientName: 'Carla Bruni', clientEmail: 'carla@model.fr', clientPhone: '+33 6 1234 5678', serviceId: 'caviar-treatment', stylistId: 'aria', date: '2026-06-27', time: '03:30 PM', notes: 'Deep conditioning cell therapy.', status: 'completed' }
  ];

  // Load from local storage or set defaults
  if (!localStorage.getItem('belleza_services')) {
    localStorage.setItem('belleza_services', JSON.stringify(services));
  } else {
    services = JSON.parse(localStorage.getItem('belleza_services'));
  }

  let bookings = [];
  const loadBookings = () => {
    const stored = localStorage.getItem('belleza_bookings');
    if (!stored) {
      localStorage.setItem('belleza_bookings', JSON.stringify(seedBookings));
      bookings = [...seedBookings];
    } else {
      bookings = JSON.parse(stored);
    }
  };
  loadBookings();

  // ---------------------------------------------------------
  // 2. Global UI Navigation & Scroll Listeners
  // ---------------------------------------------------------
  const header = document.getElementById('site-header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  // Mobile navigation drawer toggle
  const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
  const mainNav = document.querySelector('.main-nav');

  if (mobileMenuToggle && mainNav) {
    mobileMenuToggle.addEventListener('click', () => {
      mobileMenuToggle.classList.toggle('active');
      mainNav.classList.toggle('active');
    });

    // Close mobile nav on link click
    mainNav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mobileMenuToggle.classList.remove('active');
        mainNav.classList.remove('active');
      });
    });
  }

  // ---------------------------------------------------------
  // 3. Booking Wizard State & Controllers
  // ---------------------------------------------------------
  let wizardState = {
    currentStep: 1,
    selectedService: null,
    selectedStylist: null,
    selectedDate: null,
    selectedTime: null
  };

  const bookingModal = document.getElementById('booking-modal');
  const bookNowBtns = [
    document.getElementById('book-now-btn'),
    document.getElementById('hero-reserve-btn'),
    document.getElementById('showcase-book-btn')
  ].filter(Boolean);

  const closeBookingBtn = document.getElementById('close-booking-btn');
  const closeSuccessBtn = document.getElementById('close-booking-success-btn');

  // Open modal triggers
  bookNowBtns.forEach(btn => {
    btn.addEventListener('click', () => openBookingWizard());
  });

  // Quick select book buttons on service cards
  document.addEventListener('click', (e) => {
    if (e.target.classList.contains('card-book-btn')) {
      const sId = e.target.getAttribute('data-service-id');
      const found = services.find(s => s.id === sId);
      openBookingWizard(found);
    }
  });

  closeBookingBtn.addEventListener('click', () => closeBookingWizard());
  closeSuccessBtn.addEventListener('click', () => closeBookingWizard());

  const openBookingWizard = (preselectedService = null) => {
    wizardState = {
      currentStep: 1,
      selectedService: preselectedService,
      selectedStylist: null,
      selectedDate: null,
      selectedTime: null
    };
    bookingModal.classList.add('active');
    renderStep(1);
  };

  const closeBookingWizard = () => {
    bookingModal.classList.remove('active');
  };

  // Nav buttons
  const prevBtn = document.getElementById('wizard-prev-btn');
  const nextBtn = document.getElementById('wizard-next-btn');

  prevBtn.addEventListener('click', () => {
    if (wizardState.currentStep > 1) {
      wizardState.currentStep--;
      renderStep(wizardState.currentStep);
    }
  });

  nextBtn.addEventListener('click', () => {
    if (wizardState.currentStep < 4 && isStepValid(wizardState.currentStep)) {
      wizardState.currentStep++;
      renderStep(wizardState.currentStep);
    }
  });

  const isStepValid = (step) => {
    switch (step) {
      case 1: return wizardState.selectedService !== null;
      case 2: return wizardState.selectedStylist !== null;
      case 3: return wizardState.selectedDate !== null && wizardState.selectedTime !== null;
      default: return true;
    }
  };

  // Render logic for each step
  const renderStep = (step) => {
    // Toggle progress classes
    document.querySelectorAll('.step-dot').forEach((dot, idx) => {
      const dotStep = idx + 1;
      dot.classList.remove('active', 'completed');
      if (dotStep === step) {
        dot.classList.add('active');
      } else if (dotStep < step) {
        dot.classList.add('completed');
      }
    });

    // Update Progress Bar width
    const progressWidths = { 1: '25%', 2: '50%', 3: '75%', 4: '100%', 5: '100%' };
    document.getElementById('wizard-progress-bar').style.width = progressWidths[step];

    // Toggle panels
    document.querySelectorAll('.wizard-step-panel').forEach(panel => {
      panel.classList.remove('active');
      if (parseInt(panel.getAttribute('data-step')) === step) {
        panel.classList.add('active');
      }
    });

    // Handle button states
    const footerActions = document.getElementById('wizard-navigation-actions');
    if (step === 5) {
      footerActions.style.display = 'none';
      renderSuccessScreen();
      return;
    } else {
      footerActions.style.display = 'flex';
    }

    prevBtn.style.visibility = step === 1 ? 'hidden' : 'visible';
    nextBtn.disabled = !isStepValid(step);

    // Set next button text
    if (step === 4) {
      nextBtn.style.display = 'none'; // Step 4 uses form submit instead
    } else {
      nextBtn.style.display = 'block';
      nextBtn.textContent = 'CONTINUE';
    }

    // Step dynamic contents
    if (step === 1) renderStep1();
    if (step === 2) renderStep2();
    if (step === 3) renderStep3();
    if (step === 4) renderStep4();
  };

  // STEP 1 RENDER (Services)
  const renderStep1 = () => {
    const list = document.getElementById('booking-services-list');
    list.innerHTML = '';

    // Get active filter
    const activeTab = document.querySelector('.service-category-tabs .tab-btn.active');
    const category = activeTab ? activeTab.getAttribute('data-category') : 'all';

    const filtered = services.filter(s => category === 'all' || s.category === category);

    filtered.forEach(service => {
      const isSelected = wizardState.selectedService?.id === service.id;
      const item = document.createElement('div');
      item.className = `booking-service-item ${isSelected ? 'selected' : ''}`;
      item.innerHTML = `
        <div class="booking-service-info">
          <h4>${service.name}</h4>
          <p>${service.description}</p>
        </div>
        <div class="booking-service-meta">
          <span>€${service.price}</span>
          <span>${service.duration} MIN</span>
        </div>
      `;
      item.addEventListener('click', () => {
        wizardState.selectedService = service;
        document.querySelectorAll('.booking-service-item').forEach(i => i.classList.remove('selected'));
        item.classList.add('selected');
        nextBtn.disabled = false;

        // Autoprogression feel
        setTimeout(() => {
          wizardState.currentStep = 2;
          renderStep(2);
        }, 300);
      });
      list.appendChild(item);
    });
  };

  // Category filter click triggers
  document.querySelectorAll('.service-category-tabs .tab-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      document.querySelectorAll('.service-category-tabs .tab-btn').forEach(b => b.classList.remove('active'));
      e.target.classList.add('active');
      renderStep1();
    });
  });

  // STEP 2 RENDER (Stylists)
  const renderStep2 = () => {
    const list = document.getElementById('booking-stylists-list');
    list.innerHTML = '';

    stylists.forEach(sty => {
      const isSelected = wizardState.selectedStylist?.id === sty.id;
      const card = document.createElement('div');
      card.className = `stylist-booking-card ${isSelected ? 'selected' : ''}`;
      card.innerHTML = `
        <div class="stylist-avatar">
          <img src="${sty.avatar}" alt="${sty.name}">
        </div>
        <h4>${sty.name}</h4>
        <p>${sty.role}</p>
      `;
      card.addEventListener('click', () => {
        wizardState.selectedStylist = sty;
        document.querySelectorAll('.stylist-booking-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        nextBtn.disabled = false;

        // Autoprogression feel
        setTimeout(() => {
          wizardState.currentStep = 3;
          renderStep(3);
        }, 350);
      });
      list.appendChild(card);
    });
  };

  // STEP 3 RENDER (Calendar & Time Slots)
  let currentCalDate = new Date(2026, 5, 1); // Seed calendar around June 2026

  const renderStep3 = () => {
    renderCalendar();
    renderTimeSlots();
  };

  const renderCalendar = () => {
    const monthYear = document.getElementById('calendar-month-year');
    const grid = document.getElementById('calendar-days-grid');
    grid.innerHTML = '';

    const year = currentCalDate.getFullYear();
    const month = currentCalDate.getMonth();

    // Set Header label e.g. "June 2026"
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    monthYear.textContent = `${months[month]} ${year}`;

    // Get first day of month and total days
    const firstDayIndex = new Date(year, month, 1).getDay();
    const lastDay = new Date(year, month + 1, 0).getDate();

    // Fill blank initial cells
    for (let i = 0; i < firstDayIndex; i++) {
      const emptyCell = document.createElement('div');
      emptyCell.className = 'calendar-day empty';
      grid.appendChild(emptyCell);
    }

    // Fill days
    for (let day = 1; day <= lastDay; day++) {
      const cell = document.createElement('div');
      cell.className = 'calendar-day';
      cell.textContent = day;

      const dateString = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

      // Highlight selected
      if (wizardState.selectedDate === dateString) {
        cell.classList.add('selected');
      }

      // Basic styling for past days (simulate relative to June 27, 2026)
      const thisDate = new Date(year, month, day);
      const today = new Date(2026, 5, 27);
      if (thisDate < today) {
        cell.classList.add('disabled');
      }

      cell.addEventListener('click', () => {
        if (cell.classList.contains('disabled')) return;
        wizardState.selectedDate = dateString;
        document.querySelectorAll('.calendar-day').forEach(c => c.classList.remove('selected'));
        cell.classList.add('selected');

        // Refresh slots and validation
        renderTimeSlots();
        updateStep3Status();
      });

      grid.appendChild(cell);
    }
  };

  // Calendar prev/next month
  document.getElementById('prev-month').addEventListener('click', () => {
    currentCalDate.setMonth(currentCalDate.getMonth() - 1);
    renderCalendar();
  });
  document.getElementById('next-month').addEventListener('click', () => {
    currentCalDate.setMonth(currentCalDate.getMonth() + 1);
    renderCalendar();
  });

  const slots = ["09:00 AM", "10:30 AM", "12:00 PM", "01:30 PM", "03:00 PM", "04:30 PM", "06:00 PM", "07:30 PM"];

  const renderTimeSlots = () => {
    const container = document.getElementById('time-slots-grid');
    container.innerHTML = '';

    if (!wizardState.selectedDate) {
      container.innerHTML = '<div style="grid-column: 1/-1; text-align: center; color: var(--text-muted); font-size: 0.8rem; padding: 20px;">Please select a date first</div>';
      return;
    }

    slots.forEach(slot => {
      // Simulate partial stylist bookings
      const isTaken = bookings.some(b => b.date === wizardState.selectedDate && b.time === slot && b.stylistId === wizardState.selectedStylist?.id && b.status !== 'cancelled');
      const isSelected = wizardState.selectedTime === slot;

      const btn = document.createElement('button');
      btn.className = `time-slot-btn ${isSelected ? 'selected' : ''}`;
      btn.textContent = slot;

      if (isTaken) {
        btn.disabled = true;
        btn.style.opacity = '0.2';
        btn.style.cursor = 'not-allowed';
      }

      btn.addEventListener('click', () => {
        wizardState.selectedTime = slot;
        document.querySelectorAll('.time-slot-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        updateStep3Status();
      });

      container.appendChild(btn);
    });
  };

  const updateStep3Status = () => {
    nextBtn.disabled = !isStepValid(3);
  };

  // STEP 4 RENDER (Summary)
  const renderStep4 = () => {
    const summary = document.getElementById('booking-summary-box');

    // Formatting date
    const dateParts = wizardState.selectedDate.split('-');
    const formattedDate = new Date(dateParts[0], dateParts[1] - 1, dateParts[2]).toLocaleDateString('en-US', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });

    summary.innerHTML = `
      <h4 class="summary-title">Milano Atelier Reservation</h4>
      <div class="summary-rows">
        <div class="summary-row">
          <span class="summary-label">Service</span>
          <span class="summary-val">${wizardState.selectedService.name}</span>
        </div>
        <div class="summary-row">
          <span class="summary-label">Stylist Practitioner</span>
          <span class="summary-val">${wizardState.selectedStylist.name}</span>
        </div>
        <div class="summary-row">
          <span class="summary-label">Scheduled Date</span>
          <span class="summary-val">${formattedDate}</span>
        </div>
        <div class="summary-row">
          <span class="summary-label">Time Window</span>
          <span class="summary-val">${wizardState.selectedTime}</span>
        </div>
        <div class="summary-row" style="margin-top: 10px; padding-top: 10px; border-top: 1px solid rgba(197,168,128,0.2);">
          <span class="summary-label" style="font-weight: 500;">Service Cost</span>
          <span class="summary-val" style="color: var(--accent-gold-dark); font-weight: 600;">€${wizardState.selectedService.price}</span>
        </div>
      </div>
    `;
  };

  // Step 4 Form Submission
  const bookingForm = document.getElementById('booking-details-form');
  bookingForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const clientName = document.getElementById('client-name').value;
    const clientEmail = document.getElementById('client-email').value;
    const clientPhone = document.getElementById('client-phone').value;
    const clientNotes = document.getElementById('client-notes').value;

    const newBooking = {
      id: 'b-' + Date.now(),
      clientName,
      clientEmail,
      clientPhone,
      serviceId: wizardState.selectedService.id,
      stylistId: wizardState.selectedStylist.id,
      date: wizardState.selectedDate,
      time: wizardState.selectedTime,
      notes: clientNotes,
      status: 'pending'
    };

    // Save
    bookings.push(newBooking);
    localStorage.setItem('belleza_bookings', JSON.stringify(bookings));

    // Clear Form inputs
    bookingForm.reset();

    // Advance to Step 5 (success screen)
    wizardState.currentStep = 5;
    renderStep(5);

    // Sync table in admin if rendered
    renderAdminBookings();
    renderAnalytics();
  });

  // SUCCESS RENDER
  const renderSuccessScreen = () => {
    const box = document.getElementById('success-details-card');
    const dateParts = wizardState.selectedDate.split('-');
    const formattedDate = new Date(dateParts[0], dateParts[1] - 1, dateParts[2]).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric'
    });

    box.innerHTML = `
      <div style="display:flex; justify-content:space-between; margin-bottom:10px; font-size:0.8rem; border-bottom:1px solid var(--border-color); padding-bottom:10px;">
        <span><strong>${wizardState.selectedService.name}</strong></span>
        <span>€${wizardState.selectedService.price}</span>
      </div>
      <div style="font-size:0.75rem; color:var(--text-secondary); line-height:1.6;">
        <p><strong>Practitioner:</strong> ${wizardState.selectedStylist.name}</p>
        <p><strong>Time:</strong> ${formattedDate} at ${wizardState.selectedTime}</p>
      </div>
    `;
  };

  // ---------------------------------------------------------
  // 4. Admin Dashboard Module & Controllers
  // ---------------------------------------------------------
  const adminModal = document.getElementById('admin-modal');
  const openAdminBtn = document.getElementById('open-admin-btn');
  const closeAdminBtn = document.getElementById('close-admin-btn');
  const seedBookingsBtn = document.getElementById('seed-bookings-btn');

  openAdminBtn.addEventListener('click', (e) => {
    e.preventDefault();
    adminModal.classList.add('active');
    renderAdminBookings();
    renderAnalytics();
    renderAdminServices();
  });

  closeAdminBtn.addEventListener('click', () => {
    adminModal.classList.remove('active');
  });

  seedBookingsBtn.addEventListener('click', () => {
    if (confirm('Are you sure you want to reset and seed the demo data? Any bookings made will be overwritten.')) {
      localStorage.setItem('belleza_bookings', JSON.stringify(seedBookings));
      bookings = [...seedBookings];
      renderAdminBookings();
      renderAnalytics();
    }
  });

  // Admin tab switching
  document.querySelectorAll('.admin-sidebar .sidebar-tab').forEach(tab => {
    tab.addEventListener('click', (e) => {
      document.querySelectorAll('.admin-sidebar .sidebar-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.admin-tab-panel').forEach(p => p.classList.remove('active'));

      const tabName = tab.getAttribute('data-tab');
      tab.classList.add('active');

      const targetPanel = document.getElementById(`tab-${tabName}`);
      if (targetPanel) {
        targetPanel.classList.add('active');
      }

      // Quick triggers when entering panel
      if (tabName === 'analytics') {
        renderAnalytics();
      }
    });
  });

  // RENDER ADMIN APPOINTMENTS
  const renderAdminBookings = () => {
    const tbody = document.getElementById('admin-bookings-table-body');
    tbody.innerHTML = '';

    const searchQuery = document.getElementById('bookings-search').value.toLowerCase();
    const statusVal = document.getElementById('status-filter').value;

    const filtered = bookings.filter(b => {
      const s = services.find(x => x.id === b.serviceId)?.name || 'Unknown Service';
      const st = stylists.find(y => y.id === b.stylistId)?.name || 'Unknown Stylist';

      const matchesSearch = b.clientName.toLowerCase().includes(searchQuery) ||
        b.clientEmail.toLowerCase().includes(searchQuery) ||
        s.toLowerCase().includes(searchQuery) ||
        st.toLowerCase().includes(searchQuery);

      const matchesStatus = statusVal === 'all' || b.status === statusVal;

      return matchesSearch && matchesStatus;
    });

    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted); padding: 40px 0;">No appointments matching active search filters.</td></tr>`;
      return;
    }

    // Sort: most recent date descending (newest bookings or closest date)
    filtered.sort((a, b) => b.date.localeCompare(a.date));

    filtered.forEach(b => {
      const s = services.find(x => x.id === b.serviceId) || { name: 'Unknown', price: 0 };
      const st = stylists.find(y => y.id === b.stylistId) || { name: 'Unknown' };

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>
          <div class="client-cell">
            <span>${b.clientName}</span>
            <span>${b.clientEmail} | ${b.clientPhone}</span>
            ${b.notes ? `<span style="font-size:0.7rem; color:var(--accent-gold); margin-top:4px;">* Note: ${b.notes}</span>` : ''}
          </div>
        </td>
        <td>
          <div style="font-weight:500;">${s.name}</div>
          <div style="color:var(--text-muted); font-size:0.75rem;">€${s.price}</div>
        </td>
        <td>
          <div>${b.date}</div>
          <div style="color:var(--text-muted); font-size:0.75rem;">${b.time}</div>
        </td>
        <td>${st.name}</td>
        <td>
          <span class="badge badge-${b.status}">${b.status}</span>
        </td>
        <td>
          <div class="actions-cell">
            ${b.status === 'pending' ? `<button class="btn btn-outline btn-sm btn-approve" data-id="${b.id}" style="color:#2ECC71; border-color:rgba(46,204,113,0.3);">Approve</button>` : ''}
            ${b.status === 'confirmed' ? `<button class="btn btn-outline btn-sm btn-complete" data-id="${b.id}" style="color:#3498DB; border-color:rgba(52,152,219,0.3);">Complete</button>` : ''}
            ${b.status !== 'cancelled' && b.status !== 'completed' ? `<button class="btn btn-outline btn-sm btn-cancel" data-id="${b.id}" style="color:#E74C3C; border-color:rgba(231,76,60,0.3);">Cancel</button>` : ''}
            <button class="btn btn-outline btn-sm btn-delete" data-id="${b.id}" style="padding: 8px 10px; color:var(--text-muted);"><i class="fa fa-trash"></i></button>
          </div>
        </td>
      `;
      tbody.appendChild(tr);
    });
  };

  // Appointment table search/filter triggers
  document.getElementById('bookings-search').addEventListener('input', renderAdminBookings);
  document.getElementById('status-filter').addEventListener('change', renderAdminBookings);

  // Table action clicks
  document.getElementById('admin-bookings-table-body').addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;

    const bId = btn.getAttribute('data-id');
    const bookingIdx = bookings.findIndex(x => x.id === bId);
    if (bookingIdx === -1) return;

    if (btn.classList.contains('btn-approve')) {
      bookings[bookingIdx].status = 'confirmed';
    } else if (btn.classList.contains('btn-complete')) {
      bookings[bookingIdx].status = 'completed';
    } else if (btn.classList.contains('btn-cancel')) {
      bookings[bookingIdx].status = 'cancelled';
    } else if (btn.classList.contains('btn-delete')) {
      if (confirm('Delete booking log completely? This cannot be undone.')) {
        bookings.splice(bookingIdx, 1);
      }
    }

    localStorage.setItem('belleza_bookings', JSON.stringify(bookings));
    renderAdminBookings();
    renderAnalytics();
  });

  // RENDER ADMIN ANALYTICS CARD & BAR CHARTS
  const renderAnalytics = () => {
    // 1. Core metric cards calculation
    const totalCount = bookings.length;
    const completedOrConfirmed = bookings.filter(b => b.status === 'confirmed' || b.status === 'completed');

    // Total Revenue calculation from prices of matching services
    const totalRevenue = completedOrConfirmed.reduce((sum, b) => {
      const price = services.find(s => s.id === b.serviceId)?.price || 0;
      return sum + price;
    }, 0);

    const avgTicket = completedOrConfirmed.length > 0 ? Math.round(totalRevenue / completedOrConfirmed.length) : 0;

    // Set widget DOM texts
    document.getElementById('metric-total-bookings').textContent = totalCount;
    document.getElementById('metric-total-revenue').textContent = `€${totalRevenue.toLocaleString()}`;
    document.getElementById('metric-avg-value').textContent = `€${avgTicket}`;

    // Occupancy estimation (simple formula based on confirmed bookings)
    const occupancyRate = totalCount > 0 ? Math.min(100, Math.round((completedOrConfirmed.length / totalCount) * 100)) : 0;
    document.getElementById('metric-occupancy').textContent = `${occupancyRate}%`;

    // 2. Bar charts details calculation
    // A. Service Popularity chart
    const serviceCounts = {};
    services.forEach(s => serviceCounts[s.id] = 0);
    bookings.forEach(b => {
      if (serviceCounts[b.serviceId] !== undefined) {
        serviceCounts[b.serviceId]++;
      }
    });

    const sChart = document.getElementById('analytics-services-chart');
    sChart.innerHTML = '';

    const maxServiceCount = Math.max(...Object.values(serviceCounts), 1);

    Object.entries(serviceCounts).forEach(([sId, count]) => {
      const serviceName = services.find(x => x.id === sId)?.name || sId;
      const pct = (count / maxServiceCount) * 100;

      const row = document.createElement('div');
      row.className = 'chart-row';
      row.innerHTML = `
        <span class="chart-label" title="${serviceName}">${serviceName}</span>
        <div class="chart-bar-wrapper">
          <div class="chart-bar" style="width: 0%;"></div>
        </div>
        <span class="chart-value">${count}</span>
      `;
      sChart.appendChild(row);

      // Animate growth
      setTimeout(() => {
        row.querySelector('.chart-bar').style.width = `${pct}%`;
      }, 50);
    });

    // B. Stylist volumes chart
    const stylistCounts = {};
    stylists.forEach(s => stylistCounts[s.id] = 0);
    bookings.forEach(b => {
      if (stylistCounts[b.stylistId] !== undefined) {
        stylistCounts[b.stylistId]++;
      }
    });

    const stChart = document.getElementById('analytics-stylists-chart');
    stChart.innerHTML = '';

    const maxStylistCount = Math.max(...Object.values(stylistCounts), 1);

    Object.entries(stylistCounts).forEach(([stId, count]) => {
      const stylistName = stylists.find(x => x.id === stId)?.name || stId;
      const pct = (count / maxStylistCount) * 100;

      const row = document.createElement('div');
      row.className = 'chart-row';
      row.innerHTML = `
        <span class="chart-label">${stylistName}</span>
        <div class="chart-bar-wrapper">
          <div class="chart-bar" style="width: 0%;"></div>
        </div>
        <span class="chart-value">${count}</span>
      `;
      stChart.appendChild(row);

      // Animate growth
      setTimeout(() => {
        row.querySelector('.chart-bar').style.width = `${pct}%`;
      }, 50);
    });
  };

  // SERVICES DIRECTORY ADMIN TAB
  const renderAdminServices = () => {
    const list = document.getElementById('admin-services-list');
    list.innerHTML = '';

    services.forEach(s => {
      const row = document.createElement('div');
      row.className = 'admin-service-row';
      row.innerHTML = `
        <div>
          <h4>${s.name}</h4>
          <p>${s.description}</p>
          <div style="font-size:0.75rem; color:var(--accent-gold); margin-top:5px; text-transform:uppercase;">
            Category: ${s.category} &nbsp;|&nbsp; Price: €${s.price} &nbsp;|&nbsp; Duration: ${s.duration} MIN
          </div>
        </div>
        <div>
          <button class="btn btn-outline btn-sm admin-btn-delete-service" data-id="${s.id}" style="color:#E74C3C; border-color:rgba(231,76,60,0.3);">Remove</button>
        </div>
      `;
      list.appendChild(row);
    });
  };

  // Add Service Form
  document.getElementById('add-service-btn').addEventListener('click', () => {
    const name = prompt('Enter service name:');
    if (!name) return;
    const category = prompt('Enter category (cut, color, treatment, styling):', 'cut');
    if (!category) return;
    const price = parseInt(prompt('Enter price in Euros:', '100'));
    if (isNaN(price)) return;
    const duration = parseInt(prompt('Enter duration in minutes:', '60'));
    if (isNaN(duration)) return;
    const description = prompt('Enter service description:', 'Luxury custom hair service.');

    const newService = {
      id: name.toLowerCase().replace(/[^a-z0-9]/g, '-'),
      name,
      category,
      price,
      duration,
      description: description || 'Specialized hair service'
    };

    services.push(newService);
    localStorage.setItem('belleza_services', JSON.stringify(services));

    renderAdminServices();
    renderStep1(); // Sync with booking select screen
  });

  // Remove Service
  document.getElementById('admin-services-list').addEventListener('click', (e) => {
    if (e.target.classList.contains('admin-btn-delete-service')) {
      const sId = e.target.getAttribute('data-id');
      if (confirm('Are you sure you want to delete this service listing?')) {
        services = services.filter(x => x.id !== sId);
        localStorage.setItem('belleza_services', JSON.stringify(services));
        renderAdminServices();
        renderStep1();
      }
    }
  });

  // ---------------------------------------------------------
  // 5. Contact Form / Newsletter Subscribe handler
  // ---------------------------------------------------------
  const newsletterForm = document.getElementById('newsletter-form');
  const subscribeMsg = document.getElementById('subscribe-msg');

  if (newsletterForm && subscribeMsg) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      subscribeMsg.textContent = 'Verifying membership...';

      setTimeout(() => {
        subscribeMsg.textContent = 'Welcome. Your private membership invite has been sent.';
        newsletterForm.reset();
      }, 1000);
    });
  }

});
