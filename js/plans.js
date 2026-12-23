/**
 * Definición de los 4 planes de salida para el 29 de diciembre de 2026.
 * Cada opción incluye su estética, nivel de aventura, viñetas y textos con humor.
 */
window.INVITE_PLANS = [
  {
    id: 'playa-pizza',
    letter: 'A',
    title: 'Playa  🍕🏖️',
    shortTitle: 'Playa ',
    image: 'assets/playa-pizza.jpg',
    imageAlt: 'Ilustración de una pizza frente al mar en la playa al atardecer',
    adventureLevel: 'Nivel de aventura: relajado',
    adventureClass: 'adventure-tag--relaxed',
    bullets: [
      { icon: '🌊', text: 'Una salida a la playa para relajarnos, caminar y disfrutar del día.' },
      { icon: '🍕', text: 'Incluye pizza.' },
      { icon: '🍻', text: 'Incluye drinks.' }
    ],
    ctaLabel: 'Elegir Playa ',
    recapQuip: 'De noche pf, mucho sol',
    defaultLocation: 'La playa',
    confirmQuip: 'Excelente elección.',
    calendarSummary: 'Playa 🍕🏖️ — Salida a la playa para relajarnos, caminar, disfrutar del día y comer pizza. (Nivel de aventura: relajado).'
  },
  {
    id: 'juegos-salchipapa',
    letter: 'B',
    title: 'Juegos mecánicos  🎢',
    shortTitle: 'Juegos mecánicos',
    image: 'assets/juegos-salchipapa.jpg',
    imageAlt: 'Ilustración de una feria con juegos mecánicos y una bandeja de salchipapa',
    adventureLevel: 'Nivel de aventura: cuestionable',
    adventureClass: 'adventure-tag--questionable',
    bullets: [
      { icon: '🎢', text: 'Arriesgar nuestra integridad física en juegos mecánicos por S/10 cada intento.' },
      { icon: '🚫', text: 'No incluye pizza.', isWarning: true },
      { icon: '🍟', text: 'Pero si incluye salchipapa con todas sus cremas' }
    ],
    ctaLabel: 'Me la juego',
    recapQuip: 'La salchipapa solo es valida si sobrevivimos',
    defaultLocation: 'Juegos mecánicos',
    confirmQuip: 'Admiro tu valentía. Yo si soy bien kbrazo para esto oñoooo',
    calendarSummary: 'Juegos mecánicos + Salchipapa 🎢 — Arriesgar nuestra integridad física por aprox. S/10 cada intento. No incluye pizza, pero sí salchipapa para sobrevivir. (Nivel de aventura: cuestionable).'
  },
  {
    id: 'arenales-ramen',
    letter: 'C',
    title: 'Arenales + Ramen 🍜',
    shortTitle: 'Arenales + Ramen',
    image: 'assets/arenales-ramen.jpg',
    imageAlt: 'Ilustración de un tazón humeante de ramen y tteokbokki en ambiente pop-culture',
    adventureLevel: 'Nivel de aventura: culturalmente cuestionable',
    adventureClass: 'adventure-tag--cultural',
    bullets: [
      { icon: '👀', text: 'Ir a Arenales a reírnos de los otakus, aunque probablemente terminemos comprando algo.' },
      { icon: '🍜', text: 'Incluye ramen o tteokbokki (a elección).' }
    ],
    ctaLabel: 'Vamos a Arenales',
    recapQuip: 'Spoiler: Es martes no creo que haya nada.',
    defaultLocation: 'C.C. Arenales',
    confirmQuip: 'Acepto el reto de entrar a Arenales fingiendo que no vamos a comprar ningún llavero innecesario. .',
    calendarSummary: 'Arenales + Ramen 🍜 — Ir a Arenales a reírnos de los otakus (y probablemente comprar algo). Incluye ramen o tteokbokki a elección. (Nivel de aventura: culturalmente cuestionable).'
  },
  {
    id: 'propuesta-sorpresa',
    letter: 'D',
    title: 'Propuesta sorpresa 🤔',
    shortTitle: 'Propuesta sorpresa',
    image: 'assets/propuesta-sorpresa.jpg',
    imageAlt: 'Ilustración de una caja sorpresa abierta con brillos, tickets y signos de interrogación',
    adventureLevel: 'Nivel de aventura: tú mandas',
    adventureClass: 'adventure-tag--surprise',
    isCustom: true,
    bullets: [
      { icon: '✨', text: '¿Tienes una idea mejor? Propón una actividad diferente y la hacemos realidad.' },
      { icon: '📝', text: 'Tu sugerencia será valida.' }
    ],
    ctaLabel: 'Proponer este plan',
    recapQuip: 'Plot twist activado. Confío plenamente en tu criterio.',
    defaultLocation: 'Lugar sorpresa ',
    confirmQuip: 'Me encanta el factor sorpresa. Tu propuesta ya quedó registrada oficialmente — ¡cero excusas ahora!',
    calendarSummary: 'Propuesta sorpresa 🤔 — Plan propuesto por la invitada.'
  }
];
