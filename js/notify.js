/**
 * Envío real de notificación por correo mediante FormSubmit (gratis, sin backend)
 * hacia el correo configurado del organizador.
 */
(function (global) {
  'use strict';

  const HOST_EMAIL = 'andrewjoa59@gmail.com';
  const ENDPOINT = `https://formsubmit.co/ajax/${HOST_EMAIL}`;
  const REQUEST_TIMEOUT_MS = 12000;

  async function sendPlanNotification(data) {
    if (!data || !data.plan) {
      return { ok: false, reason: 'invalid', message: 'Faltan datos del plan para enviar el aviso.' };
    }

    // FormSubmit requiere un origen HTTP/HTTPS (por ejemplo Vercel); no acepta file://
    if (typeof window !== 'undefined' && window.location && window.location.protocol === 'file:') {
      return {
        ok: false,
        reason: 'local-file',
        message: 'El envío de correo se activa al abrir la web desde un servidor (como Vercel), no como archivo local.'
      };
    }

    const readableTime =
      global.CalendarHelper && typeof global.CalendarHelper.formatReadableTime === 'function'
        ? global.CalendarHelper.formatReadableTime(data.meetingTime)
        : data.meetingTime;

    const payload = {
      Plan: `${data.plan.letter}. ${data.plan.title}`,
      Fecha: 'Martes 29 de diciembre de 2026',
      Hora: readableTime,
      'Correo de la invitada': data.guestEmail,
      email: data.guestEmail,
      Comentarios: data.comments && data.comments.trim() ? data.comments.trim() : 'Sin comentarios adicionales',
      _subject: `🎉 Salida 29 de diciembre — Eligió: ${data.plan.shortTitle.trim()}`,
      _template: 'table',
      _captcha: 'false'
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

      const isSuccess = response.ok && (result.success === true || result.success === 'true');
      if (isSuccess) {
        return {
          ok: true,
          message: '¡Aviso enviado! Ya le llegó un correo con el plan que elegiste.'
        };
      }

      const rawMsg = String(result.message || '');
      if (/activat|confirm/i.test(rawMsg)) {
        return {
          ok: false,
          reason: 'activation',
          message: 'Falta activar el correo receptor una sola vez (revisa el enlace de FormSubmit en Gmail).'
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
    HOST_EMAIL,
    ENDPOINT,
    sendPlanNotification
  };
})(window);
