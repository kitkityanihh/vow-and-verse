// Replies and guests for one wedding, kept in this browser.
// To go live, swap the four functions at the bottom for calls to a server.
const VV = (() => {
  const cfg = JSON.parse(document.getElementById('wedding').textContent);
  const key = (k) => `vow-and-verse:${cfg.slug}:${k}`;
  const read = (k, fallback) => { try { return JSON.parse(localStorage.getItem(key(k))) ?? fallback; } catch { return fallback; } };
  const write = (k, v) => { try { localStorage.setItem(key(k), JSON.stringify(v)); return true; } catch { return false; } };

  return {
    cfg,
    replies: () => read('replies', cfg.examples),
    guests: () => read('guests', cfg.guests),
    saveGuests: (list) => write('guests', list),
    saveReplies: (list) => write('replies', list),
    mine: () => read('mine', null),
    setMine: (id) => write('mine', id),
    // One reply per code, or per reply already sent from this browser
    saveReply(r) {
      const list = this.replies();
      const at = list.findIndex((x) => (r.code ? x.code === r.code : x.id === r.id));
      if (at >= 0) { r.id = list[at].id; list[at] = r; } else list.unshift(r);
      return write('replies', list) && this.setMine(r.id);
    },
    reset() { ['replies', 'guests', 'mine'].forEach((k) => { try { localStorage.removeItem(key(k)); } catch {} }); },
    newId: () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    closed: () => Date.now() > new Date(`${cfg.rsvpBy} 23:59:59 GMT+0800`).getTime(),
  };
})();
