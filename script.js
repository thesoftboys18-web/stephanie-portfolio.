document.addEventListener('DOMContentLoaded', () => {
  // 1. Set current year in footer
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // 2. Responsive Background Spotlight (tracks mouse & touch)
  const bgSpotlight = document.getElementById('bgSpotlight');
  const updateSpotlight = (x, y) => {
    if (!bgSpotlight) return;
    bgSpotlight.style.setProperty('--spot-x', `${x}px`);
    bgSpotlight.style.setProperty('--spot-y', `${y}px`);
  };

  window.addEventListener('mousemove', (e) => {
    updateSpotlight(e.clientX, e.clientY);
  }, { passive: true });

  window.addEventListener('touchmove', (e) => {
    if (e.touches && e.touches[0]) {
      updateSpotlight(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: true });

  // 3. Subtle Interactive Parallax on Hero Cutout
  const heroCard = document.getElementById('heroVisualCard');
  const jaggedCutout = document.getElementById('jaggedCutout');

  if (heroCard && jaggedCutout) {
    heroCard.addEventListener('mousemove', (e) => {
      const rect = heroCard.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / rect.width - 0.5;
      const relY = (e.clientY - rect.top) / rect.height - 0.5;
      jaggedCutout.style.transform = `translate3d(${relX * 16}px, ${relY * 14}px, 0) rotate(${relX * 3}deg)`;
    });

    heroCard.addEventListener('mouseleave', () => {
      jaggedCutout.style.transform = 'translate3d(0, 0, 0) rotate(0deg)';
    });
  }

  // 4. Scroll Reveal Observer
  const revealElements = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  revealElements.forEach((el) => revealObserver.observe(el));

  // 5. Mobile Navigation Toggle
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');

  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      navLinks.classList.toggle('open');
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => navLinks.classList.remove('open'));
    });
  }

  // 6. Catalog Category Filtering
  const filterButtons = document.querySelectorAll('.filter-btn');
  const itemCards = document.querySelectorAll('.item-card');

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      filterButtons.forEach((btn) => btn.classList.remove('active'));
      button.classList.add('active');

      const selectedCategory = button.getAttribute('data-filter');

      itemCards.forEach((card) => {
        const cardCategory = card.getAttribute('data-category');
        if (selectedCategory === 'all' || cardCategory === selectedCategory) {
          card.classList.remove('hidden');
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });

  // 7. One-Click Copy for Phone & Emails
  const copyButtons = document.querySelectorAll('.copy-btn');

  copyButtons.forEach((btn) => {
    btn.addEventListener('click', async () => {
      const textToCopy = btn.getAttribute('data-copy');
      try {
        await navigator.clipboard.writeText(textToCopy);
        const originalText = btn.textContent;
        btn.textContent = 'Copied!';
        setTimeout(() => {
          btn.textContent = originalText;
        }, 1800);
      } catch (err) {
        alert('Copied: ' + textToCopy);
      }
    });
  });

  // 8. Prefill Inquiry Form from Catalog Buttons
  const orderButtons = document.querySelectorAll('.btn-card-action');
  const inquiryTypeSelect = document.getElementById('inquiryType');
  const messageBox = document.getElementById('clientMessage');

  orderButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const itemTitle = btn.getAttribute('data-order');
      if (messageBox) {
        messageBox.value = `Hello Stephanie, I would like details on: ${itemTitle}. Please share pricing, availability, or next steps.`;
      }
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    });
  });

  // 9. Send Form directly to WhatsApp (09040319823 -> +2349040319823)
  const inquiryForm = document.getElementById('inquiryForm');

  if (inquiryForm) {
    inquiryForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = document.getElementById('clientName').value.trim();
      const type = inquiryTypeSelect.value;
      const message = messageBox.value.trim();

      const whatsappText = encodeURIComponent(
        `Hello Stephanie! My name is ${name}.\n` +
        `Inquiry Type: ${type}\n` +
        `Details: ${message}`
      );

      window.open(`https://wa.me/2349040319823?text=${whatsappText}`, '_blank');
    });
  }
});