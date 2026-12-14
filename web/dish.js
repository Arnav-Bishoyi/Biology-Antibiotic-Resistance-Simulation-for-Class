// Both dishes and the legend reuse the same two counter illustrations.
function counter(id, fill, outline, spots) {
  return `<g id="${id}">
    <rect x="-18" y="-7" rx="10" width="36" height="20" fill="#306858" opacity=".13"/>
    <g stroke="${outline}" stroke-width="1.8" fill="none" stroke-linecap="round">
      <path d="M-16 -3q-3 0-4-3M15 4q4 0 5 3M-8 9l-1 2M6-9l1-2"/>
      <rect x="-18" y="-10" width="36" height="20" rx="10" fill="${fill}"/>
    </g>
    <path d="M-14-3q2-4 7-4h10" stroke="white" stroke-width="2.3" opacity=".58" fill="none" stroke-linecap="round"/>
    <g fill="${spots}">
      <circle cx="-10" cy="1" r="2.25"/>
      <circle cx="8" cy="-3" r="2.1"/>
      <circle cx="11" cy="3" r="1.4"/>
      <circle cx="-4" cy="5" r="1.3"/>
    </g>
    ${id === 'marked' ? '<path d="M-4-9h5L5 9H0Z" fill="#fff6e8"/>' : '<circle cx="0" cy="-1" r="1.7" fill="#3271c4"/>'}
  </g>`;
}

// Fixed speckle positions keep the glass texture still when the stage changes.
function texture() {
  let dots = '';
  for (let i = 1; i <= 125; i++) {
    const r = 149 * Math.sqrt(i / 125);
    const x = 180 + r * Math.sin(i * 2.4);
    const y = 180 + r * Math.cos(i * 2.4);
    dots += `<circle cx="${x}" cy="${y}" r="${.6 + (i % 7) * .2}" fill="${i % 3 ? '#92beb1' : '#fff'}" opacity=".42"/>`;
  }
  return dots;
}

document.querySelector('.symbols').insertAdjacentHTML('beforeend', `
  <defs>
    ${counter('plain', '#70adff', '#255ea9', '#3374c6')}
    ${counter('marked', '#ff8274', '#bd4339', '#ca4c3d')}
    <radialGradient id="agar" cx="47%" cy="54%" r="56%">
      <stop stop-color="#f0fbf7"/>
      <stop offset=".78" stop-color="#e2f6ef"/>
      <stop offset=".94" stop-color="#d1ebe3"/>
      <stop offset="1" stop-color="#b6dad0"/>
    </radialGradient>
    <linearGradient id="edge" x2=".4" y2="1">
      <stop stop-color="#afcdc4"/>
      <stop offset=".35" stop-color="#eafffa"/>
      <stop offset=".8" stop-color="#cce8df"/>
      <stop offset="1" stop-color="#a1c9be"/>
    </linearGradient>
    <g id="glass">
      <circle cx="180" cy="187" r="166" fill="#316154" opacity=".065"/>
      <circle cx="180" cy="183" r="166" fill="#bcd8cf" stroke="#94b8ad" stroke-width="2"/>
      <circle cx="180" cy="179" r="166" fill="url(#edge)" stroke="#86ada4" stroke-width="2"/>
      <circle cx="180" cy="179" r="162" fill="none" stroke="white" stroke-width="2.5"/>
      <circle cx="180" cy="179" r="155" fill="url(#agar)" stroke="#92bcb0" stroke-width="1.6"/>
      ${texture()}
      <g fill="none" stroke="white" stroke-linecap="round">
        <path d="M47 103A154 154 0 0 1 132 34M144 30l7-1M315 251a152 152 0 0 1-49 55" stroke-width="5" opacity=".85"/>
        <path d="M24 145A159 159 0 0 1 166 20M340 178a160 160 0 0 1-78 138" stroke-width="4"/>
        <path d="M38 223a148 148 0 0 0 56 77" stroke-width="2.5"/>
        <circle cx="68" cy="114" r="4"/><circle cx="75" cy="105" r="2"/>
        <circle cx="268" cy="273" r="3"/><circle cx="237" cy="52" r="3"/>
        <circle cx="104" cy="293" r="3"/><circle cx="307" cy="155" r="4"/>
      </g>
    </g>
  </defs>`);

