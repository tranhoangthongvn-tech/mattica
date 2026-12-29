/* Tách tiêu đề thành từng ký tự để hiện lần lượt, giữ nguyên chữ cho trình đọc màn hình */
export function tachChu(e) {
  const doc = e.textContent.replace(/\s+/g, ' ').trim(); let n = 0;
  const di = (nut, vao) => { for (const c of [...nut.childNodes]) { if (c.nodeType === 3) { c.textContent.split(/(\s+)/).forEach(w => { if (!w) return; if (/^\s+$/.test(w)) return void vao.append(' '); const t = document.createElement('span'); t.className = 'tu'; for (const k of w.normalize('NFC')) { const s = document.createElement('span'); s.className = 'kt'; s.style.setProperty('--n', n++); s.textContent = k; t.append(s); } vao.append(t); }); } else if (c.nodeName === 'BR') vao.append(document.createElement('br')); else { const m = c.cloneNode(false); di(c, m); vao.append(m); } } };
  const b = document.createElement('span'); b.setAttribute('aria-hidden', 'true'); di(e, b); e.replaceChildren(b); e.setAttribute('aria-label', doc); if (!/^H\d$/.test(e.nodeName)) e.setAttribute('role', 'heading');
}
