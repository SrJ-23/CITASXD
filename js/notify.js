/**
 * Envío real de notificación por correo mediante Web3Forms (gratis, 250 envíos/mes)
 * hacia el correo asociado a tu Access Key (andrewjoa59@gmail.com).
 *
 * Cómo obtener tu Access Key en 15 segundos (sin crear cuenta):
 * 1. Entra a https://web3forms.com/#start
 * 2. Escribe andrewjoa59@gmail.com y haz clic en "Create Access Key".
 * 3. Copia la clave que llega a tu Gmail y pégala en WEB3FORMS_ACCESS_KEY abajo.
 */
(function (global) {
  'use strict';

  const WEB3FORMS_ACCESS_KEY = 'e2badd5a-6632-4d0d-8351-bceaf4208695';
  const ENDPOINT = 'https://api.web3forms.com/submit';
  const REQUEST_TIMEOUT_MS = 12000;

  function isKeyConfigured() {
    return (
      typeof WEB3FORMS_ACCESS_KEY === 'string' &&
      WEB3FORMS_ACCESS_KEY.trim().length > 10 &&
      WEB3FORMS_ACCESS_KEY.trim() !== 'PEGA_AQUI_TU_ACCESS_KEY'
    );
  }

  async function sendPlanNotification(data) {
    if (!data || !data.plan) {
      return { ok: false, reason: 'invalid', message: 'Faltan datos del plan para enviar el aviso.' };
    }

    if (!isKeyConfigured()) {
      return {
        ok: false,
        reason: 'missing-key',
        message: 'Falta pegar tu Access Key de Web3Forms en js/notify.js para activar el envío automático.'
      };
    }

    const readableTime =
      global.CalendarHelper && typeof global.CalendarHelper.formatReadableTime === 'function'
        ? global.CalendarHelper.formatReadableTime(data.meetingTime)
        : data.meetingTime;

    const payload = {
      access_key: WEB3FORMS_ACCESS_KEY.trim(),
      subject: `🎉 Salida 29 de diciembre — Eligió: ${data.plan.shortTitle.trim()}`,
      from_name: 'Invitación Salida 29 de diciembre',
      replyto: data.guestEmail,
      botcheck: false,
      'Plan elegido': `${data.plan.letter}. ${data.plan.title}`,
      Fecha: 'Martes 29 de diciembre de 2026',
      'Hora propuesta': readableTime,
      'Correo de la invitada': data.guestEmail,
      Comentarios: data.comments && data.comments.trim() ? data.comments.trim() : 'Sin comentarios adicionales'
    };

    if (data.plan.isCustom && data.customProposal) {
      payload['Propuesta sorpresa'] = data.customProposal;
    }

    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timeoutId = controller ? setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS) : null;

    try {
      const response = await fetch(ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify(payload),
        signal: controller ? controller.signal : undefined
      });

      let result = {};
      try {
        result = await response.json();
      } catch (_) {
        result = {};
      }

      if (response.ok && result.success === true) {
        return {
          ok: true,
          message: '¡Aviso enviado! Ya le llegó un correo con el plan que elegiste.'
        };
      }

      return {
        ok: false,
        reason: 'rejected',
        message: 'No se pudo completar el envío automático del aviso. Puedes reintentar o mandar captura por WhatsApp.'
      };
    } catch (err) {
      return {
        ok: false,
        reason: err && err.name === 'AbortError' ? 'timeout' : 'network',
        message: 'No se pudo conectar para enviar el aviso automático. Puedes reintentar o mandar captura por WhatsApp.'
      };
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
    }
  }

  global.NotifyHelper = {
    ENDPOINT,
    isKeyConfigured,
    sendPlanNotification
  };
})(window);
