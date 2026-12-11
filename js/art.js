// The wallpaper: the round halls on the Docklands waterfront. The sky follows the time of day in the game.
const SKIES = [
  [8.5, '#8fc3dd', '#fbdcc0', '#7fa9b8', 66, 455, '#fff1cf'],
  [10, '#7cc0e4', '#dcf0f5', '#6fa9c0', 130, 430, '#fff7dc'],
  [13, '#5fb2e2', '#d3edf7', '#5c9fbe', 215, 415, '#fffbe8'],
  [14.5, '#74b6da', '#f2ecd5', '#6aa0b4', 300, 430, '#fff3cc'],
  [16, '#7fa8cf', '#ffd39a', '#7c95a8', 360, 465, '#ffe2a0'],
  [17, '#41507f', '#f59b78', '#4b5878', 350, 540, '#ffc98a'],
];
const HALLS = [[18, 74, 150, '#2e9cc4'], [98, 66, 118, '#f2b632'], [170, 78, 172, '#e8704a'], [254, 66, 126, '#58a868'], [326, 80, 158, '#2e9cc4']];
export function skyline(hour) {
  const [, top, low, water, sx, sy, sun] = SKIES.reduce((a, b) => Math.abs(b[0] - hour) < Math.abs(a[0] - hour) ? b : a);
  const dusk = hour >= 17, Y = 690;
  const halls = HALLS.map(([x, w, h, c], i) => {
    let win = '';
    for (let y = Y - h + 26; y < Y - 16; y += 19) for (let k = 0; k < 4; k++) {
      const lit = dusk && (k * 7 + y + i) % 3 !== 0;
      // windows narrow towards the edges so the building reads as a cylinder
      const u = [0.1, 0.33, 0.58, 0.81][k], ww = [0.1, 0.14, 0.14, 0.1][k] * w;
      win += `<rect x="${(x + u * w).toFixed(1)}" y="${y}" width="${ww.toFixed(1)}" height="9" rx="1" fill="${lit ? '#ffe9a8' : '#17343f'}" opacity="${lit ? 1 : .55}"/>`;
    }
    return `<g><path d="M${x} ${Y}V${Y - h}q${w / 2} -14 ${w} 0V${Y}z" fill="${c}"/>
      <path d="M${x} ${Y}V${Y - h}q${w * .12} -7 ${w * .24} -8.5V${Y}z" fill="#fff" opacity=".2"/>
      <path d="M${x + w} ${Y}V${Y - h}q-${w * .15} -8 -${w * .3} -8.5V${Y}z" fill="#10242b" opacity=".2"/>${win}
      <path d="M${x - 2} ${Y - h + 3}q${w / 2 + 2} -17 ${w + 4} 0v-7q-${w / 2 + 2} -17 -${w + 4} 0z" fill="#f7f9f8"/>
      <rect x="${x + 3}" y="${Y + 14}" width="${w - 6}" height="${h * .62}" fill="${c}" opacity=".28"/></g>`;
  }).join('');
  const ripples = Array.from({ length: 13 }, (_, i) => `<rect x="${(i * 83) % 400}" y="${Y + 30 + i * 14}" width="${46 + (i * 29) % 60}" height="2" rx="1" fill="#fff" opacity=".28"/>`).join('');
  return `<svg class="sky" viewBox="0 0 430 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="${top}"/><stop offset=".78" stop-color="${low}"/></linearGradient></defs>
    <rect y="-600" width="430" height="600" fill="${top}"/><rect width="430" height="900" fill="url(#sky)"/>
    <circle cx="${sx}" cy="${sy}" r="34" fill="${sun}"/>
    <g class="jet"><path d="M0 0h44l10 4-10 4H14L6 16H1l4-8-5-1z" fill="#f7f9f8"/><path d="M22 7l-8 12h6l14-12z" fill="#d5dfe2"/></g>
    ${halls}<rect y="${Y}" width="430" height="10" fill="#d9d4c7"/><rect y="${Y + 10}" width="430" height="210" fill="${water}" opacity=".82"/>${ripples}</svg>`;
}
