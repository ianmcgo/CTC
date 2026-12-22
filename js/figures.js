// The books' diagrams and blank forms, redrawn as SVG and HTML.
// Drawings use currentColor so they follow the light and dark themes.

const HEX = 30; // distance from a hex's center to a corner

/** Corner points of a flat-topped hex. */
export function hexPoints(cx, cy, r = HEX) {
  return [0, 60, 120, 180, 240, 300]
    .map(a => a * Math.PI / 180)
    .map(a => `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`)
    .join(' ');
}

/** Center of a hex in a grid whose even columns sit half a hex lower. Columns and rows count from 1. */
export function hexCenter(col, row, r = HEX) {
  const height = r * Math.sqrt(3);
  return [r + (col - 1) * r * 1.5, height / 2 + (row - 1) * height + (col % 2 ? 0 : height / 2)];
}

const svg = (width, height, label, body) =>
  `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${label}" style="max-width:${width * 1.35}px">${body}</svg>`;

const text = (x, y, s, attrs = '') => `<text x="${x}" y="${y}" ${attrs}>${s}</text>`;
const middle = 'text-anchor="middle"';
const end = 'text-anchor="end"';

const arrowHead = `<defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 1 L10 5 L0 9z" fill="currentColor"/></marker></defs>`;
const line = (x1, y1, x2, y2, attrs = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${attrs}/>`;
const arrow = (x1, y1, x2, y2) => line(x1, y1, x2, y2, 'stroke-width="2" marker-end="url(#arrow)"');

export function star(cx, cy, r) {
  const points = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + i * Math.PI / 5;
    const d = i % 2 ? r * 0.42 : r;
    return `${(cx + d * Math.cos(a)).toFixed(1)},${(cy + d * Math.sin(a)).toFixed(1)}`;
  });
  return `<polygon class="solid" points="${points.join(' ')}"/>`;
}
export const triangle = (cx, cy, r) => `<polygon class="solid" points="${cx},${cy - r} ${cx + r},${cy + r * 0.8} ${cx - r},${cy + r * 0.8}"/>`;

const formula = parts => `<p class="formula">${parts.map(p => `<span>${p}</span>`).join('')}</p>`;
const root = inside => `<span class="root">√<span>${inside}</span></span>`;

function journey() {
  return svg(360, 150, 'A ship accelerates from the origin world, turns around at the midpoint, and slows to rest at the destination', `${arrowHead}
    ${text(180, 18, 'A Typical Interplanetary Journey', `${middle} class="strong"`)}
    <circle class="solid" cx="34" cy="102" r="15"/><circle class="solid" cx="326" cy="102" r="15"/>
    <path d="M22 86 C30 50 100 62 154 64" marker-end="url(#arrow)"/>
    <path d="M206 66 C260 66 300 72 320 84" marker-end="url(#arrow)"/>
    <path d="M164 62 A17 17 0 0 1 192 56" marker-end="url(#arrow)"/><path d="M196 70 A17 17 0 0 1 168 76" marker-end="url(#arrow)"/>
    <path class="solid" d="M188 57 L183 68 L180 66 L174 74 L176 64 L173 61z"/>
    ${text(84, 48, 'Acceleration', middle)}${text(268, 52, 'Deceleration', middle)}
    ${text(180, 104, 'Turn Around at Midpoint', middle)}
    ${text(6, 138, 'Origin World')}${text(354, 138, 'Destination World', end)}`)
    + formula([`T = 2${root('D/A')}`, 'D = AT<sup>2</sup>/4', 'A = 4D/T<sup>2</sup>']);
}

function template() {
  const rings = [[128, '0.25 G', 11], [91, '0.50 G', 11], [74, '0.75 G', 8]]; // radius, label, text size
  return svg(290, 300, 'Planetary template for Terra: a disk of radius 64 with gravity bands at 74, 91 and 128 millimeters', `
    ${text(8, 20, 'Terra', 'class="strong"')}${text(282, 20, 'E867972-8', `${end} class="strong"`)}
    ${rings.map(([r, label, size]) => `<circle cx="145" cy="162" r="${r}"/>${text(145, 162 - r + size + 1, label, `${middle} style="font-size:${size}px"`)}`).join('')}
    <circle cx="145" cy="162" r="64" stroke-width="2.5"/>
    <path stroke-width="1.2" d="M112 110 L128 104 L152 100 L166 106 L158 116 L164 124 L152 132 L146 142 L138 143 L133 139 L128 146 L136 153 L142 162 L152 161 L166 170 L176 180 L170 194 L160 204 L152 216 L149 223 L144 218 L146 200 L140 184 L143 170 L136 163 L124 152 L120 136 L112 124z"/>`)
    + formula(['R = 8D', 'M = K(D/8)<sup>3</sup>', 'G<sub>s</sub> = K D/8', `L = 64${root('M/G')}`]);
}

function vectors() {
  return svg(320, 130, 'Figure A: two vectors in line. Figure B: the present vector and the change of course add up to the new vector', `${arrowHead}
    ${text(10, 18, 'Figure A.', 'class="em"')}
    ${arrow(10, 44, 64, 44)}${arrow(70, 44, 124, 44)}
    ${text(37, 62, '1', middle)}${text(97, 62, '2', middle)}
    ${text(190, 18, 'Figure B.', 'class="em"')}
    ${arrow(196, 40, 262, 40)}${arrow(268, 44, 268, 114)}${arrow(196, 46, 260, 114)}
    ${text(228, 34, '1', middle)}${text(280, 82, '2', middle)}${text(216, 92, '3', middle)}`);
}

function lineGrid() {
  const rows = Array.from({ length: 13 }, (_, i) => line(1, 1 + i * 20, 259, 1 + i * 20)).join('');
  return svg(260, 242, 'A line grid of twelve range bands', `${rows}${line(1, 1, 1, 241)}${line(259, 1, 259, 241)}`)
    + '<figcaption class="note">Each band is about 25 meters.</figcaption>';
}

const combatThrow = () => '<p class="big-throw"><span>Basic throw to hit</span><strong>8+</strong></p>';

function hexFormat() {
  const cell = (cx, port, name, water, giant) => `
    <polygon points="${hexPoints(cx, 55, 52)}"/>
    ${text(cx, 29, port, `${middle} class="strong"`)}${star(cx - 26, 39, 7)}${triangle(cx - 26, 73, 6)}
    <circle ${water ? 'class="solid"' : ''} cx="${cx}" cy="56" r="9" stroke-width="2"/>
    ${giant ? `<circle class="solid" cx="${cx + 26}" cy="39" r="4.5"/>` : ''}
    ${text(cx, 91, name, middle)}`;
  const legend = [
    ['Letter at the top', 'starport type'],
    ['Star', 'naval base'],
    ['Triangle', 'scout base'],
    ['Small dot', 'gas giant present'],
    ['Filled circle', 'world with oceans'],
    ['Open circle', 'world without oceans'],
    ['Name at the bottom', 'the system'],
  ];
  return svg(300, 112, 'Two sample hexes: Beta, with oceans and no gas giant, and Alfa, with a gas giant and no oceans',
    cell(85, 'A', 'Beta', true, false) + cell(215, 'B', 'Alfa', false, true))
    + `<dl class="legend">${legend.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
      <p class="sample">Speer 0108 C432430-8 S Poor. Non-industrial. R G</p>`;
}

function subsectorGrid() {
  const cells = [];
  for (let col = 1; col <= 8; col++) {
    for (let row = 1; row <= 10; row++) {
      const [x, y] = hexCenter(col, row);
      const label = String(col).padStart(2, '0') + String(row).padStart(2, '0');
      cells.push(`<polygon points="${hexPoints(x + 2, y + 2)}"/>${text(x + 2, y - 11, label, `${middle} class="tiny"`)}`);
    }
  }
  return form('Subsector Map Grid', 'TAS Form 6', [['1. Subsector Name', 2], ['2. Date of Preparation', 2]],
    svg(379, 550, 'Blank subsector grid of eight columns by ten rows', cells.join('')));
}

/** A blank form. Each field is [label, columns out of 4, height], and a string starts a new heading. */
function form(title, name, fields, after = '') {
  const cells = fields.map(f => typeof f === 'string'
    ? `<h4>${f}</h4>`
    : `<div style="grid-column:span ${f[1]};min-height:${f[2] ?? 3}rem">${f[0]}</div>`).join('');
  return `<div class="form"><h4>${title}</h4><div class="fields">${cells}</div>${after}</div><p class="form-name">${name}</p>`;
}

const personalForm = () => form('Personal Data and History', 'TAS Form 2', [
  ['1. Date of Preparation', 4],
  ['2. Name', 2], ['3. UPP: Stren, Dext, Endur, Intel, Educ, Soc', 2],
  ['4. Noble Title', 1], ['5. Military Rank', 1], ['6. Birthdate', 2],
  ['7. Age Modifiers (+ for drugs, − for sleep)', 2], ['8. Birthworld', 2],
  'Service History',
  ['9. Service', 1], ['10. Branch', 1], ['11. Dischargeworld', 2],
  ['12. Terms Served', 1], ['13. Final Rank', 1], ['14a. Retired?<br>☐ Yes ☐ No', 1], ['14b. Retirement Pay', 1],
  ['15. Special Assignments', 4, 4],
  ['16. Awards and Decorations (include Combat Command Credits, Commendations, Medals, etc.)', 4, 4],
  ['17. Equipment Qualified On', 4, 4],
  ['18a. Primary Skill', 2], ['18b. Secondary Skill', 2],
  ['18c. Additional Skills', 4, 6],
  ['19a. Preferred Weapon', 1], ['19b. Preferred Pistol', 1], ['19c. Preferred Blade', 1], ['20. Travellers’ Member?<br>☐ Yes ☐ No', 1],
  'Psionics',
  ['21. Date of Test', 1], ['22. PSR', 1], ['23a. Trained?<br>☐ Yes ☐ No', 1], ['23b. Date Completed', 1],
  ['24. Talents and Current Levels', 4, 4],
]);

const shipForm = () => form('Ship’s Papers (Commercial)', 'TAS Form 3', [
  ['1. Date of Preparation', 4],
  ['2. Ship Name', 2], ['3. Registration Number', 2],
  ['4. Ship Type', 1], ['5. Builder', 1], ['6. Homeworld', 2],
  ['7. Laid Down', 1], ['8. First Flight', 1], ['9. Cost (new)', 1], ['10. Occupation', 1],
  'Statistics',
  ['11a. Hull Tonnage<br>☐ Standard ☐ Custom', 2], ['11b. Streamlined?<br>☐ Yes ☐ No', 1], ['11c. Max Atmosphere', 1],
  ['12. Acceleration', 1], ['13. Jump', 1], ['14. Power Plant', 1], ['15. Cargo (in tons)', 1],
  ['16. Staterooms', 1], ['17. Low Berths', 1], ['18. Full Crew', 1], ['19. Minimal Crew', 1],
  ['20. Ship’s Vehicles (describe)', 4, 4],
  ['21. Crew Manifest (list names, UPPs, skills, salaries, and shares for all crew members)', 4, 8],
  ['22. Owner (include full particulars on owner, whether present or not)<br>☐ Aboard ☐ Absent', 4, 4],
  'Ship’s Computer',
  ['23. Ship Name', 4],
  ['24a. Computer Model', 1], ['24b. CPU and Storage', 1], ['24c. Mass', 1], ['24d. Value', 1],
  ['25. Computer Programs (note those programs available)', 4, 6],
  'Additional Data',
  ['27. Turrets (list turrets by hardpoint, indicate installed weaponry)', 4, 5],
  ['28. Ship’s Locker (inventory contents)', 4, 6],
  ['29. Annual Maintenance (indicate date of last performance)', 4],
]);

function dataCard() {
  const rows = [
    ['Suleiman (Type S)', ''],
    ['1. M-Drive (A, 2G)', 'Model/1'],
    ['2. J-Drive (A, Jump-2)', 'CPU = 2'],
    ['3. Power Plant (A)', 'Storage = 4'],
    ['4. Fuel (40)', ''],
    ['5. Hold (3 tons, plus Air/Raft)', '1-Target, 1-Auto/Evade'],
    ['6. Bridge (Pilot-1)', '1-Return Fire, 2-Anti-Missile'],
    ['', '1-Launch, 1-Jump-1'],
    ['T-1 (B,M) Gunner-1', '1-Predict-1, 2-Jump-2'],
    ['five missiles on board', '1-Navigate, 1-Library'],
  ];
  return `<h3>Ship’s Data Card Example</h3><div class="data-card">${rows.map(([a, b]) => `<div><span>${a}</span><span>${b}</span></div>`).join('')}</div>`;
}

const figures = {
  journey,
  template,
  vectors,
  'line-grid': lineGrid,
  'combat-throw': combatThrow,
  'hex-format': hexFormat,
  'subsector-grid': subsectorGrid,
  'tas-form-2': personalForm,
  'tas-form-3': shipForm,
  'data-card': dataCard,
};

export const figureIds = Object.keys(figures);
export const figure = id => `<figure class="fig" id="fig-${id}">${figures[id]()}</figure>`;
