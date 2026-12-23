/**
 * Utilidades puras de navegador para generar enlaces de Google Calendar
 * y tickets descargables .ics compatibles con Google Calendar, Outlook y Apple Calendar.
 */
(function (global) {
  'use strict';

  const EVENT_YEAR = 2026;
  const EVENT_MONTH = 12; // Diciembre
  const EVENT_DAY = 29;
  const DEFAULT_DURATION_HOURS = 3;
  const EVENT_TITLE = 'Salida del 29 de diciembre 🎉';

  function pad2(num) {
    return String(num).padStart(2, '0');
  }

  /**
   * Calcula las fechas locales de inicio y fin en formato YYYYMMDDTHHMMSS
   * soportando correctamente el cruce de medianoche (ej. 22:30 -> 01:30 del 30 dic).
   */
  function computeEventDateRange(timeStr, durationHours = DEFAULT_DURATION_HOURS) {
    const [rawH, rawM] = (timeStr || '16:00').split(':').map(Number);
    const startH = Number.isFinite(rawH) ? rawH : 16;
    const startM = Number.isFinite(rawM) ? rawM : 0;

    const startUtc = new Date(Date.UTC(EVENT_YEAR, EVENT_MONTH - 1, EVENT_DAY, startH, startM, 0));
    const endUtc = new Date(startUtc.getTime() + durationHours * 60 * 60 * 1000);

    const formatLocalStamp = (d) =>
      `${d.getUTCFullYear()}${pad2(d.getUTCMonth() + 1)}${pad2(d.getUTCDate())}T${pad2(d.getUTCHours())}${pad2(d.getUTCMinutes())}00`;

    return {
      start: formatLocalStamp(startUtc),
      end: formatLocalStamp(endUtc)
    };
  }

  /**
   * Formatea la hora HH:MM en formato legible en español (ej. 4:00 p. m. / 16:00).
   */
  function formatReadableTime(timeStr) {
    if (!timeStr || !timeStr.includes(':')) return timeStr || '';
    const [h, m] = timeStr.split(':').map(Number);
    const period = h >= 12 ? 'p. m.' : 'a. m.';
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return `${h12}:${pad2(m)} ${period} (${pad2(h)}:${pad2(m)})`;
  }

  /**
   * Construye la descripción completa del evento con actividad, detalles y comentarios.
   */
  function buildEventDescription(data) {
    const lines = [
      `Plan elegido: ${data.plan.title}`,
      `Detalles: ${data.plan.calendarSummary}`
    ];

    if (data.plan.isCustom && data.customProposal) {
      lines.push(`Propuesta sorpresa: ${data.customProposal}`);
    }

    if (data.guestEmail) {
      lines.push(`Correo registrado: ${data.guestEmail}`);
    }

    if (data.comments && data.comments.trim()) {
      lines.push(`Comentarios adicionales: ${data.comments.trim()}`);
    }

    lines.push('');
    lines.push('Creado con la invitación interactiva del 29 de diciembre 🎉');
    return lines.join('\n');
  }

  /**
   * Construye la URL lista para abrir en Google Calendar.
   */
  function buildGoogleCalendarUrl(data) {
    const range = computeEventDateRange(data.meetingTime);
    const description = buildEventDescription(data);
    const location = data.plan.defaultLocation || 'Por coordinar';

    let timeZone = 'America/Lima';
    try {
      const detected = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (detected) timeZone = detected;
    } catch (_) {
      // Mantiene America/Lima como fallback
    }

    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: EVENT_TITLE,
      dates: `${range.start}/${range.end}`,
      location,
      details: description,
      ctz: timeZone
    });

    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  }

  /**
   * Escapa caracteres especiales según RFC 5545.
   */
  function escapeIcsText(value) {
    return String(value || '')
      .replace(/\\/g, '\\\\')
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')
      .replace(/\n/g, '\\n')
      .replace(/;/g, '\\;')
      .replace(/,/g, '\\,');
  }

  /**
   * Pliega líneas largas a un máximo de 75 octetos UTF-8 (RFC 5545 §3.1)
   * sin romper caracteres multibyte o emojis.
   */
  function foldIcsLine(line) {
    const encoder = typeof TextEncoder !== 'undefined' ? new TextEncoder() : null;
    if (!encoder) return line;

    const maxBytes = 75;
    const result = [];
    let current = '';
    let currentBytes = 0;

    for (const char of line) {
      const charBytes = encoder.encode(char).length;
      const limit = result.length === 0 ? maxBytes : maxBytes - 1;

      if (currentBytes + charBytes > limit && current.length > 0) {
        result.push(current);
        current = char;
        currentBytes = charBytes;
      } else {
        current += char;
        currentBytes += charBytes;
      }
    }

    if (current.length > 0) {
      result.push(current);
    }

    return result.join('\r\n ');
  }

  /**
   * Genera el contenido del archivo .ics (iCalendar RFC 5545).
   */
  function buildIcsContent(data) {
    const range = computeEventDateRange(data.meetingTime);
    const description = buildEventDescription(data);
    const location = data.plan.defaultLocation || 'Por coordinar';

    const now = new Date();
    const dtStamp =
      `${now.getUTCFullYear()}${pad2(now.getUTCMonth() + 1)}${pad2(now.getUTCDate())}` +
      `T${pad2(now.getUTCHours())}${pad2(now.getUTCMinutes())}${pad2(now.getUTCSeconds())}Z`;

    const uid = `salida-29-dic-2026-${Date.now()}@invitacion-interactiva`;

    const rawLines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Invitacion Interactiva//Salida 29 de Diciembre 2026//ES',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      `UID:${uid}`,
      `DTSTAMP:${dtStamp}`,
      `DTSTART:${range.start}`,
      `DTEND:${range.end}`,
      `SUMMARY:${escapeIcsText(EVENT_TITLE)}`,
      `LOCATION:${escapeIcsText(location)}`,
      `DESCRIPTION:${escapeIcsText(description)}`,
      'STATUS:CONFIRMED',
      'END:VEVENT',
      'END:VCALENDAR'
    ];

    return rawLines.map(foldIcsLine).join('\r\n') + '\r\n';
  }

  /**
   * Dispara la descarga local del ticket (.ics) directamente desde el navegador.
   */
  function downloadIcsFile(data) {
    const content = buildIcsContent(data);
    const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = 'ticket-salida-29-diciembre-2026.ics';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setTimeout(() => URL.revokeObjectURL(url), 1500);
    return content;
  }

  global.CalendarHelper = {
    EVENT_TITLE,
    computeEventDateRange,
    formatReadableTime,
    buildEventDescription,
    buildGoogleCalendarUrl,
    buildIcsContent,
    downloadIcsFile
  };
})(window);
