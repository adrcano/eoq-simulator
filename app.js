const BASE = {
  demand: 405000,
  orderCost: 4000000,
  holdingCost: 3600,
  currentQ: 45000,
};

const inputs = {
  demand: document.getElementById('demandInput'),
  orderCost: document.getElementById('orderCostInput'),
  holdingCost: document.getElementById('holdingCostInput'),
  currentQ: document.getElementById('currentQInput'),
};

const outputs = {
  demand: document.getElementById('demandOutput'),
  orderCost: document.getElementById('orderCostOutput'),
  holdingCost: document.getElementById('holdingCostOutput'),
  currentQ: document.getElementById('currentQOutput'),
};

const nf0 = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
const nf2 = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const formatCOP = (value) => `COP ${nf0.format(Math.round(value))}`;
const formatUnits = (value) => `${nf0.format(Math.round(value))} units`;

function getModel() {
  return {
    demand: Number(inputs.demand.value),
    orderCost: Number(inputs.orderCost.value),
    holdingCost: Number(inputs.holdingCost.value),
    currentQ: Number(inputs.currentQ.value),
  };
}

function eoq(d, s, h) {
  return Math.sqrt((2 * d * s) / h);
}

function orderingCost(d, s, q) {
  return (d / q) * s;
}

function holdingCost(h, q) {
  return (q / 2) * h;
}

function totalCost(d, s, h, q) {
  return orderingCost(d, s, q) + holdingCost(h, q);
}

function updateOutputs(model, qStar) {
  outputs.demand.value = `${nf0.format(model.demand)} units`;
  outputs.orderCost.value = formatCOP(model.orderCost);
  outputs.holdingCost.value = formatCOP(model.holdingCost);
  outputs.currentQ.value = formatUnits(model.currentQ);

  const orderCostEOQ = orderingCost(model.demand, model.orderCost, qStar);
  const holdCostEOQ = holdingCost(model.holdingCost, qStar);
  const totalEOQ = orderCostEOQ + holdCostEOQ;
  const ordersPerYear = model.demand / qStar;
  const avgInventory = qStar / 2;

  const currentOrderCost = orderingCost(model.demand, model.orderCost, model.currentQ);
  const currentHoldCost = holdingCost(model.holdingCost, model.currentQ);
  const currentTotal = currentOrderCost + currentHoldCost;
  const saving = currentTotal - totalEOQ;

  document.getElementById('eoqMetric').textContent = formatUnits(qStar);
  document.getElementById('ordersMetric').textContent = nf2.format(ordersPerYear);
  document.getElementById('avgInventoryMetric').textContent = formatUnits(avgInventory);
  document.getElementById('totalCostMetric').textContent = formatCOP(totalEOQ);

  document.getElementById('currentQValue').textContent = formatUnits(model.currentQ);
  document.getElementById('currentOrderingCost').textContent = formatCOP(currentOrderCost);
  document.getElementById('currentHoldingCost').textContent = formatCOP(currentHoldCost);
  document.getElementById('currentTotalCost').textContent = formatCOP(currentTotal);

  document.getElementById('eoqQValue').textContent = formatUnits(qStar);
  document.getElementById('eoqOrderingCost').textContent = formatCOP(orderCostEOQ);
  document.getElementById('eoqHoldingCost').textContent = formatCOP(holdCostEOQ);
  document.getElementById('eoqTotalCost').textContent = formatCOP(totalEOQ);

  const savingValue = document.getElementById('savingValue');
  const savingText = document.getElementById('savingText');
  if (saving >= 0) {
    savingValue.textContent = formatCOP(saving);
    savingText.textContent = 'The EOQ policy lowers total relevant cost compared with the current order quantity.';
  } else {
    savingValue.textContent = formatCOP(Math.abs(saving));
    savingText.textContent = 'The current order quantity is currently closer to the cost minimum than the calculated EOQ display range suggests.';
  }

  const demandDirection = model.demand > BASE.demand ? 'higher' : model.demand < BASE.demand ? 'lower' : 'unchanged';
  const orderDirection = model.orderCost > BASE.orderCost ? 'higher' : model.orderCost < BASE.orderCost ? 'lower' : 'unchanged';
  const holdingDirection = model.holdingCost > BASE.holdingCost ? 'higher' : model.holdingCost < BASE.holdingCost ? 'lower' : 'unchanged';

  document.getElementById('dynamicInsight').innerHTML = `
    <strong>Sensitivity insight</strong><br>
    Demand is <b>${demandDirection}</b>, ordering cost is <b>${orderDirection}</b>, and holding cost is <b>${holdingDirection}</b> versus the base case. The resulting EOQ is <b>${formatUnits(qStar)}</b>.
  `;
}

