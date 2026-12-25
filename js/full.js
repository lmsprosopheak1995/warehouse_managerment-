// ស្តុកពេញលេញ៖ Date, UT, Style និងចំនួន
let movs = [];

// ប្រអប់បន្ថែមក្នុងផ្ទាំង "បន្ថែមសម្ភារៈ"
const SIZES = ['XS','S','M','L','XL','XXL','1X','2X','3X'];
const qtyInput = name => `<input name="${name}" type="number" min="0" step="0.01">`;
$('addMat').elements.size.remove();
$('addMat').querySelector('button').insertAdjacentHTML('beforebegin', `
  <label>Date / Time <input type="datetime-local" name="moved_at" required></label>
  <label>UT <input name="ut_no" required></label>
  <label>Style <input name="style" required></label>
  <fieldset style="grid-column:1/-1;display:grid;grid-template-columns:repeat(auto-fit,minmax(80px,1fr));gap:8px">
    <legend>ចំនួនចូលតាម Size</legend>
    ${SIZES.map(z => `<label>${z} ${qtyInput('q_' + z)}</label>`).join('')}
    <label>Size ផ្សេង <input name="other_size"></label>
    <label>ចំនួន Size ផ្សេង ${qtyInput('other_qty')}</label>
    <label>គ្មាន Size ${qtyInput('no_size')}</label>
  </fieldset>`);

$('importBar').firstElementChild.addEventListener('click', () => {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  $('addMat').elements.moved_at.value = now.toISOString().slice(0, 16);
});

$('addMat').onsubmit = async e => {
  e.preventDefault();
  const form = e.target, btn = form.querySelector('button');
  const f = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, v.trim() || null]));
  const sizes = SIZES.map(z => ({ size: z, qty: Number(f['q_' + z]) }));
  if (Number(f.other_qty) > 0 && !f.other_size) return say('សូមបំពេញឈ្មោះ Size ផ្សេង', true);
  sizes.push({ size: f.other_size?.toUpperCase(), qty: Number(f.other_qty) }, { size: null, qty: Number(f.no_size) });
  const filled = sizes.filter(x => x.qty > 0);
  if (!filled.length) return say('សូមបញ្ចូលចំនួនយ៉ាងតិចមួយ Size', true);
  btn.disabled = true;
  const { code, name, category, color, unit, min_stock } = f;
  const { error } = await db.rpc('add_stock', {
    material: { code, name, category, color, unit, min_stock }, sizes: filled,
    p_date: new Date(f.moved_at).toISOString(), p_ut: f.ut_no.toUpperCase(), p_style: f.style.toUpperCase()
  });
  btn.disabled = false;
  if (error) return say('រក្សាទុកមិនបាន៖ ' + error.message, true);
  form.reset();
  await loadStock();
  say(`បានរក្សាទុក ${filled.length} Size`);
};

// ដាក់ជាក្រុមតាម UT + Style សម្រាប់មួយមុខសម្ភារៈ (ប្រើទាំងក្នុងតារាងសង្ខេប និងក្នុងផ្ទាំង "មើល")
function utStyleGroups(m) {
  const groups = new Map();
  for (const v of movs.filter(v => v.material_id === m.id)) {
    const key = JSON.stringify([v.ut_no, v.style]);
    if (!groups.has(key)) groups.set(key, { ut: v.ut_no, style: v.style, date: null, got: 0, used: 0 });
    const r = groups.get(key), n = Number(v.qty);
    if (v.type === 'in' || v.type === 'adjust') r.got += n;
    else r.used += v.type === 'out' ? n : -n;
    if (v.type === 'in' && (!r.date || v.moved_at > r.date)) r.date = v.moved_at;
  }
  return [...groups.values()];
}

