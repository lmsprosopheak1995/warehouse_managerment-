// ស្តុកពេញលេញ៖ Date, UT, Style និងចំនួន
let movs = [];

// ប្រអប់បន្ថែមក្នុងផ្ទាំង "បន្ថែមសម្ភារៈ"
$('addMat').querySelector('button').insertAdjacentHTML('beforebegin', `
  <label>Date / Time <input type="datetime-local" name="moved_at" required></label>
  <label>UT <input name="ut_no" required></label>
  <label>Style <input name="style" required></label>
  <label>ចំនួនចូល <input name="qty" type="number" min="0.01" step="0.01" required></label>`);

$('importBar').firstElementChild.addEventListener('click', () => {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  $('addMat').elements.moved_at.value = now.toISOString().slice(0, 16);
});

$('addMat').onsubmit = async e => {
  e.preventDefault();
  const form = e.target, btn = form.querySelector('button');
  const f = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, v.trim() || null]));
  const { moved_at, ut_no, style, qty, ...material } = f;
  material.min_stock ??= 0;
  let m = stock.find(x => x.code.toLowerCase() === material.code.toLowerCase());
  const existed = !!m;
  if (m && (m.unit !== material.unit || !m.active))
    return say(`កូដ ${m.code} មានរួចហើយ (ខ្នាត ${m.unit}${m.active ? '' : ', បានលាក់'})`, true);
  if (m && !confirm(`កូដ ${m.code} (${m.name}) មានរួចហើយ។ បញ្ចូលចំនួនបន្ថែមលើកូដនេះ?`)) return;
  btn.disabled = true;
  try {
    if (!m) {
      const { data, error } = await db.from('materials').insert(material).select('id').single();
      if (error) throw error;
      m = data;
    }
    const { error } = await db.from('movements').insert({
      material_id: m.id, type: 'in', qty, moved_at: new Date(moved_at).toISOString(),
      ut_no: ut_no.toUpperCase(), style: style.toUpperCase()
    });
    if (error) throw new Error((existed ? '' : 'កូដបានរក្សាទុក តែចំនួនមិនទាន់ចូល។ ') + error.message);
    form.reset();
    await loadStock();
    say('បានរក្សាទុក');
  } catch (err) {
    await loadStock();
    say('រក្សាទុកមិនបាន៖ ' + err.message, true);
  } finally {
    btn.disabled = false;
  }
};

// តារាងស្តុក៖ មួយជួរ ក្នុងមួយ Code + UT + Style
drawStock = () => {
  const q = $('search').value.toLowerCase(), num = n => Math.round(n * 100) / 100;
  const rows = stock.filter(m => m.active || $('showHidden').checked).flatMap(m => {
    const groups = new Map();
    for (const v of movs.filter(v => v.material_id === m.id)) {
      const key = JSON.stringify([v.ut_no, v.style]);
      if (!groups.has(key)) groups.set(key, { m, ut: v.ut_no, style: v.style, date: null, got: 0, used: 0 });
      const r = groups.get(key), n = Number(v.qty);
      if (v.type === 'in' || v.type === 'adjust') r.got += n;
      else r.used += v.type === 'out' ? n : -n;
      if (v.type === 'in' && (!r.date || v.moved_at > r.date)) r.date = v.moved_at;
    }
    return groups.size ? [...groups.values()] : [{ m, got: 0, used: 0 }];
  }).filter(r => `${r.m.code} ${r.m.name} ${r.m.color ?? ''} ${r.ut ?? ''} ${r.style ?? ''}`.toLowerCase().includes(q));

  $('stockT').innerHTML = table(['Date / Time','Code','UT','Style','Color','ប្រភេទ / Tape','Size / សេរី','ឈ្មោះ','ចូល','ចែកក្រុមដេរ','នៅសល់','ខ្នាត',''],
    rows.map(r => {
      const m = r.m, low = Number(m.balance) <= Number(m.min_stock);
      const cells = [r.date ? new Date(r.date).toLocaleString('en-GB') : '', m.code, r.ut, r.style, m.color, m.category, m.size, m.name, num(r.got), num(r.used)];
      return '<tr>' + cells.map(c => `<td>${esc(c)}</td>`).join('') +
        `<td class="${low ? 'low' : ''}">${num(r.got - r.used)}${low ? ' (ជិតអស់)' : ''}</td><td>${esc(m.unit)}</td><td>` +
        (role === 'viewer' ? '' : `<button data-edit="${m.id}">កែ</button> <button data-hide="${m.id}">${m.active ? 'លាក់' : 'បង្ហាញវិញ'}</button>`) + '</td></tr>';
    }).join(''));
};
$('search').oninput = $('showHidden').onchange = drawStock;

const loadMaterials = loadStock;
loadStock = async () => {
  const all = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db.from('movements')
      .select('material_id, type, qty, moved_at, ut_no, style').order('id').range(from, from + 999);
    if (error) return say(error.message, true);
    all.push(...data);
    if (data.length < 1000) break;
  }
  movs = all;
  await loadMaterials();
};
if (!$('stock').hidden) loadStock();

// តារាងមានជួរឈរច្រើន៖ ពង្រីកទំព័រ
document.querySelector('main').style.maxWidth = '1400px';
