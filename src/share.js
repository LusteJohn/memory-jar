export async function saveNoteImage(text, title) {
  const W = 720;
  const H = 960;
  const dpr = 2;
  const c = document.createElement('canvas');
  c.width = W * dpr;
  c.height = H * dpr;
  const x = c.getContext('2d');
  x.scale(dpr, dpr);

  x.fillStyle = '#3b1830';
  x.fillRect(0, 0, W, H);
  x.fillStyle = '#fbf1da';
  x.fillRect(40, 60, W - 80, H - 120);

  x.fillStyle = '#2e1426';
  x.font = 'italic 22px Georgia, serif';
  x.fillText(title, 70, 110);

  x.font = '24px Georgia, serif';
  const max = W - 140;
  const words = String(text).split(/\s+/);
  let line = '';
  let y = 160;
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (x.measureText(test).width > max) {
      x.fillText(line, 70, y);
      y += 34;
      line = w;
    } else {
      line = test;
    }
    if (y > H - 140) break;
  }
  x.fillText(line, 70, y);

  const url = c.toDataURL('image/png');
  if (navigator.share) {
    try {
      const blob = await (await fetch(url)).blob();
      const file = new File([blob], 'memory-note.png', { type: 'image/png' });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title });
        return;
      }
    } catch {}
  }
  const a = document.createElement('a');
  a.href = url;
  a.download = 'memory-note.png';
  a.click();
}
