// លំហូរ៖ បើកពីឃ្លាំងធំ → ចែកឱ្យក្រុមដេរ

// ក្រុមដេរ (ចង់ប្តូរឈ្មោះ ឬចំនួន កែនៅទីនេះ)
const GROUPS = Array.from({ length: 15 }, (_, i) => 'ក្រុម ' + (i + 1));

const pick = document.createElement('select');
pick.name = pick.id = 'line';
pick.innerHTML = '<option value="">ជ្រើសរើសក្រុមដេរ</option>' + GROUPS.map(g => `<option>${g}</option>`).join('');
$('line').replaceWith(pick);

// ប្រអប់ដែលត្រូវបំពេញ តាមប្រភេទប្រតិបត្តិការ
function setFields() {
  const type = $('type').value, form = $('addMove');
  const toGroup = type === 'out' || type === 'return';
  $('line').hidden = !toGroup;
  $('line').required = toGroup;
  if (!toGroup) $('line').value = '';
  for (const n of ['supplier', 'invoice_no']) form.elements[n].hidden = true;
  for (const n of ['ut_no', 'style']) form.elements[n].required = type !== 'adjust';
}
$('type').onchange = setFields;
$('addMove').addEventListener('reset', () => setTimeout(setFields));
setFields();

async function allMovements() {
  const all = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db.from('movements')
      .select('type, qty, ut_no, style, line, material_id, materials(code,color,size,unit)')
      .order('id').range(from, from + 999);
    if (error) throw error;
    all.push(...data);
    if (data.length < 1000) return all;
  }
}

let sumRows = [];
function drawSummary() {
  const q = $('sumSearch').value.toLowerCase();
  // 15 ក្រុមតាមលំដាប់ រួចឈ្មោះចាស់ផ្សេងទៀត (បើមាន)
  const groups = [...new Set([...GROUPS, ...sumRows.flatMap(r => Object.keys(r.groups))])];
  const num = n => Math.round(n * 100) / 100;
  $('sumT').innerHTML = table(['UT','Style','Code','Color','Size','ខ្នាត','បើកពីឃ្លាំងធំ', ...groups.map(esc), 'កែតម្រូវ','នៅសល់'],
    sumRows.filter(r => `${r.ut} ${r.style} ${r.m.code}`.toLowerCase().includes(q)).map(r => {
      const left = num(r.got + r.adjust - Object.values(r.groups).reduce((a, b) => a + b, 0));
      return '<tr>' + [r.ut, r.style, r.m.code, r.m.color, r.m.size, r.m.unit, num(r.got),
        ...groups.map(g => g in r.groups ? num(r.groups[g]) : ''), num(r.adjust) || '']
        .map(c => `<td>${esc(c)}</td>`).join('') + `<td class="${left < 0 ? 'low' : ''}">${left}</td></tr>`;
    }).join(''));
}
$('sumSearch').oninput = drawSummary;

document.querySelector('[data-v="summary"]').addEventListener('click', async () => {
  try {
    const map = new Map();
    for (const v of await allMovements()) {
      const ut = v.ut_no ?? '', style = v.style ?? '', key = JSON.stringify([ut, style, v.material_id]);
      if (!map.has(key)) map.set(key, { ut, style, m: v.materials, got: 0, adjust: 0, groups: {} });
      const r = map.get(key), qty = Number(v.qty);
      if (v.type === 'in') r.got += qty;
      else if (v.type === 'adjust') r.adjust += qty;
      else {
        const g = v.line ?? '(គ្មានក្រុម)';
        r.groups[g] = (r.groups[g] ?? 0) + (v.type === 'out' ? qty : -qty);
      }
    }
    sumRows = [...map.values()].sort((a, b) => (a.ut + a.style).localeCompare(b.ut + b.style));
    drawSummary();
  } catch (err) { say(err.message, true); }
});

document.querySelector('[data-v="move"]').addEventListener('click', setFields);
