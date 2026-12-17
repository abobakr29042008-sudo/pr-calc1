const $ = (id) => document.getElementById(id);
const timeInput = $('studyTime');
const slider = $('studySlider');
const validation = $('validation');
const model = (x) => -2 * x * x + 16 * x + 35;
const derivative = (x) => -4 * x + 16;
const fmt = (n) => Number(n).toFixed(1);

function drawChart(x) {
  const svg = $('chart');
  const W = 900, H = 360, pad = { l: 52, r: 22, t: 20, b: 42 };
  const xMin = 0, xMax = 10, yMin = 0, yMax = 75;
  const sx = (v) => pad.l + (v - xMin) / (xMax - xMin) * (W - pad.l - pad.r);
  const sy = (v) => H - pad.b - (v - yMin) / (yMax - yMin) * (H - pad.t - pad.b);
  let path = '';
  for (let i = 0; i <= 100; i++) { const t = i / 10; path += `${i ? 'L' : 'M'}${sx(t).toFixed(1)},${sy(model(t)).toFixed(1)} `; }
  const grid = [];
  for (let y = 0; y <= 75; y += 15) grid.push(`<line x1="${pad.l}" y1="${sy(y)}" x2="${W-pad.r}" y2="${sy(y)}" stroke="#352c4c" stroke-width="1"/><text x="${pad.l-12}" y="${sy(y)+4}" fill="#746d8d" font-size="10" text-anchor="end" font-family="DM Mono">${y}</text>`);
  for (let t = 0; t <= 10; t += 2) grid.push(`<line x1="${sx(t)}" y1="${pad.t}" x2="${sx(t)}" y2="${H-pad.b}" stroke="#2c2542" stroke-width="1"/><text x="${sx(t)}" y="${H-16}" fill="#746d8d" font-size="10" text-anchor="middle" font-family="DM Mono">${t}h</text>`);
  const selectedY = model(x), criticalX = 4, criticalY = model(4), samePoint = Math.abs(x - criticalX) < 0.01;
  const labels = samePoint
    ? `<text x="${sx(4)+12}" y="${sy(criticalY)-14}" fill="#e9b6d2" font-size="11" font-family="DM Mono">YOU + MAX · (4, 67)</text>`
    : `<text x="${sx(4)+12}" y="${sy(criticalY)-12}" fill="#ff9bc9" font-size="11" font-family="DM Mono">MAX · (4, 67)</text><text x="${Math.min(sx(x)+10,W-120)}" y="${sy(selectedY)-13}" fill="#a8f2fc" font-size="11" font-family="DM Mono">YOU · (${fmt(x)}, ${fmt(selectedY)})</text>`;
  svg.innerHTML = `${grid.join('')}<path d="${path}" fill="none" stroke="#c7f36b" stroke-width="3" stroke-linecap="round"/><line x1="${sx(4)}" y1="${sy(criticalY)}" x2="${sx(4)}" y2="${H-pad.b}" stroke="#ff6fb5" stroke-dasharray="4 5" opacity=".65"/><circle cx="${sx(4)}" cy="${sy(criticalY)}" r="6" fill="#ff6fb5" stroke="#17132b" stroke-width="3"/><line x1="${sx(x)}" y1="${sy(selectedY)}" x2="${sx(x)}" y2="${H-pad.b}" stroke="#6ee7f7" stroke-dasharray="3 5" opacity=".55"/><circle cx="${sx(x)}" cy="${sy(selectedY)}" r="7" fill="#6ee7f7" stroke="#17132b" stroke-width="3"/>${labels}`;
}

function calculate() {
  const x = Number(timeInput.value);
  if (!Number.isFinite(x) || x < 0 || x > 10) {
    validation.textContent = 'Enter a study time between 0 and 10 hours.';
    timeInput.classList.add('invalid');
    return;
  }
  validation.textContent = '';
  timeInput.classList.remove('invalid');
  slider.value = x;
  const y = model(x), rate = derivative(x), difference = Math.max(0, 67 - y);
  $('timeResult').textContent = fmt(x);
  $('performanceResult').textContent = fmt(y);
  $('rateResult').textContent = `${rate >= 0 ? '+' : ''}${fmt(rate)}`;
  $('differenceResult').textContent = fmt(difference);
  $('comparisonBar').style.width = `${Math.min(100, difference / 67 * 100)}%`;
  let title, text;
  if (Math.abs(rate) < 0.05) { title = 'You’re at the modeled sweet spot.'; text = 'At 4 hours, the derivative is zero: the curve reaches its maximum modeled performance. More time in this model would begin to reduce the result.'; }
  else if (rate > 0) { title = 'More study time is still helping.'; text = `At ${fmt(x)} hours, the positive rate of change means the model is still rising. The curve predicts improvement as you move toward 4 hours.`; }
  else { title = 'The model says the curve is declining.'; text = `At ${fmt(x)} hours, the negative rate of change means additional time lowers the modeled result. The turning point was at 4 hours.`; }
  $('decisionTitle').textContent = title;
  $('decisionText').textContent = text;
  drawChart(x);
}

slider.addEventListener('input', () => { timeInput.value = slider.value; calculate(); });
timeInput.addEventListener('input', () => { if (timeInput.value !== '') { slider.value = Math.max(0, Math.min(10, timeInput.value)); } });
timeInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') calculate(); });
$('calculateBtn').addEventListener('click', calculate);
calculate();
