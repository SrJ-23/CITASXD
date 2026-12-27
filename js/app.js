/**
 * Controlador principal de la invitación interactiva — Salida del 29 de diciembre de 2026.
 * Mantiene el estado entre pantallas (y en sessionStorage), gestiona la navegación,
 * las validaciones y la exportación al calendario.
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'salida_29_dic_2026_state_v2';

  const state = {
    currentScreen: 'welcome',
    selectedPlanId: null,
    customProposal: '',
    guestEmail: '',
    meetingTime: '16:00',
    comments: '',
    isConfirmed: false
  };

  // Referencias del DOM
  const screens = {
    welcome: document.getElementById('screen-welcome'),
    options: document.getElementById('screen-options'),
    form: document.getElementById('screen-form'),
    confirm: document.getElementById('screen-confirm')
  };

  const stepPills = Array.from(document.querySelectorAll('.step-pill'));
  const plansGrid = document.getElementById('plans-grid');

  // Elementos del formulario
  const rsvpForm = document.getElementById('rsvp-form');
  const chosenRecap = document.getElementById('chosen-recap');
  const guestEmailInput = document.getElementById('guest-email');
  const meetingTimeInput = document.getElementById('meeting-time');
  const commentsInput = document.getElementById('guest-comments');
  const timeChips = Array.from(document.querySelectorAll('.time-chip'));

  // Elementos de confirmación
  const confirmTitle = document.getElementById('confirm-title');
  const confirmQuip = document.getElementById('confirm-quip');
  const summaryPlanImg = document.getElementById('summary-plan-img');
  const summaryPlanLevel = document.getElementById('summary-plan-level');
  const summaryPlanTitle = document.getElementById('summary-plan-title');
  const summaryPlanDesc = document.getElementById('summary-plan-desc');
  const summaryProposalBox = document.getElementById('summary-proposal-box');
  const summaryProposalText = document.getElementById('summary-proposal-text');
  const summaryTime = document.getElementById('summary-time');
  const summaryEmail = document.getElementById('summary-email');
  const summaryCommentsWrap = document.getElementById('summary-comments-wrap');
  const summaryComments = document.getElementById('summary-comments');
  const googleCalendarBtn = document.getElementById('google-calendar-btn');
  const downloadIcsBtn = document.getElementById('download-ics-btn');
  const notifyStatusBox = document.getElementById('notify-status');
  const notifyStatusText = document.getElementById('notify-status-text');
  const notifyRetryBtn = document.getElementById('notify-retry-btn');

  let isSendingNotification = false;

  // --- Helpers de estado y persistencia ---
  function getPlanById(planId) {
    return window.INVITE_PLANS.find((plan) => plan.id === planId) || null;
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  function saveState() {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // Si sessionStorage no está disponible, el estado igualmente persiste en memoria
    }
  }

  function loadState() {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (!saved) return;
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed === 'object') {
        Object.assign(state, parsed);
        if (!screens[state.currentScreen]) {
          state.currentScreen = 'welcome';
        }
        if (state.currentScreen === 'form' && !getPlanById(state.selectedPlanId)) {
          state.currentScreen = 'options';
        }
        if (state.currentScreen === 'confirm' && (!state.isConfirmed || !getPlanById(state.selectedPlanId))) {
          state.currentScreen = getPlanById(state.selectedPlanId) ? 'form' : 'welcome';
        }
      }
    } catch (_) {
      // Ignora estado corrupto
    }
  }

  // --- Renderizado de las 4 tarjetas de opciones ---
  function renderPlanCards() {
    plansGrid.innerHTML = '';

    window.INVITE_PLANS.forEach((plan) => {
      const card = document.createElement('article');
      card.className = 'plan-card';
      card.dataset.planId = plan.id;
      card.setAttribute('role', 'listitem');

      if (state.selectedPlanId === plan.id) {
        card.classList.add('is-selected');
      }

      const bulletsHtml = plan.bullets
        .map(
          (item) =>
            `<li data-icon="${item.icon}" class="${item.isWarning ? 'is-warning' : ''}">${item.text}</li>`
        )
        .join('');

      const customFieldHtml = plan.isCustom
        ? `
          <div class="surprise-input-wrap">
            <label class="surprise-input-label" for="card-custom-proposal">
              Escribe aquí tu propuesta:
            </label>
            <textarea
              id="card-custom-proposal"
              class="field-input field-textarea"
              rows="2"
              placeholder="Ej: Café con gatos, museo curioso, helados infinitos o conquista mundial..."
            ></textarea>
            <p class="field-error" id="error-card-proposal" role="alert"></p>
          </div>
        `
        : '';

      card.innerHTML = `
        <div class="plan-card__media">
          <img class="plan-card__img" src="${plan.image}" alt="${plan.imageAlt}" loading="eager" />
          <span class="plan-card__letter" aria-hidden="true">${plan.letter}</span>
          <span class="plan-card__picked-stamp">¡ELEGIDO! ✨</span>
        </div>
        <div class="plan-card__body">
          <span class="adventure-tag ${plan.adventureClass}">${plan.adventureLevel}</span>
          <h3 class="plan-card__title">${plan.letter}. ${plan.title}</h3>
          <ul class="plan-card__bullets">${bulletsHtml}</ul>
          ${customFieldHtml}
          <button type="button" class="btn btn--primary plan-card__cta" data-select-plan="${plan.id}">
            <span>${plan.ctaLabel}</span>
            <span class="btn__arrow" aria-hidden="true">→</span>
          </button>
        </div>
      `;

      plansGrid.appendChild(card);
    });

    const cardProposalInput = document.getElementById('card-custom-proposal');
    const cardProposalError = document.getElementById('error-card-proposal');
    if (cardProposalInput) {
      cardProposalInput.value = state.customProposal;
      cardProposalInput.addEventListener('input', (e) => {
        state.customProposal = e.target.value;
        if (state.customProposal.trim()) {
          cardProposalInput.classList.remove('is-invalid');
          cardProposalError.textContent = '';
        }
        saveState();
      });
    }

    plansGrid.querySelectorAll('[data-select-plan]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const planId = btn.dataset.selectPlan;
        handleSelectPlan(planId, btn);
      });
    });
  }

  function handleSelectPlan(planId, triggerBtn) {
    const plan = getPlanById(planId);
    if (!plan) return;

    if (plan.isCustom) {
      const cardProposalInput = document.getElementById('card-custom-proposal');
      const cardProposalError = document.getElementById('error-card-proposal');
      const text = (cardProposalInput ? cardProposalInput.value : state.customProposal).trim();

      if (!text) {
        if (cardProposalInput && cardProposalError) {
          cardProposalInput.classList.add('is-invalid');
          cardProposalError.textContent = '¡No nos dejes con la intriga! Escribe primero tu propuesta sorpresa.';
          cardProposalInput.focus();
          triggerShake(cardProposalInput);
        }
        return;
      }

      state.customProposal = text;
      if (cardProposalInput && cardProposalError) {
        cardProposalInput.classList.remove('is-invalid');
        cardProposalError.textContent = '';
      }
    }

    state.selectedPlanId = plan.id;
    saveState();

    plansGrid.querySelectorAll('.plan-card').forEach((card) => {
      const isMatch = card.dataset.planId === plan.id;
      card.classList.toggle('is-selected', isMatch);
      card.classList.remove('is-just-picked');
      if (isMatch) {
        void card.offsetWidth;
        card.classList.add('is-just-picked');
      }
    });

    if (triggerBtn && window.ConfettiFX) {
      const rect = triggerBtn.getBoundingClientRect();
      window.ConfettiFX.burst(rect.left + rect.width / 2, rect.top + rect.height / 2, 34);
    }

    setTimeout(() => {
      populateFormForSelectedPlan();
      navigateTo('form');
    }, 360);
  }

  // --- Navegación entre pantallas ---
  function navigateTo(targetScreen) {
    if (!screens[targetScreen]) return;

    if (targetScreen === 'form' && !getPlanById(state.selectedPlanId)) {
      targetScreen = 'options';
    }
    if (targetScreen === 'confirm' && (!state.isConfirmed || !getPlanById(state.selectedPlanId))) {
      targetScreen = getPlanById(state.selectedPlanId) ? 'form' : 'options';
    }

    state.currentScreen = targetScreen;
    saveState();

    Object.entries(screens).forEach(([key, el]) => {
      const active = key === targetScreen;
      el.hidden = !active;
      el.classList.toggle('is-active', active);
    });

    if (targetScreen === 'options') {
      syncCardSelectionState();
    } else if (targetScreen === 'form') {
      populateFormForSelectedPlan();
    } else if (targetScreen === 'confirm') {
      renderConfirmationScreen();
    }

    updateStepPills();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function syncCardSelectionState() {
    plansGrid.querySelectorAll('.plan-card').forEach((card) => {
      card.classList.toggle('is-selected', card.dataset.planId === state.selectedPlanId);
    });
    const cardProposalInput = document.getElementById('card-custom-proposal');
    if (cardProposalInput) {
      cardProposalInput.value = state.customProposal;
    }
  }

  function updateStepPills() {
    const order = ['welcome', 'options', 'form', 'confirm'];
    const currentIndex = order.indexOf(state.currentScreen);
    const hasPlan = Boolean(getPlanById(state.selectedPlanId));

    stepPills.forEach((pill) => {
      const target = pill.dataset.stepTarget;
      const targetIndex = order.indexOf(target);

      pill.classList.toggle('is-active', target === state.currentScreen);
      pill.classList.toggle('is-completed', targetIndex < currentIndex);

      if (target === 'form') {
        pill.disabled = !hasPlan;
      } else if (target === 'confirm') {
        pill.disabled = !(hasPlan && state.isConfirmed);
      } else {
        pill.disabled = false;
      }
    });
  }

  // --- Pantalla 3: Formulario ---
  function populateFormForSelectedPlan() {
    const plan = getPlanById(state.selectedPlanId);
    if (!plan) return;

    const quipText =
      plan.isCustom && state.customProposal.trim()
        ? `Tu propuesta: “${escapeHtml(state.customProposal.trim())}”`
        : plan.recapQuip;

    chosenRecap.innerHTML = `
      <img class="chosen-recap__img" src="${plan.image}" alt="${plan.imageAlt}" />
      <div class="chosen-recap__meta">
        <span class="chosen-recap__kicker">Plan seleccionado · Opción ${plan.letter}</span>
        <h3 class="chosen-recap__title">${plan.title}</h3>
        <p class="chosen-recap__quip">${quipText}</p>
      </div>
    `;

    // Restaurar datos preservados
    guestEmailInput.value = state.guestEmail;
    meetingTimeInput.value = state.meetingTime;
    commentsInput.value = state.comments;

    syncTimeChips();
  }

  function syncTimeChips() {
    timeChips.forEach((chip) => {
      chip.classList.toggle('is-selected', chip.dataset.time === state.meetingTime);
    });
  }

  // --- Validación amigable ---
  function setFieldError(inputEl, errorId, message) {
    const errorEl = document.getElementById(errorId);
    if (!inputEl || !errorEl) return;

    if (message) {
      inputEl.classList.add('is-invalid');
      inputEl.setAttribute('aria-invalid', 'true');
      errorEl.textContent = message;
    } else {
      inputEl.classList.remove('is-invalid');
      inputEl.removeAttribute('aria-invalid');
      errorEl.textContent = '';
    }
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
  }

  function triggerShake(el) {
    el.classList.remove('is-shaking');
    void el.offsetWidth;
    el.classList.add('is-shaking');
  }

  function validateForm() {
    let firstInvalid = null;

    // 1. Hora
    if (!meetingTimeInput.value.trim()) {
      setFieldError(meetingTimeInput, 'error-meetingTime', 'Elige una hora para saber cuándo empezar la aventura.');
      firstInvalid = firstInvalid || meetingTimeInput;
    } else {
      setFieldError(meetingTimeInput, 'error-meetingTime', '');
    }

    // 2. Correo
    const emailVal = guestEmailInput.value.trim();
    if (!emailVal) {
      setFieldError(guestEmailInput, 'error-guestEmail', 'Falta tu correo electrónico.');
      firstInvalid = firstInvalid || guestEmailInput;
    } else if (!isValidEmail(emailVal)) {
      setFieldError(
        guestEmailInput,
        'error-guestEmail',
        'Ese correo se ve un poco sospechoso. Usa un formato como nombre@correo.com.'
      );
      firstInvalid = firstInvalid || guestEmailInput;
    } else {
      setFieldError(guestEmailInput, 'error-guestEmail', '');
    }

    if (firstInvalid) {
      firstInvalid.focus();
      triggerShake(firstInvalid);
      return false;
    }

    return true;
  }

  // --- Pantalla 4: Confirmación y calendario ---
  function getCurrentEventPayload() {
    const plan = getPlanById(state.selectedPlanId);
    return {
      plan,
      guestEmail: state.guestEmail.trim(),
      meetingTime: state.meetingTime,
      comments: state.comments.trim(),
      customProposal: state.customProposal.trim()
    };
  }

  function renderConfirmationScreen() {
    const data = getCurrentEventPayload();
    if (!data.plan) return;

    confirmTitle.textContent = '¡Trato hecho! 🎉';
    confirmQuip.textContent = data.plan.confirmQuip;

    summaryPlanImg.src = data.plan.image;
    summaryPlanImg.alt = data.plan.imageAlt;

    summaryPlanLevel.className = `adventure-tag ${data.plan.adventureClass}`;
    summaryPlanLevel.textContent = data.plan.adventureLevel;

    summaryPlanTitle.textContent = `${data.plan.letter}. ${data.plan.title}`;
    summaryPlanDesc.textContent = data.plan.recapQuip;

    if (data.plan.isCustom && data.customProposal) {
      summaryProposalBox.hidden = false;
      summaryProposalText.textContent = `“${data.customProposal}”`;
    } else {
      summaryProposalBox.hidden = true;
    }

    summaryTime.textContent = window.CalendarHelper.formatReadableTime(data.meetingTime);
    summaryEmail.textContent = data.guestEmail;

    if (data.comments) {
      summaryCommentsWrap.hidden = false;
      summaryComments.textContent = data.comments;
    } else {
      summaryCommentsWrap.hidden = true;
    }

    googleCalendarBtn.href = window.CalendarHelper.buildGoogleCalendarUrl(data);
  }

  function setNotifyUi(status, message, showRetry = false) {
    if (!notifyStatusBox || !notifyStatusText || !notifyRetryBtn) return;
    notifyStatusBox.hidden = false;
    notifyStatusBox.classList.remove('is-sent', 'is-error');
    if (status === 'sent') notifyStatusBox.classList.add('is-sent');
    if (status === 'error') notifyStatusBox.classList.add('is-error');
    notifyStatusText.textContent = message;
    notifyRetryBtn.hidden = !showRetry;
  }

  async function dispatchNotification() {
    if (isSendingNotification || !window.NotifyHelper) return;
    const data = getCurrentEventPayload();
    if (!data.plan) return;

    isSendingNotification = true;
    setNotifyUi('sending', '⏳ Enviando aviso de tu elección...', false);

    const res = await window.NotifyHelper.sendPlanNotification(data);
    isSendingNotification = false;

    if (res.ok) {
      setNotifyUi('sent', `📩 ${res.message}`, false);
    } else {
      const canRetry = res.reason !== 'missing-key';
      setNotifyUi('error', `⚠️ ${res.message}`, canRetry);
    }
  }

  // --- Event Listeners ---
  function bindEvents() {
    document.getElementById('start-btn').addEventListener('click', () => {
      navigateTo('options');
    });

    document.getElementById('brand-home-btn').addEventListener('click', () => {
      navigateTo('welcome');
    });

    stepPills.forEach((pill) => {
      pill.addEventListener('click', () => {
        if (!pill.disabled) {
          navigateTo(pill.dataset.stepTarget);
        }
      });
    });

    document.getElementById('back-to-welcome-btn').addEventListener('click', () => {
      navigateTo('welcome');
    });

    document.getElementById('back-to-options-btn').addEventListener('click', () => {
      navigateTo('options');
    });

    document.getElementById('edit-details-btn').addEventListener('click', () => {
      navigateTo('form');
    });

    document.getElementById('change-plan-from-confirm-btn').addEventListener('click', () => {
      navigateTo('options');
    });

    // Persistencia en vivo del formulario (hora, correo y comentarios)
    guestEmailInput.addEventListener('input', (e) => {
      state.guestEmail = e.target.value;
      if (isValidEmail(state.guestEmail)) setFieldError(guestEmailInput, 'error-guestEmail', '');
      saveState();
    });

    meetingTimeInput.addEventListener('input', (e) => {
      state.meetingTime = e.target.value;
      if (state.meetingTime.trim()) setFieldError(meetingTimeInput, 'error-meetingTime', '');
      syncTimeChips();
      saveState();
    });

    commentsInput.addEventListener('input', (e) => {
      state.comments = e.target.value;
      saveState();
    });

    timeChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        state.meetingTime = chip.dataset.time;
        meetingTimeInput.value = state.meetingTime;
        setFieldError(meetingTimeInput, 'error-meetingTime', '');
        syncTimeChips();
        saveState();
      });
    });

    // Envío del formulario
    rsvpForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!validateForm()) return;

      state.isConfirmed = true;
      saveState();
      navigateTo('confirm');

      if (window.ConfettiFX) {
        window.ConfettiFX.celebrate();
      }

      dispatchNotification();
    });

    // Reintentar notificación si falló
    if (notifyRetryBtn) {
      notifyRetryBtn.addEventListener('click', () => {
        dispatchNotification();
      });
    }

    // Descargar ticket (.ics)
    downloadIcsBtn.addEventListener('click', () => {
      const data = getCurrentEventPayload();
      if (!data.plan) return;
      window.CalendarHelper.downloadIcsFile(data);

      const originalHtml = downloadIcsBtn.innerHTML;
      downloadIcsBtn.innerHTML = '<span aria-hidden="true">✅</span><span>¡Ticket descargado!</span>';
      setTimeout(() => {
        downloadIcsBtn.innerHTML = originalHtml;
      }, 2400);
    });
  }

  // --- Inicialización ---
  function init() {
    loadState();
    renderPlanCards();
    bindEvents();
    navigateTo(state.currentScreen);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
