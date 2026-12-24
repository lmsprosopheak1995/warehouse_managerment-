// បញ្ជីស្តុក និងបន្ថែមសម្ភារៈ
let stock = [];

async function loadStock() {
  const { data, error } = await db.from('stock').select('*').order('code');
  if (error) return say(error.message, true);
  stock = data;
  drawStock();
  $('mat').innerHTML = '<option value="">ជ្រើសរើសសម្ភារៈ</option>' + data.filter(m => m.active).map(m =>
    `<option value="${m.id}">${esc([m.code, m.name, m.color, m.size].filter(Boolean).join(' '))} (${m.balance} ${esc(m.unit)})</option>`).join('');
}

function drawStock() {
  const q = $('search').value.toLowerCase();
  $('stockT').innerHTML = table(['កូដ','ឈ្មោះ','ប្រភេទ','ពណ៌','ទំហំ','នៅសល់','ខ្នាត', ''],
    stock.filter(m => (m.active || $('showHidden').checked) && `${m.code} ${m.name} ${m.color ?? ''}`.toLowerCase().includes(q)).map(m => {
      const low = Number(m.balance) <= Number(m.min_stock) ? 'low' : '';
      return `<tr><td>${esc(m.code)}</td><td>${esc(m.name)}</td><td>${esc(m.category)}</td><td>${esc(m.color)}</td><td>${esc(m.size)}</td><td class="${low}">${m.balance}${low ? ' (ជិតអស់)' : ''}</td><td>${esc(m.unit)}</td><td>${role === 'viewer' ? '' : `<button data-edit="${m.id}">កែ</button> <button data-hide="${m.id}">${m.active ? 'លាក់' : 'បង្ហាញវិញ'}</button>`}</td></tr>`;
    }).join(''));
}

$('search').oninput = drawStock;
$('addMat').onsubmit = e => { e.preventDefault(); save(e.target, 'materials', r => r.min_stock ??= 0); };