function drawChart(model, qStar) {
  const svg = document.getElementById('costChart');
  const width = 920;
  const height = 520;
  const margin = { top: 36, right: 34, bottom: 70, left: 92 };
  const plotW = width - margin.left - margin.right;
  const plotH = height - margin.top - margin.bottom;

  const qMax = Math.max(80000, qStar * 2.5, model.currentQ * 1.45);
  const qMin = Math.max(100, qMax / 160);
  const points = 120;
  const data = [];

  for (let i = 0; i <= points; i++) {
    const q = qMin + ((qMax - qMin) * i) / points;
    data.push({
      q,
      ordering: orderingCost(model.demand, model.orderCost, q),
      holding: holdingCost(model.holdingCost, q),
      total: totalCost(model.demand, model.orderCost, model.holdingCost, q),
    });
  }

  const maxYRaw = Math.max(...data.flatMap(d => [d.ordering, d.holding, d.total]));
  const maxY = maxYRaw * 1.08;

  const x = q => margin.left + ((q - qMin) / (qMax - qMin)) * plotW;
  const y = cost => margin.top + plotH - (cost / maxY) * plotH;

  const pathFor = key => data.map((d, i) => `${i === 0 ? 'M' : 'L'} ${x(d.q).toFixed(2)} ${y(d[key]).toFixed(2)}`).join(' ');

  const yTicks = 5;
  const xTicks = 6;
  let html = '';

  html += `<rect x="0" y="0" width="${width}" height="${height}" fill="#ffffff" rx="16"/>`;

  for (let i = 0; i <= yTicks; i++) {
    const value = (maxY * i) / yTicks;
    const yy = y(value);
    html += `<line x1="${margin.left}" x2="${width - margin.right}" y1="${yy}" y2="${yy}" stroke="#e7edf5" stroke-width="1"/>`;
    html += `<text x="${margin.left - 14}" y="${yy + 4}" text-anchor="end" font-size="12" fill="#64748b">${formatCompactCOP(value)}</text>`;
  }

  for (let i = 0; i <= xTicks; i++) {
    const value = qMin + ((qMax - qMin) * i) / xTicks;
    const xx = x(value);
    html += `<line x1="${xx}" x2="${xx}" y1="${margin.top}" y2="${margin.top + plotH}" stroke="#f1f4f8" stroke-width="1"/>`;
    html += `<text x="${xx}" y="${height - margin.bottom + 26}" text-anchor="middle" font-size="12" fill="#64748b">${nf0.format(Math.round(value))}</text>`;
  }

  html += `<line x1="${margin.left}" x2="${margin.left}" y1="${margin.top}" y2="${margin.top + plotH}" stroke="#93a4bb"/>`;
  html += `<line x1="${margin.left}" x2="${width - margin.right}" y1="${margin.top + plotH}" y2="${margin.top + plotH}" stroke="#93a4bb"/>`;

  html += `<path d="${pathFor('ordering')}" fill="none" stroke="#2563eb" stroke-width="3"/>`;
  html += `<path d="${pathFor('holding')}" fill="none" stroke="#0f9f6e" stroke-width="3"/>`;
  html += `<path d="${pathFor('total')}" fill="none" stroke="#7c3aed" stroke-width="4"/>`;

  const eoqX = x(qStar);
  const eoqY = y(totalCost(model.demand, model.orderCost, model.holdingCost, qStar));
  const currentX = x(model.currentQ);
  const currentY = y(totalCost(model.demand, model.orderCost, model.holdingCost, model.currentQ));

  html += `<line x1="${eoqX}" x2="${eoqX}" y1="${margin.top}" y2="${margin.top + plotH}" stroke="#155eef" stroke-dasharray="7 6" stroke-width="2"/>`;
  html += `<circle cx="${eoqX}" cy="${eoqY}" r="7" fill="#155eef" stroke="#fff" stroke-width="3"/>`;
  html += `<rect x="${Math.min(eoqX + 10, width - 200)}" y="${Math.max(eoqY - 52, 16)}" width="170" height="42" rx="9" fill="#155eef"/>`;
  html += `<text x="${Math.min(eoqX + 22, width - 188)}" y="${Math.max(eoqY - 27, 41)}" fill="#fff" font-size="13" font-weight="700">EOQ: ${nf0.format(Math.round(qStar))}</text>`;

  if (model.currentQ >= qMin && model.currentQ <= qMax) {
    html += `<line x1="${currentX}" x2="${currentX}" y1="${margin.top}" y2="${margin.top + plotH}" stroke="#dc2626" stroke-dasharray="4 5" stroke-width="2"/>`;
    html += `<circle cx="${currentX}" cy="${currentY}" r="6" fill="#dc2626" stroke="#fff" stroke-width="3"/>`;
    html += `<text x="${currentX}" y="${Math.max(currentY - 14, 16)}" text-anchor="middle" fill="#b91c1c" font-size="12" font-weight="700">Current Q</text>`;
  }

  html += `<text x="${margin.left + plotW / 2}" y="${height - 18}" text-anchor="middle" font-size="14" font-weight="700" fill="#334155">Order quantity (units)</text>`;
  html += `<text x="22" y="${margin.top + plotH / 2}" text-anchor="middle" transform="rotate(-90 22 ${margin.top + plotH / 2})" font-size="14" font-weight="700" fill="#334155">Annual cost (COP)</text>`;

  svg.innerHTML = html;
}

function formatCompactCOP(value) {
  if (value >= 1_000_000_000) return `COP ${(value / 1_000_000_000).toFixed(1)}B`;
  if (value >= 1_000_000) return `COP ${(value / 1_000_000).toFixed(0)}M`;
  if (value >= 1_000) return `COP ${(value / 1_000).toFixed(0)}K`;
  return `COP ${Math.round(value)}`;
}

function render() {
  const model = getModel();
  const qStar = eoq(model.demand, model.orderCost, model.holdingCost);
  updateOutputs(model, qStar);
  drawChart(model, qStar);
}

Object.values(inputs).forEach(input => input.addEventListener('input', render));

document.getElementById('resetBtn').addEventListener('click', () => {
  inputs.demand.value = BASE.demand;
  inputs.orderCost.value = BASE.orderCost;
  inputs.holdingCost.value = BASE.holdingCost;
  inputs.currentQ.value = BASE.currentQ;
  render();
});

render();
