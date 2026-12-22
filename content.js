// Runs inside web pages. Gives Jarvis eyes (snapshot) and hands (click, type, scroll, media).
(() => {
  if (window.__jarvisLoaded) return;
  window.__jarvisLoaded = true;

  const SELECTOR =
    'a[href],button,input,textarea,select,summary,[role="button"],[role="link"],[role="tab"],' +
    '[role="menuitem"],[role="checkbox"],[contenteditable=""],[contenteditable="true"]';
  let registry = new Map();

  const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();

  function isVisible(el) {
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return false;
    const s = getComputedStyle(el);
    return s.visibility !== 'hidden' && s.display !== 'none' && s.opacity !== '0';
  }

  function labelOf(el) {
    return clean(
      el.getAttribute('aria-label') || el.innerText || el.value || el.placeholder || el.title || el.alt
    ).slice(0, 80);
  }

  function snapshot() {
    registry = new Map();
    const all = [...document.querySelectorAll(SELECTOR)].filter(isVisible);
    const vh = innerHeight;
    const inView = new Set(
      all.filter((e) => {
        const r = e.getBoundingClientRect();
        return r.bottom > 0 && r.top < vh;
      })
    );
    const ordered = [...inView, ...all.filter((e) => !inView.has(e))].slice(0, 70);
    const elements = ordered.map((el, i) => {
      const id = i + 1;
      registry.set(id, el);
      const item = { id, tag: el.tagName.toLowerCase(), label: labelOf(el) };
      if (el.type && el.tagName === 'INPUT') item.type = el.type;
      if (el.href) item.href = el.href.slice(0, 90);
      if (!inView.has(el)) item.offscreen = true;
      return item;
    });
    return {
      title: document.title,
      url: location.href,
      scroll: { y: Math.round(scrollY), max: Math.max(0, document.documentElement.scrollHeight - innerHeight) },
      text: (document.body?.innerText || '').replace(/\n{3,}/g, '\n\n').slice(0, 2500),
      elements,
    };
  }

  function getEl(id) {
    const el = registry.get(Number(id));
    if (!el || !el.isConnected) throw new Error('Element not found. Call read_page again for fresh ids.');
    return el;
  }

  function doClick(id) {
    const el = getEl(id);
    el.scrollIntoView({ block: 'center' });
    el.focus?.();
    el.click();
    return 'Clicked: ' + labelOf(el);
  }

  function doType(id, text, submit) {
    const el = getEl(id);
    if (el.type === 'password') throw new Error('Jarvis never types into password fields.');
    el.scrollIntoView({ block: 'center' });
    el.focus();
    if (el.tagName === 'SELECT') {
      const opt = [...el.options].find((o) => clean(o.text).toLowerCase().includes(String(text).toLowerCase()));
      if (!opt) throw new Error('No matching option.');
      el.value = opt.value;
      el.dispatchEvent(new Event('change', { bubbles: true }));
      return 'Selected: ' + clean(opt.text);
    }
    if (el.isContentEditable) {
      document.execCommand('selectAll');
      document.execCommand('insertText', false, text);
    } else {
      const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, text);
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    }
    if (submit) {
      if (el.form?.requestSubmit) el.form.requestSubmit();
      else
        for (const type of ['keydown', 'keypress', 'keyup'])
          el.dispatchEvent(new KeyboardEvent(type, { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true }));
    }
    return 'Typed into: ' + labelOf(el);
  }

  function doScroll(direction) {
    const step = innerHeight * 0.8;
    if (direction === 'top') scrollTo({ top: 0, behavior: 'smooth' });
    else if (direction === 'bottom') scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' });
    else scrollBy({ top: direction === 'up' ? -step : step, behavior: 'smooth' });
    return 'Scrolled ' + direction;
  }

  async function doMedia(command, value) {
    const v = [...document.querySelectorAll('video,audio')].sort(
      (a, b) => (b.videoWidth * b.videoHeight || 0) - (a.videoWidth * a.videoHeight || 0)
    )[0];
    if (!v) throw new Error('No video or audio on this page.');
    const n = Number(value);
    switch (command) {
      case 'play': await v.play(); break;
      case 'pause': v.pause(); break;
      case 'toggle': v.paused ? await v.play() : v.pause(); break;
      case 'mute': v.muted = true; break;
      case 'unmute': v.muted = false; break;
      case 'seek': v.currentTime = Math.max(0, v.currentTime + n); break;
      case 'set_time': v.currentTime = n; break;
      case 'speed': v.playbackRate = n; break;
      case 'volume': v.volume = Math.min(1, Math.max(0, n)); break;
      default: throw new Error('Unknown media command: ' + command);
    }
    return { paused: v.paused, muted: v.muted, time: Math.round(v.currentTime), duration: Math.round(v.duration || 0) };
  }

  chrome.runtime.onMessage.addListener((m, _sender, send) => {
    const run = async () => {
      switch (m.type) {
        case 'snapshot': return snapshot();
        case 'click': return doClick(m.id);
        case 'type': return doType(m.id, m.text, m.submit);
        case 'scroll': return doScroll(m.direction);
        case 'media': return doMedia(m.command, m.value);
      }
    };
    run().then(send, (e) => send({ error: e.message }));
    return true;
  });
})();
