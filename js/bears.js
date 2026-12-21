/**
 * Consistent 2D Kawaii Hand-Drawn Doodle Teddy Bear SVG helpers
 * Matched to dropped Milk & Mocha reference images:
 * Brown teddy bear = boy (me), White teddy bear = girl (Lalli)
 */
window.TeddyArt = (function () {
  const INK = '#442823';

  function singleBearSvg(variant, opts = {}) {
    const {
      x = 0,
      y = 0,
      scale = 1,
      facing = 1,
      mood = 'happy', // 'happy' | 'shy' | 'holdingHeart' | 'waving' | 'normal'
      sit = true,
      className = '',
    } = opts;

    const isWhite = variant === 'white';
    const fur = isWhite ? '#FFFDFB' : '#C88E56';
    const inner = isWhite ? '#FFB5C6' : '#F6D99F';
    const muzzle = '#F3D29C';
    const blush = isWhite ? 'rgba(255,178,198,0.75)' : 'rgba(244,130,122,0.55)';
    const fx = facing * 6;

    const eyesMarkup =
      mood === 'shy'
        ? `<path d="M ${fx - 21} 3 Q ${fx - 16} 9 ${fx - 11} 3" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
           <path d="M ${fx + 11} 3 Q ${fx + 16} 9 ${fx + 21} 3" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`
        : mood === 'happy'
        ? `<path d="M ${fx - 21} 5 Q ${fx - 16} -1 ${fx - 11} 5" fill="none" stroke="${INK}" stroke-width="2.7" stroke-linecap="round"/>
           <path d="M ${fx + 11} 5 Q ${fx + 16} -1 ${fx + 21} 5" fill="none" stroke="${INK}" stroke-width="2.7" stroke-linecap="round"/>`
        : `<ellipse cx="${fx - 16}" cy="4" rx="3.7" ry="4.2" fill="${INK}"/>
           <ellipse cx="${fx + 16}" cy="4" rx="3.7" ry="4.2" fill="${INK}"/>`;

    const legsMarkup = sit
      ? `<g transform="translate(-19, 43) rotate(-18)">
           <ellipse cx="0" cy="0" rx="11.5" ry="15.5" fill="${fur}" stroke="${INK}" stroke-width="3"/>
           <ellipse cx="0" cy="-2" rx="6" ry="8" fill="${inner}"/>
         </g>
         <g transform="translate(19, 43) rotate(18)">
           <ellipse cx="0" cy="0" rx="11.5" ry="15.5" fill="${fur}" stroke="${INK}" stroke-width="3"/>
           <ellipse cx="0" cy="-2" rx="6" ry="8" fill="${inner}"/>
         </g>`
      : `<ellipse cx="-14" cy="53" rx="11" ry="15" fill="${fur}" stroke="${INK}" stroke-width="3"/>
         <ellipse cx="14" cy="53" rx="11" ry="15" fill="${fur}" stroke="${INK}" stroke-width="3"/>`;

    const heartMarkup =
      mood === 'holdingHeart'
        ? `<path d="M 0 10 C -14 -2 -14 -16 0 -6 C 14 -16 14 -2 0 10 Z" transform="translate(${facing * 18}, 20) scale(1.25)" fill="#FF6E9E" stroke="${INK}" stroke-width="2"/>`
        : '';

    const mouthMarkup =
      mood === 'happy' || mood === 'waving' || mood === 'holdingHeart'
        ? `<path d="M ${fx} 10 L ${fx} 13 M ${fx - 6} 13 Q ${fx - 3} 17 ${fx} 13 Q ${fx + 3} 17 ${fx + 6} 13" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`
        : `<path d="M ${fx} 10 L ${fx} 13 M ${fx - 5} 13.5 Q ${fx} 17.5 ${fx + 5} 13.5" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`;

    return `
      <g class="${className}" transform="translate(${x}, ${y}) scale(${scale})">
        <ellipse cx="0" cy="${sit ? 54 : 65}" rx="37" ry="8.5" fill="rgba(68,40,35,0.14)"/>
        <circle cx="${-facing * 28}" cy="38" r="8" fill="${fur}" stroke="${INK}" stroke-width="3"/>
        ${legsMarkup}
        <g transform="translate(-26, 12) rotate(${mood === 'waving' ? 125 : 16})">
          <ellipse cx="0" cy="12" rx="9.5" ry="16" fill="${fur}" stroke="${INK}" stroke-width="3"/>
        </g>
        <g transform="translate(26, 12) rotate(${mood === 'waving' ? -125 : -16})">
          <ellipse cx="0" cy="12" rx="9.5" ry="16" fill="${fur}" stroke="${INK}" stroke-width="3"/>
        </g>
        <ellipse cx="0" cy="23" rx="29" ry="30" fill="${fur}" stroke="${INK}" stroke-width="3.2"/>
        ${heartMarkup}
        <g transform="translate(0, -21)">
          <circle cx="-30" cy="-26" r="12.5" fill="${fur}" stroke="${INK}" stroke-width="3.1"/>
          <circle cx="-30" cy="-25" r="6.8" fill="${inner}"/>
          <circle cx="30" cy="-26" r="12.5" fill="${fur}" stroke="${INK}" stroke-width="3.1"/>
          <circle cx="30" cy="-25" r="6.8" fill="${inner}"/>
          <ellipse cx="0" cy="0" rx="42" ry="35" fill="${fur}" stroke="${INK}" stroke-width="3.3"/>
          <ellipse cx="${fx - 24}" cy="10" rx="10" ry="7" fill="${blush}"/>
          <ellipse cx="${fx + 24}" cy="10" rx="10" ry="7" fill="${blush}"/>
          ${!isWhite ? `<ellipse cx="${fx}" cy="13" rx="13" ry="10" fill="${muzzle}"/>` : ''}
          ${eyesMarkup}
          <ellipse cx="${fx}" cy="8" rx="3.7" ry="2.4" fill="${INK}"/>
          ${mouthMarkup}
        </g>
      </g>
    `;
  }

  function renderCoupleSvg(container, options = {}) {
    if (!container) return;
    const {
      width = 260,
      height = 140,
      hugging = false,
      moodLeft = 'happy',
      moodRight = 'shy',
      sit = true,
    } = options;
    const gap = hugging ? 30 : 54;
    const cx = width / 2;
    const cy = height * 0.56;
    container.innerHTML = `
      <svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" aria-hidden="true" style="overflow:visible">
        ${singleBearSvg('brown', { x: cx - gap, y: cy, scale: 0.72, facing: 1, mood: moodLeft, sit })}
        ${singleBearSvg('white', { x: cx + gap, y: cy + 2, scale: 0.72, facing: -1, mood: moodRight, sit })}
        <path d="M 0 8 C -10 -2 -10 -12 0 -5 C 10 -12 10 -2 0 8 Z" transform="translate(${cx}, ${cy - 44})" fill="#FF6E9E" stroke="${INK}" stroke-width="1.6"/>
      </svg>
    `;
  }

  function renderSingleContainer(container, variant, mood = 'holdingHeart') {
    if (!container) return;
    container.innerHTML = `
      <svg viewBox="0 0 150 150" width="128" height="128" aria-hidden="true" style="overflow:visible">
        ${singleBearSvg(variant, { x: 75, y: 84, scale: 0.9, facing: variant === 'white' ? 1 : -1, mood, sit: true })}
      </svg>
    `;
  }

  function renderFeedbackBear(container, rating) {
    if (!container) return;
    if (rating === 5) {
      container.innerHTML = `
        <svg viewBox="0 0 250 130" width="230" height="120" aria-hidden="true" style="overflow:visible">
          ${singleBearSvg('brown', { x: 92, y: 74, scale: 0.76, facing: 1, mood: 'waving', sit: false })}
          ${singleBearSvg('white', { x: 158, y: 74, scale: 0.76, facing: -1, mood: 'happy', sit: false })}
          <path d="M 0 10 C -12 -2 -12 -15 0 -6 C 12 -15 12 -2 0 10 Z" transform="translate(125, 22) scale(1.2)" fill="#FF5E97" stroke="${INK}" stroke-width="1.6"/>
        </svg>
      `;
      return;
    }

    if (rating <= 2) {
      const tearDrop = rating === 1
        ? `<path d="M 55 56 Q 48 68 55 72 Q 62 68 55 56 Z" fill="#7AD4FF" stroke="${INK}" stroke-width="1.4"/>
           <path d="M 95 56 Q 88 68 95 72 Q 102 68 95 56 Z" fill="#7AD4FF" stroke="${INK}" stroke-width="1.4"/>`
        : `<path d="M 55 56 Q 49 66 55 70 Q 61 66 55 56 Z" fill="#7AD4FF" stroke="${INK}" stroke-width="1.4"/>`;
      container.innerHTML = `
        <svg viewBox="0 0 150 136" width="136" height="124" aria-hidden="true" style="overflow:visible">
          ${singleBearSvg('brown', { x: 75, y: 78, scale: 0.86, facing: 1, mood: 'normal', sit: true })}
          ${tearDrop}
          <path d="M 68 78 Q 75 72 82 78" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
        </svg>
      `;
      return;
    }

    const mood = rating === 4 ? 'happy' : 'shy';
    container.innerHTML = `
      <svg viewBox="0 0 150 136" width="136" height="124" aria-hidden="true" style="overflow:visible">
        ${singleBearSvg('brown', { x: 75, y: 78, scale: 0.86, facing: 1, mood: mood === 'happy' ? 'holdingHeart' : 'shy', sit: true })}
      </svg>
    `;
  }

  return { singleBearSvg, renderCoupleSvg, renderSingleContainer, renderFeedbackBear };
})();
