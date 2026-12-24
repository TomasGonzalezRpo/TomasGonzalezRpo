// Generates every SVG in ../assets. Run: node scripts/generate.mjs
import { mkdirSync, writeFileSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets');
mkdirSync(OUT, { recursive: true });

const B = '#4d8dff', L = '#b5d0ff', V = '#9b6bff', U = '#d2bdff', W = '#fff', BG = '#07070d', OK = '#4ade9b';
const SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";
const MONO = "ui-monospace,SFMono-Regular,Consolas,'Liberation Mono',Menlo,monospace";

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const rect = (x, y, w, h, fill, stroke, r = 0, extra = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="1.5"` : ''} ${extra}/>`;
const path = (d, stroke, w, fill = 'none') =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
// Code line with a fixed width, so it fits whatever monospace font the visitor has.
const code = (x, y, t, size, fill) => {
  const s = t.trimStart(), cw = size * 0.6, indent = (t.length - s.length) * cw;
  if (!s) return '';
  const fit = s.length > 1 ? ` textLength="${(s.length * cw).toFixed(1)}" lengthAdjust="spacingAndGlyphs"` : '';
  return `<text class="m" x="${(x + indent).toFixed(1)}" y="${y}" font-size="${size}" fill="${fill}"${fit}>${esc(s)}</text>`;
};

function cover(file, title, css, art) {
  const style = `text{font-family:${SANS}}.m{font-family:${MONO}}${css}@media (prefers-reduced-motion:reduce){*{animation:none!important}}`;
  const head = (w, h) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-labelledby="t"><title id="t">${esc(title)}</title><style>${style}</style><clipPath id="card"><rect width="${w}" height="${h}" rx="12"/></clipPath><g clip-path="url(#card)"><rect width="${w}" height="${h}" fill="${BG}"/>`;
  const surname = (x, y, s, w) =>
    `<text x="${x}" y="${y}" font-size="${s}" font-weight="500" fill="#fff" textLength="${w}" lengthAdjust="spacingAndGlyphs">González Restrepo</text>`;
  writeFileSync(join(OUT, `${file}.svg`), head(640, 300) +
    `<text x="28" y="104" font-size="46" font-weight="500" fill="#fff" letter-spacing="-.8">Tomás</text>` + surname(28, 146, 33, 268) +
    rect(30, 168, 44, 2, V) +
    `<text x="29" y="200" font-size="16" fill="#c3c7da">Developer moving into</text><text x="29" y="222" font-size="16" fill="#c3c7da">ethical hacking</text>` +
    art + '</g></svg>\n');
  writeFileSync(join(OUT, `${file}-mobile.svg`), head(340, 446) +
    `<text x="20" y="52" font-size="40" font-weight="500" fill="#fff" letter-spacing="-.8">Tomás</text>` + surname(20, 88, 29, 236) +
    rect(21, 103, 40, 2, V) +
    `<text x="20" y="130" font-size="16" fill="#c3c7da">Developer moving into ethical hacking</text>` +
    `<g transform="translate(-308 146)">${art}</g></g></svg>\n`);
}

/* 1. Two views of the same code */
{
  const lines = (list, color) => list.map((t, i) => code(338, 92 + i * 34, t, 15.5, color(i))).join('');
  const dev = ['function getUser(id) {', '  const q = "SELECT * FROM', '    users WHERE id = " + id', '', '  return db.run(q)', '}'];
  const hack = ['// id is never checked', '  const q = "SELECT * FROM', '    users WHERE id = 1 OR 1=1"', '    ^ my input, your code', '  return every_user', '// data leaked'];
  cover('two-views', 'Tomás González Restrepo, developer moving into ethical hacking. The same function as a developer and as a hacker sees it.',
    `.wp{transform:translateX(152px);animation:wp 10s ease-in-out infinite}@keyframes wp{0%,28%{transform:translateX(304px)}46%,82%{transform:translateX(0)}100%{transform:translateX(304px)}}`,
    rect(326, 14, 304, 272, '#0e1738', B, 8) + code(338, 45, 'what a dev sees', 16, L) + lines(dev, (i) => (i % 2 ? '#dfe8ff' : '#8fb6ff')) +
    `<clipPath id="w"><rect class="wp" x="326" y="14" width="306" height="272"/></clipPath><g clip-path="url(#w)">` +
    rect(326, 14, 304, 272, '#241047', V, 8) + code(338, 45, 'what a hacker sees', 16, U) + rect(332, 138, 292, 33, '#6d3be0', null, 4) +
    lines(hack, (i) => (i === 2 || i === 5 ? W : U)) + '</g>' +
    `<g class="wp">${rect(324.5, 6, 3, 288, W)}<circle cx="326" cy="226" r="12" fill="#fff"/>${path('M323 222L319 226L323 230M329 222L333 226L329 230', '#241047', 1.8)}</g>`);
}

/* 2. Bug hunt */
{
  const list = ['const user = await find(id)', 'if (!user) return null', 'for (const r of rows) {', '  total += r.price * r.qty', '  save(req.body.html)', '}', 'export default checkout'];
  cover('bug-hunt', 'Tomás González Restrepo, developer moving into ethical hacking. A crosshair hunts a bug and the vulnerable line gets fixed.',
    `.bg{transform:translate(520px,190px) rotate(90deg);animation:bg 9s linear infinite}.cr{transform:translate(520px,190px);animation:cr 9s ease-in-out infinite}.fx{opacity:0;animation:fx 9s infinite}
@keyframes bg{0%{transform:translate(365px,72px) rotate(95deg)}18%{transform:translate(560px,82px) rotate(95deg)}26%{transform:translate(596px,128px) rotate(190deg)}40%{transform:translate(410px,138px) rotate(268deg)}48%{transform:translate(385px,182px) rotate(180deg)}58%,69%{transform:translate(520px,190px) rotate(90deg) scale(1)}73%,100%{transform:translate(520px,190px) rotate(90deg) scale(0)}}
@keyframes cr{0%{transform:translate(480px,230px) scale(1.5);opacity:1}22%{transform:translate(545px,92px) scale(1.3)}33%{transform:translate(585px,130px) scale(1.3)}45%{transform:translate(420px,140px) scale(1.2)}54%{transform:translate(400px,180px) scale(1.2)}64%{transform:translate(520px,190px) scale(1.1)}70%{transform:translate(520px,190px) scale(.75);opacity:1}76%,97%{transform:translate(520px,190px) scale(.75);opacity:0}100%{transform:translate(480px,230px) scale(1.5);opacity:1}}
@keyframes fx{0%,73%{opacity:0}77%,97%{opacity:1}100%{opacity:0}}`,
    list.map((t, i) => code(338, 48 + i * 36, t, 16, i === 4 ? U : i % 2 ? '#7286c4' : '#5c7fd6')).join('') +
    `<g class="fx">${rect(330, 168, 300, 36, '#10214d', null, 4)}${code(338, 192, '  save(clean(req.body.html))', 16, W)}${path('M611 187L615 191L623 181', OK, 2.5)}</g>` +
    `<g class="bg">${path('M-7 -6L-19 -13M-8 1H-21M-7 8L-18 16M7 -6L19 -13M8 1H21M7 8L18 16M-3 -16L-8 -25M3 -16L8 -25', U, 2.5)}<ellipse cy="3" rx="11" ry="15" fill="${V}"/><circle cy="-13" r="7" fill="${U}"/>${path('M0 -8V18', '#2a145f', 2)}</g>` +
    `<g class="cr"><circle r="32" fill="none" stroke="#fff" stroke-width="2.5"/><circle r="40" fill="none" stroke="${B}" stroke-width="4" stroke-dasharray="20 43"/>${path('M-46 0H-24M24 0H46M0 -46V-24M0 24V46', W, 2.5)}</g>`);
}

/* Vulnerable vs. fixed snippet */
function snippet(file, w, size, labels, bad, good) {
  const row = (y, label, text, bg, fg, tick) =>
    `<text x="2" y="${y}" font-size="15" fill="#8b93a7">${label}</text>` + (tick ? path(`M${w - 24} ${y - 5}L${w - 18} ${y + 1}L${w - 7} ${y - 12}`, OK, 2.5) : '') +
    rect(0, y + 12, w, 42, bg, null, 6) + code(14, y + 38, text, size, fg);
  writeFileSync(join(OUT, `${file}.svg`),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} 166" width="${w}" height="166" role="img" aria-labelledby="t"><title id="t">SQL injection: ${esc(bad)} is vulnerable, ${esc(good)} is the fix</title><style>text{font-family:${SANS}}.m{font-family:${MONO}}</style>` +
    row(18, labels[0], bad, '#2a1b52', '#e2d6ff') + row(106, labels[1], good, '#12295a', '#d5e4ff', true) + '</svg>\n');
}
const bad = 'db.query("SELECT * FROM users WHERE id = " + id)', good = 'db.query("SELECT * FROM users WHERE id = ?", [id])';
snippet('patch', 640, 16, ['Vulnerable: user input can rewrite the query', 'Fixed: user input is only ever treated as data'], bad, good);
snippet('patch-mobile', 340, 15, ['Vulnerable: input can rewrite the query', 'Fixed: input is only treated as data'], '"… WHERE id = " + id', '"… WHERE id = ?", [id]');
snippet('patch-es', 640, 16, ['Vulnerable: lo que escribe el usuario puede cambiar la consulta', 'Corregido: lo que escribe el usuario se trata solo como dato'], bad, good);
snippet('patch-es-mobile', 340, 15, ['Vulnerable: puede cambiar la consulta', 'Corregido: se trata solo como dato'], '"… WHERE id = " + id', '"… WHERE id = ?", [id]');

/* Buttons */
for (const [file, label, w, primary] of [['email', 'Email me', 104, 1], ['email-es', 'Escríbeme', 108, 1], ['linkedin', 'LinkedIn', 96], ['cv', 'CV', 56], ['es', 'Leer en español', 142], ['en', 'Read in English', 142]])
  writeFileSync(join(OUT, `btn-${file}.svg`),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} 36" width="${w}" height="36" role="img" aria-label="${label}">${rect(1, 1, w - 2, 34, primary ? '#6d4be8' : '#12131f', primary ? '#6d4be8' : '#4a5070', 7)}<text x="${w / 2}" y="23" text-anchor="middle" font-family="${SANS}" font-size="14" font-weight="500" fill="#fff">${label}</text></svg>\n`);

// Starting cover; the workflow replaces it every day.
copyFileSync(join(OUT, 'two-views.svg'), join(OUT, 'today.svg'));
copyFileSync(join(OUT, 'two-views-mobile.svg'), join(OUT, 'today-mobile.svg'));
