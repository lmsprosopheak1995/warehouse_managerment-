// ផ្ទាំង "បើកទៅក្រុមដេរ"៖ បញ្ចូលច្រើន Size ក្នុងពេលតែមួយ
const moveForm = $('addMove');
moveForm.closest('dialog').querySelector('h3').textContent = 'បើកទៅក្រុមដេរ';
moveForm.elements.qty.remove();
$('mSize').parentNode.hidden = true;
$('mat').removeAttribute('name');

const sizeBox = document.createElement('fieldset');
sizeBox.style.cssText = 'grid-column:1/-1;display:grid;grid-template-columns:repeat(auto-fit,minmax(90px,1fr));gap:8px';
moveForm.querySelector('button').before(sizeBox);

const groupKey = m => JSON.stringify([m.code, m.color ?? '']);
const rank = m => { const i = SIZES.indexOf(m.size); return i < 0 ? SIZES.length : i; };

function drawSizes() {
  const list = stock.filter(m => m.active && groupKey(m) === $('mat').value).sort((a, b) => rank(a) - rank(b));
  $('mColor').value = list[0]?.color ?? '';
  $('mCat').value = list[0]?.category ?? '';
  const type = $('type').value;
  sizeBox.innerHTML = '<legend>ចំនួនតាម Size</legend>' + (list.map(m =>
    `<label>${esc(m.size ?? 'គ្មាន Size')} <small>(មាន ${m.balance} ${esc(m.unit)})</small>
     <input type="number" step="0.01" data-id="${m.id}" ${type === 'adjust' ? '' : 'min="0"'} ${type === 'out' ? `max="${m.balance}"` : ''}></label>`
  ).join('') || '<span>សូមជ្រើស Code ជាមុន</span>');
}
$('mat').onchange = drawSizes;
$('type').addEventListener('change', drawSizes);
moveForm.addEventListener('reset', () => setTimeout(drawSizes));

// បញ្ជី Code មួយជួរ ក្នុងមួយ Code + Color
const loadAll = loadStock;
loadStock = async () => {
  const chosen = $('mat').value;
  await loadAll();
  const groups = new Map(stock.filter(m => m.active).map(m => [groupKey(m), m]));
  $('mat').innerHTML = '<option value="">ជ្រើសរើសសម្ភារៈ</option>' + [...groups].map(([k, m]) =>
    `<option value="${esc(k)}">${esc([m.code, m.name, m.color].filter(Boolean).join(' '))}</option>`).join('');
  $('mat').value = groups.has(chosen) ? chosen : '';
  drawSizes();
};

moveForm.onsubmit = async e => {
  e.preventDefault();
  const f = Object.fromEntries([...new FormData(moveForm)].map(([k, v]) => [k, v.trim() || null]));
  for (const k of ['ut_no', 'style']) f[k] = f[k]?.toUpperCase() ?? null;
  f.moved_at = new Date(f.moved_at).toISOString();
  const picked = [...sizeBox.querySelectorAll('input')].filter(i => Number(i.value) !== 0)
    .map(i => ({ material_id: Number(i.dataset.id), qty: Number(i.value) }));
  if (!picked.length) return say('សូមបញ្ចូលចំនួនយ៉ាងតិចមួយ Size', true);
  const btn = moveForm.querySelector('button');
  btn.disabled = true;
  // លេខឯកសារ ស្វ័យប្រវត្តិ ដូច ERP (ឧ. OUT202612-0007) — តម្រូវឱ្យដំណើរការ sql/supabase_doc_no.sql ជាមុន
  const { data: docNo, error: docErr } = await db.rpc('next_doc_no', { p_type: f.type });
  if (docErr) { btn.disabled = false; return say('បង្កើតលេខឯកសារមិនបាន៖ ' + docErr.message, true); }
  const rows = picked.map(r => ({ ...f, ...r, doc_no: docNo }));
  const { error } = await db.from('movements').insert(rows); // ចូលទាំងអស់ ឬមិនចូលសោះ
  btn.disabled = false;
  if (error) return say('រក្សាទុកមិនបាន៖ ' + error.message, true);
  moveForm.reset();
  await loadStock();
  say(`បានរក្សាទុកឯកសារលេខ ${docNo} (${rows.length} Size)`);
  openDoc(docNo);
};

document.querySelector('[data-v="move"]').addEventListener('click', drawSizes);