// តារាងស្តុក៖ មួយជួរ ក្នុងមួយ Code + UT + Style + ពណ៌ — Size ច្រើនបង្រួមក្នុងជួរតែមួយ (មួយបន្ទាត់ក្នុងមួយក្រឡា)
drawStock = () => {
  const q = $('search').value.toLowerCase(), num = n => Math.round(n * 100) / 100;
  const order = m => { const i = SIZES.indexOf(m.size); return i < 0 ? SIZES.length : i; };
  const sorted = stock.filter(m => m.active || $('showHidden').checked)
    .sort((a, b) => a.code.localeCompare(b.code) || (a.color ?? '').localeCompare(b.color ?? '') || order(a) - order(b));
  const ut = $('utFilter').value;
  const flat = sorted.flatMap(m => {
    const groups = utStyleGroups(m);
    return (groups.length ? groups : [{ ut: null, style: null, date: null, got: 0, used: 0 }]).map(g => ({ m, ...g }));
  }).filter(r => (!ut || r.ut === ut) && `${r.m.code} ${r.m.color ?? ''} ${r.ut ?? ''} ${r.style ?? ''}`.toLowerCase().includes(q));

  // ក្រុមខាងក្រៅ៖ Code + UT + Style (សម្រាប់បញ្ចូលគ្នា/rowspan) — ក្រុមខាងក្នុង៖ ពណ៌ (Size ផ្សេងៗ ក្លាយជាបន្ទាត់ក្នុងក្រឡាតែមួយ)
  const tops = new Map();
  for (const r of flat) {
    const topKey = JSON.stringify([r.m.code, r.ut, r.style]);
    if (!tops.has(topKey)) tops.set(topKey, { code: r.m.code, ut: r.ut, style: r.style, colors: new Map() });
    const top = tops.get(topKey), colorKey = r.m.color ?? '';
    if (!top.colors.has(colorKey)) top.colors.set(colorKey, { color: r.m.color, category: r.m.category, items: [] });
    top.colors.get(colorKey).items.push(r);
  }

  const body = [];
  let no = 0;
  for (const top of tops.values()) {
    no++;
    const groups = [...top.colors.values()], n = groups.length;
    groups.forEach((g, idx) => {
      const lastDate = g.items.reduce((d, r) => r.date && (!d || r.date > d) ? r.date : d, null);
      const line = render => g.items.map(r => `<div class="ln">${render(r)}</div>`).join('');
      let tr = idx === 0 ? '<tr class="topgroup">' : '<tr>';
      if (idx === 0) {
        tr += `<td rowspan="${n}">${esc(no)}</td><td rowspan="${n}">${esc(top.code)}</td>` +
          `<td rowspan="${n}">${top.ut ? `<button class="link" data-utfilter="${esc(top.ut)}">${esc(top.ut)}</button>` : '-'}</td>` +
          `<td rowspan="${n}">${esc(top.style ?? '-')}</td>`;
      }
      tr += `<td>${esc(g.color)}</td><td>${esc(g.category)}</td>` +
        `<td>${line(r => esc(r.m.size ?? '-'))}</td>` +
        `<td>${line(r => `${esc(num(r.used))} ${esc(r.m.unit)}`)}</td>` +
        `<td>${line(r => {
          const left = num(r.got - r.used), low = left <= Number(r.m.min_stock);
          return `<span${low ? ' class="low"' : ''}>${esc(left)} ${esc(r.m.unit)}</span>`;
        })}</td>` +
        `<td>${line(r => {
          const low = num(r.got - r.used) <= Number(r.m.min_stock);
          return `<span${low ? ' class="low"' : ''}>${low ? 'ជិតអស់' : 'ធម្មតា'}</span>`;
        })}</td>` +
        `<td>${lastDate ? new Date(lastDate).toLocaleString('en-GB') : '-'}</td>` +
        `<td>${line(r => {
          const m = r.m;
          return `<button data-view="${m.id}" data-ut="${esc(r.ut ?? '')}" data-style="${esc(r.style ?? '')}">មើល</button>` +
            (role === 'viewer' ? '' : ` <button data-edit="${m.id}">កែ</button> <button data-hide="${m.id}">${m.active ? 'លាក់' : 'បង្ហាញវិញ'}</button>`);
        })}</td></tr>`;
      body.push(tr);
    });
  }
  $('stockT').innerHTML = table(['No.','Code','UT','Style','ពណ៌','ប្រភេទ','Size / សេរី','បើកទៅក្រុមដេរ','នៅសល់','ស្ថានភាព','ទទួលចូលចុងក្រោយ',''], body.join(''));
};
$('search').oninput = $('showHidden').onchange = $('utFilter').onchange = drawStock;
document.addEventListener('click', e => {
  if (e.target.dataset.utfilter) { $('utFilter').value = e.target.dataset.utfilter; drawStock(); }
});

function fillUtFilter() {
  const keep = $('utFilter').value;
  const uts = [...new Set(movs.map(v => v.ut_no).filter(Boolean))].sort();
  $('utFilter').innerHTML = '<option value="">គ្រប់ UT</option>' + uts.map(u => `<option${u === keep ? ' selected' : ''}>${esc(u)}</option>`).join('');
}

const loadMaterials = loadStock;
loadStock = async () => {
  const all = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db.from('movements')
      .select('material_id, type, qty, moved_at, ut_no, style, line, receiver, remark, doc_no').order('id').range(from, from + 999);
    if (error) return say(error.message, true);
    all.push(...data);
    if (data.length < 1000) break;
  }
  movs = all;
  fillUtFilter();
  await loadMaterials();
};
if (!$('stock').hidden) loadStock();

// តារាងមានជួរឈរច្រើន៖ ពង្រីកទំព័រ
document.querySelector('main').style.maxWidth = '1400px';
