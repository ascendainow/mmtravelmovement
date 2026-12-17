/* Website designer business card pop-up (Ascend AI NOW, LLC) */
(function () {
  var credit = document.querySelector('.footer-credit');
  if (!credit) return;

  var font = document.createElement('link');
  font.rel = 'stylesheet';
  font.href = 'https://fonts.googleapis.com/css2?family=Allura&display=swap';
  document.head.appendChild(font);

  var css = document.createElement('style');
  css.textContent = [
    '#designerTrigger{background:none;border:0;padding:0;min-height:44px;cursor:pointer;font:inherit;color:inherit}',
    '#designerTrigger strong{color:#C9A84C;text-decoration:underline;text-underline-offset:4px}',
    '#designerTrigger:hover strong,#designerTrigger:focus-visible strong{color:#fff}',
    '#designerCard{border:0;padding:0;width:min(948px,95vw);max-height:94dvh;overflow:auto;overscroll-behavior:contain;background:transparent;color:#1a1a1a}',
    '#designerCard::backdrop{background:rgba(10,20,40,.75);backdrop-filter:blur(5px)}',
    'body:has(#designerCard[open]){overflow:hidden}',
    '#designerCard .creatorWrap{padding:64px 24px 28px}',
    '#designerCard .close{position:absolute;z-index:3;right:12px;top:44px;width:44px;height:44px;border-radius:50%;border:1px solid #fffa;background:#fff;color:#112c52;font:normal 30px/1 Arial;cursor:pointer;box-shadow:0 2px 14px #0002}',
    '#designerCard .creator{display:grid;grid-template-columns:32% 1fr;max-width:900px;margin:auto;position:relative;isolation:isolate;border-radius:24px;background:linear-gradient(112deg,#e6f6ff,#fff 65%);box-shadow:0 5px 0 #c7dcf0;text-align:left}',
    '#designerCard .creatorPortrait{position:relative;background:linear-gradient(145deg,#1048ad,#082357);border-radius:24px 50% 10% 24px;border-right:5px solid #ff862b}',
    '#designerCard .creatorPortrait img{position:absolute;bottom:0;left:-13%;width:126%;height:120%;object-fit:contain;object-position:50% 40%;filter:drop-shadow(8px 3px 9px #05163550);transition:transform .35s ease}',
    '#designerCard .creator:hover .creatorPortrait img{transform:scale(1.035)}',
    '#designerCard .creatorCopy{padding:20px 26px 26px 52px;min-width:0}',
    '#designerCard .creatorTop,#designerCard .designerLinks{display:flex;align-items:center;flex-wrap:wrap;gap:0 20px}',
    '#designerCard .creatorTop{justify-content:space-between;font:bold 12px/1.5 Arial,sans-serif;letter-spacing:1.5px;text-transform:uppercase;color:#174da6}',
    '#designerCard .creatorTop img{width:120px;height:80px;object-fit:contain;margin-right:18px}',
    '#designerCard h2{margin:0;color:#082961;font:normal clamp(39px,4.6vw,58px)/1.16 Allura,"Snell Roundhand","Brush Script MT",cursive;letter-spacing:0}',
    '#designerCard p{margin:1px 0 5px;font-size:18px;font-weight:bold;color:#1a1a1a}',
    '#designerCard .expertise{line-height:1.45;color:#304d72;font-size:16px}',
    '#designerCard .designerLinks a{display:inline-flex;align-items:center;min-height:44px;font-size:16px;color:#094392;text-underline-offset:4px;overflow-wrap:anywhere}',
    '#designerCard .designerLinks.actions{margin-top:12px;gap:12px}',
    '#designerCard .actions a{font-weight:bold;border:1px solid #16489d;border-radius:26px;text-decoration:none;padding:10px 18px}',
    '#designerCard .actions a:first-child{background:#1049a5;color:#fff}',
    '#designerCard .actions a:hover{box-shadow:0 3px 0 #ff862b}',
    '@media(max-width:800px){#designerCard .creatorWrap{padding:52px 10px 14px}#designerCard .creator{display:block;text-align:center;max-width:500px}#designerCard .creatorPortrait{height:144px;border-radius:24px 24px 50% 50%;border-bottom:4px solid #ff862b;border-right:0}#designerCard .creatorPortrait img{width:100%;height:128%;left:0}#designerCard .creatorCopy{padding:6px 12px 18px}#designerCard .creatorTop,#designerCard .designerLinks{justify-content:center;gap:3px 14px}#designerCard .creatorTop{flex-direction:column-reverse;font-size:10px;margin-bottom:4px}#designerCard .creatorTop img{margin:0;width:92px;height:60px}#designerCard .close{top:50px}#designerCard h2{font-size:clamp(32px,8vw,44px)}#designerCard p{font-size:16px}#designerCard .designerLinks.actions{gap:5px;margin-top:5px}#designerCard .designerLinks a{font-size:15px}}',
    '@media(prefers-reduced-motion:reduce){#designerCard .creatorPortrait img{transition:none}}'
  ].join('');
  document.head.appendChild(css);

  credit.innerHTML = '<button type="button" id="designerTrigger" aria-haspopup="dialog" aria-controls="designerCard">Website Designed by <strong>Ascend AI NOW, LLC</strong></button>';

  var vcard = 'data:text/vcard;charset=utf-8,BEGIN%3AVCARD%0D%0AVERSION%3A3.0%0D%0AN%3ASmith%3BAlexis%3BS.%3BDr.%3B%0D%0AFN%3ADr.%20Alexis%20S.%20Smith%0D%0AORG%3AAscend%20AI%20NOW%E2%84%A2%0D%0ATITLE%3AFounder%20%26%20CEO%0D%0AEMAIL%3BTYPE%3DWORK%3Aceo%40ascendainow.com%0D%0ATEL%3BTYPE%3DWORK%2CVOICE%3A%2B19102279073%0D%0AURL%3Ahttps%3A%2F%2Fwww.ascendainow.com%2F%0D%0AEND%3AVCARD%0D%0A';

  var dialog = document.createElement('dialog');
  dialog.id = 'designerCard';
  dialog.setAttribute('aria-labelledby', 'designerName');
  dialog.innerHTML =
    '<button type="button" class="close" aria-label="Close business card">&times;</button>' +
    '<aside class="creatorWrap" aria-label="Website designer contact"><div class="creator">' +
    '<div class="creatorPortrait"><img src="https://ascendainow.com/assets/people/alexis-smith-popout-mirror.webp" alt="Dr. Alexis S. Smith"></div>' +
    '<div class="creatorCopy"><div class="creatorTop"><span>Meet the website designer</span><img src="https://ascendainow.com/assets/branding/ascend-ai-now-logo-official.webp" alt="Ascend AI NOW™"></div>' +
    '<h2 id="designerName">Dr. Alexis S. Smith</h2><p>Founder &amp; CEO, Ascend AI NOW™</p>' +
    '<div class="expertise">AI Ethics and Governance Strategist</div>' +
    '<div class="designerLinks"><a href="mailto:ceo@ascendainow.com">ceo@ascendainow.com</a><a href="tel:+19102279073">910-227-9073</a><a href="https://www.ascendainow.com/" target="_blank" rel="noopener">AscendAINOW.com ↗</a><a href="https://www.linkedin.com/in/alexisssmith/" target="_blank" rel="noopener">LinkedIn ↗</a></div>' +
    '<div class="designerLinks actions"><a href="https://ascendainow.com/contact/#form" target="_blank" rel="noopener">Contact the designer ↗</a><a download="Ascend-AI-NOW.vcf" href="' + vcard + '">Save contact ↓</a></div>' +
    '</div></div></aside>';
  document.body.appendChild(dialog);

  var trigger = document.getElementById('designerTrigger');
  var returnTo = null;
  function open() {
    if (!dialog.open) { returnTo = document.activeElement; dialog.showModal(); dialog.querySelector('.close').focus(); }
    dialog.scrollTop = 0;
  }
  trigger.addEventListener('click', open);
  dialog.querySelector('.close').addEventListener('click', function () { dialog.close(); });
  dialog.addEventListener('click', function (e) {
    if (e.target === dialog || e.target.classList.contains('creatorWrap')) dialog.close();
  });
  dialog.addEventListener('close', function () {
    var el = returnTo && returnTo !== document.body ? returnTo : trigger;
    returnTo = null;
    if (el.isConnected) el.focus();
    if (location.hash === '#designer') history.replaceState(null, '', location.pathname + location.search);
  });
  function route() { if (location.hash === '#designer') open(); else if (dialog.open) dialog.close(); }
  window.addEventListener('hashchange', route);
  route();
})();
