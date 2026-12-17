// scripts/build-content.js
// Renders the client-editable content in /content/*.json into the static HTML pages.
// The Ascend AI NOW Client Portal edits those JSON files; Netlify runs this script on every
// deploy (see netlify.toml), so the live site always matches what the client published.
//
// Editable regions in the HTML are wrapped in marker comments:
//   <!--cms:KEY-->...<!--/cms:KEY-->
// Everything between a pair of markers is replaced on every build. Edit content in /content,
// not between the markers, or the next build will overwrite it.
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const read = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, 'content', f), 'utf8'));

// ---------- text helpers ----------
// Editors type plain text. **word** = bold, *word* = italic, a line break = <br>.
function esc(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function attr(s) {
  return esc(s).replace(/"/g, '&quot;');
}
function rich(s) {
  return esc(s)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/\r?\n/g, '<br>');
}
function cssUrl(u) {
  return String(u || '').replace(/['()\\]/g, encodeURI);
}
function slug(s) {
  return String(s || '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'item';
}
const visible = (x) => x && x.hidden !== true;

// ---------- trips ----------
function tripCard(t) {
  const d = (icon, html, cls) =>
    '<div class="trip-detail' + (cls ? ' ' + cls : '') + '"><span class="td-i"><i class="fas ' + icon + '"></i></span> ' + html + '</div>\n';
  let h = '<div class="trip-card-full" id="' + attr(t.id || slug(t.title)) + '">\n';
  h += '<div class="trip-img-full" style="background:url(\'' + attr(cssUrl(t.image)) + '\') center/cover no-repeat;">\n';
  if (t.badge) h += '<span class="trip-badge-pill">' + esc(t.badge) + '</span>\n';
  h += '</div>\n<div class="trip-body-full">\n';
  h += '<h3>' + esc(t.title) + '</h3>\n';
  if (t.description) h += '<p class="trip-desc">' + rich(t.description) + '</p>\n';
  if (t.dates) h += d('fa-calendar-alt', rich(t.dates));
  if (t.leader) h += d('fa-user-tie', 'Group Leader: <strong>' + esc(t.leader) + '</strong>');
  if (t.price) h += d('fa-tag', rich(t.price));
  if (t.deposit) h += d('fa-credit-card', 'Deposit: ' + rich(t.deposit));
  if (t.finalPayment) h += d('fa-hourglass-half', 'Final Payment: ' + rich(t.finalPayment));
  if (t.alert) h += d('fa-fire', rich(t.alert), 'spots-critical');
  if (t.includes) h += '<div class="trip-includes-box"><strong>Includes:</strong> ' + rich(t.includes) + '</div>\n';
  if (t.excludes) h += '<div class="trip-includes-box"><strong>Excludes:</strong> ' + rich(t.excludes) + '</div>\n';
  if (t.departure && t.showCountdown !== false)
    h += '<div class="trip-countdown"><span class="cd-label-top">Departure In</span><span class="cd-number" data-target="' + attr(t.departure) + '">0</span><span class="cd-unit">Days</span></div>\n';
  h += '<div style="margin-top:1.25rem;"><a href="' + attr(t.buttonLink || '/contact') + '" class="btn-gold full"><i class="fas fa-plane"></i> ' + esc(t.buttonLabel || 'Book My Spot') + '</a></div>\n';
  h += '</div>\n</div>\n';
  return h;
}
function tripsSection(trips) {
  const years = [];
  const byYear = {};
  for (const t of trips.filter(visible)) {
    const y = String(t.year || (t.departure || '').slice(0, 4) || 'Upcoming');
    if (!byYear[y]) { byYear[y] = []; years.push(y); }
    byYear[y].push(t);
  }
  years.sort();
  let h = '';
  for (const y of years) {
    h += '<div class="section-center trips-year-heading">\n<span class="section-eyebrow">Future Group Trips</span>\n';
    h += '<h2 class="section-title">' + esc(/^\d{4}$/.test(y) ? y + ' Group Trips' : y) + '</h2>\n</div>\n';
    h += '<div class="trips-grid-full">\n' + byYear[y].map(tripCard).join('') + '</div>\n';
  }
  return h;
}
function homeTrips(trips) {
  const pad = (n) => ' '.repeat(n);
  return trips.filter((t) => visible(t) && t.home && t.home.show)
    .sort((a, b) => (a.home.order || 99) - (b.home.order || 99)).map((t) => {
    const hm = t.home;
    return pad(20) + '<div class="trip-card">\n' +
      pad(30) + '<div class="trip-img" style="background-image:url(\'' + attr(cssUrl(hm.image || t.image)) + '\')"></div>\n' +
      pad(30) + '<div class="trip-body">\n' +
      pad(44) + '<span class="trip-badge">' + esc(hm.badge || t.badge || '') + '</span>\n' +
      pad(44) + '<h3>' + esc(hm.title || t.title) + '</h3>\n' +
      pad(44) + '<p>' + rich(hm.summary || '') + '</p>\n' +
      pad(44) + '<div class="trip-meta"><i class="fas fa-calendar"></i> ' + esc(hm.when || '') + ' &nbsp;|&nbsp; <i class="fas fa-users"></i> ' + esc(hm.spots || 'Limited Spots') + '</div>\n' +
      pad(44) + '<a href="trips.html#' + attr(t.id || slug(t.title)) + '" class="btn-gold-sm">LEARN MORE</a>\n' +
      pad(30) + '</div>\n' +
      pad(20) + '</div>\n';
  }).join('');
}

// ---------- testimonials ----------
function testiPage(list) {
  return list.filter((t) => visible(t) && t.showOnPage !== false).map((t) =>
    '        <div class="testi-card-full"><span class="testi-stars">' + '&#9733;'.repeat(Math.max(1, Math.min(5, t.stars || 5))) +
    '</span><blockquote>"' + rich(t.quote) + '"</blockquote><div class="testi-name">' + esc(t.name) +
    '</div><div class="testi-trip">' + esc(t.trip || '') + '</div></div>\n').join('');
}
function testiHome(list) {
  const pad = (n) => ' '.repeat(n);
  return list.filter((t) => visible(t) && t.showOnHome).map((t) =>
    pad(20) + '<div class="testi-card">\n' +
    pad(30) + '<div class="stars">' + '<i class="fas fa-star"></i>'.repeat(Math.max(1, Math.min(5, t.stars || 5))) + '</div>\n' +
    pad(30) + '<p>"' + rich(t.quote) + '"</p>\n' +
    pad(30) + '<div class="testi-author"><strong>— ' + esc(t.name) + '</strong></div>\n' +
    pad(20) + '</div>\n').join('');
}

// ---------- announcements ----------
function activeAnnouncements(list) {
  const today = new Date().toISOString().slice(0, 10);
  return list.filter((a) => visible(a) && (!a.date || a.date <= today) && (!a.expires || a.expires >= today))
    .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
}
function fmtDate(iso) {
  if (!iso) return '';
  const d = new Date(iso + 'T12:00:00Z');
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}
function newsCard(a) {
  let h = '<article class="news-card" id="' + attr(a.id || slug(a.title)) + '">\n';
  if (a.image) h += '<div class="news-img" style="background-image:url(\'' + attr(cssUrl(a.image)) + '\')"></div>\n';
  h += '<div class="news-body">\n';
  if (a.date) h += '<time class="news-date" datetime="' + attr(a.date) + '">' + esc(fmtDate(a.date)) + '</time>\n';
  h += '<h3>' + esc(a.title) + '</h3>\n';
  h += String(a.body || '').split(/\n\s*\n/).filter(Boolean).map((p) => '<p>' + rich(p.trim()) + '</p>\n').join('');
  if (a.buttonLabel && a.buttonLink) h += '<a href="' + attr(a.buttonLink) + '" class="btn-gold">' + esc(a.buttonLabel) + '</a>\n';
  h += '</div>\n</article>\n';
  return h;
}
function newsHome(list) {
  const items = activeAnnouncements(list).filter((a) => a.showOnHome !== false).slice(0, 3);
  if (!items.length) return '';
  let h = '<section class="news-home">\n<div class="news-home-inner">\n<p class="section-eyebrow center">LATEST NEWS</p>\n';
  h += '<div class="news-home-list">\n';
  for (const a of items) {
    h += '<a class="news-home-item" href="news.html#' + attr(a.id || slug(a.title)) + '">';
    if (a.date) h += '<span class="news-date">' + esc(fmtDate(a.date)) + '</span>';
    h += '<strong>' + esc(a.title) + '</strong><span class="news-more">Read more <i class="fas fa-arrow-right"></i></span></a>\n';
  }
  h += '</div>\n</div>\n</section>\n';
  return h;
}
function newsPage(list) {
  const items = activeAnnouncements(list);
  if (!items.length) return '<p class="news-empty">No announcements right now. Check back soon, or <a href="/contact">contact Melody</a> about upcoming trips.</p>\n';
  return '<div class="news-list">\n' + items.map(newsCard).join('') + '</div>\n';
}

// ---------- apply ----------
const site = read('site.json');
const pages = read('pages.json');
const trips = read('trips.json');
const testimonials = read('testimonials.json');
const announcements = read('announcements.json');

const pageText = {};
for (const sec of pages.sections || []) for (const f of sec.fields || []) pageText[f.key] = f;

const regions = {
  'trips-list': () => tripsSection(trips),
  'trips-home': () => homeTrips(trips),
  'testimonials-page': () => testiPage(testimonials),
  'testimonials-home': () => testiHome(testimonials),
  'news-home': () => newsHome(announcements),
  'news-page': () => newsPage(announcements),
};

const BASE = { phoneDisplay: '470-246-8349', phoneDigits: '4702468349', email: 'info@mmtravelmovement.com' };

function applyAll(html, file) {
  const missing = [];
  html = html.replace(/<!--cms:([\w.-]+)-->([\s\S]*?)<!--\/cms:\1-->/g, (m, key, inner) => {
    let out;
    if (regions[key]) out = regions[key]();
    else if (pageText[key]) out = rich(pageText[key].value);
    else { missing.push(key); return m; }
    return '<!--cms:' + key + '-->' + out + '<!--/cms:' + key + '-->';
  });
  if (missing.length) console.warn('  ' + file + ': no content for ' + missing.join(', '));

  // Contact details and social links are site-wide.
  const digits = String(site.phone || '').replace(/[^\d+]/g, '');
  if (site.phone) html = html.split(BASE.phoneDisplay).join(esc(site.phone)).split('tel:' + BASE.phoneDigits).join('tel:' + digits);
  if (site.email) html = html.split(BASE.email).join(esc(site.email));
  // Social icons in the footer are rebuilt from the saved links (empty links are left out).
  const social = [['facebook', 'Facebook', 'fa-facebook-f'], ['instagram', 'Instagram', 'fa-instagram'], ['youtube', 'YouTube', 'fa-youtube']]
    .filter(([net]) => site[net])
    .map(([net, label, ic]) => '<a href="' + attr(site[net]) + '" target="_blank" rel="noopener" aria-label="' + label + '"><i class="fab ' + ic + '"></i></a>').join('');
  if (social) html = html.replace(/(<div class="footer-social">)[\s\S]*?(<\/div>)/g, (m, a, b) => a + social + b);
  return html;
}

if (require.main === module) {
  const files = fs.readdirSync(ROOT).filter((f) => f.endsWith('.html'));
  for (const f of files) {
    const p = path.join(ROOT, f);
    const before = fs.readFileSync(p, 'utf8');
    const after = applyAll(before, f);
    if (after !== before) { fs.writeFileSync(p, after); console.log('Updated ' + f); }
  }
  console.log('Content build complete: ' + trips.filter(visible).length + ' trips, ' + testimonials.filter(visible).length + ' testimonials, ' + activeAnnouncements(announcements).length + ' active announcements.');
}

module.exports = { rich, esc, applyAll };