// The last two positions are the marked counters. Separate each pair along
// its short axis when copying, so the new counter stays beside its parent.
const positions = [
  [118, 75, -37], [280, 239, -56], [175, 57, 15], [239, 75, 43],
  [286, 119, -20], [300, 178, 73], [229, 289, 22], [166, 300, -20],
  [111, 274, 55], [72, 229, -32], [57, 165, 69], [80, 114, 12],
  [139, 128, 48], [243, 177, 37], [163, 244, 26], [221, 229, -43],
  [181, 183, -25], [184, 111, -70], [235, 123, 25], [111, 186, -55],
];

function fraction(value) {
  return Math.min(1, Math.max(0, value));
}

function ease(value) {
  const t = fraction(value);
  return t * t * (3 - 2 * t);
}

function svgNode(parent, tag, attributes) {
  const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
  parent.append(element);
  return element;
}

function drawDish(container, group, rotation) {
  const radians = rotation * Math.PI / 180;
  const pieces = positions.map(([x, y, angle], index) => {
    const marked = index >= group.stages[0].plain;
    const kept = marked || index < group.stages[1].plain;
    const href = marked ? '#marked' : '#plain';
    const location = svgNode(container, 'g', {
      transform: `rotate(${rotation} 180 180) translate(${x} ${y}) rotate(${angle})`,
    });
    const ring = svgNode(location, 'circle', {
      fill: 'none', stroke: kept ? '#459f81' : '#669ad6', 'stroke-width': 2,
    });
    const pair = svgNode(location, 'g', {});
    const original = svgNode(pair, 'use', { href });
    const copy = kept && svgNode(pair, 'use', { href });
    // Use screen height so each wave travels down both dishes together.
    const height = (x - 180) * Math.sin(radians) + (y - 180) * Math.cos(radians);
    const delay = .06 + .52 * (height + 125) / 250;
    const phase = index * 2.4 + radians;

    return (position, seconds) => {
      const t = fraction((position - (kept ? 1 : 0) - delay) / .37);
      const change = ease((t - .18) / .7);
      const pulse = t === 1 ? 0 : Math.sin(Math.PI * t);
      ring.setAttribute('r', 16 + 13 * t);
      ring.style.opacity = .68 * pulse;

      // A little independent drift makes it easier to follow each original.
      const drift = kept ? 1 - .8 * change : 1;
      const dx = 3 * drift * Math.sin(seconds * 1.3 + phase);
      const dy = 3 * drift * Math.cos(seconds + phase);
      const tilt = 7 * drift * Math.sin(seconds * 1.6 - phase);
      pair.setAttribute('transform', `translate(${dx} ${dy}) rotate(${tilt})`);

      if (!kept) {
        original.setAttribute('transform', `scale(${(1 - change) * (1 + .14 * pulse)})`);
        original.style.opacity = 1 - change;
        return change >= .5 ? 1 : 0;
      }

      // The second counter appears at the original's center. The two move
      // apart, overshoot slightly, then settle side by side.
      const split = 11 * change + 4.5 * Math.sin(Math.PI * change);
      const size = 1 - .22 * change;
      original.setAttribute('transform', `translate(0 ${-split}) scale(${size} ${size + .18 * pulse})`);
      copy.setAttribute('transform', `translate(0 ${split}) scale(${size})`);
      copy.style.opacity = ease((t - .18) / .3);
      return 0;
    };
  });

  return (position, seconds) => {
    let removed = 0;
    for (const render of pieces) removed += render(position, seconds);
    return removed;
  };
}
