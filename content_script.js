import whitelist from './whitelist';

(function removeFundingChoicesNodes() {
  const selectorCandidates = [
    'iframe',
    'script',
    'div',
    'link',
    'img'
  ];

  if (whitelist.some((domain) => window.location.hostname.includes(domain))) {
    return;
  }

  function matchesFundingChoices(node) {
    try {
      const attrs = ['src', 'href', 'data', 'data-src', 'data-href'];
      for (const a of attrs) {
        if (node.getAttribute && node.getAttribute(a) && node.getAttribute(a).includes('fundingchoices')) {
          return true;
        }
      }
      if (node.innerHTML && node.innerHTML.includes && node.innerHTML.includes('fundingchoices')) {
        return true;
      }
      if (node.src && typeof node.src === 'string' && node.src.includes('fundingchoices')) return true;
      if (node.href && typeof node.href === 'string' && node.href.includes('fundingchoices')) return true;
    } catch (e) {
      // ignore cross-origin access errors
    }
    return false;
  }

  function scanAndRemove() {
    selectorCandidates.forEach(sel => {
      document.querySelectorAll(sel).forEach(n => {
        if (matchesFundingChoices(n)) {
          n.remove();
        }
      });
    });
  }

  scanAndRemove();

  const obs = new MutationObserver((mutations) => {
    for (const m of mutations) {
      for (const n of m.addedNodes) {
        if (n.nodeType === Node.ELEMENT_NODE) {
          if (matchesFundingChoices(n)) {
            n.remove();
          } else {
            n.querySelectorAll && n.querySelectorAll('*').forEach(el => {
              if (matchesFundingChoices(el)) el.remove();
            });
          }
        }
      }
    }
  });

  obs.observe(document.documentElement || document.body, { childList: true, subtree: true });
})();