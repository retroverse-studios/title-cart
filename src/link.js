// A person's own address for the QR code. Runs in the page, before anything is made, and again
// in the worker. Only https, nothing hidden in it, and short enough for the code.
export const LONGEST = 78;
export function ownLink(typed) {
  const t = typed.trim(), no = (error) => ({ error }); if (!t) return no('Type or paste the address of the manual, or choose No code.');
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(t) && !/^https:\/\//i.test(t)) return no('Only addresses that begin with https:// can go in the code.');
  let u; try { u = new URL(/^https:\/\//i.test(t) ? t : 'https://' + t); } catch { return no('That is not a web address. It should look like https://example.com/manual'); }
  if (u.protocol !== 'https:' || u.username || u.password || /\s/.test(t) || !/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(u.hostname) || /^[\d.]+$/.test(u.hostname)) return no('That is not a web address we can use. It should look like https://example.com/manual');
  if (u.href.length > LONGEST) return no(`That address is ${u.href.length} characters long, and ${LONGEST} fit in the code. Look for a shorter one.`);
  return { url: u.href, host: u.hostname };
}
