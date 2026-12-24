// កែ និងលាក់សម្ភារៈ
let editId = null;

$('showHidden').onchange = drawStock;
$('cancel').onclick = () => $('editBox').close();

$('stockT').onclick = async e => {
  const { edit, hide } = e.target.dataset;
  const m = stock.find(x => x.id == (edit || hide));
  if (!m) return;
  if (edit) {
    editId = m.id;
    $('editErr').textContent = '';
    for (const el of $('editForm').elements) if (el.name) el.value = m[el.name] ?? '';
    return $('editBox').showModal();
  }
  if (m.active && !confirm(`លាក់ ${m.code}? ស្តុកនៅសល់ ${m.balance} ${m.unit}`)) return;
  const { error } = await db.from('materials').update({ active: !m.active }).eq('id', m.id);
  if (error) return say(error.message, true);
  await loadStock();
  say(m.active ? 'បានលាក់' : 'បានបង្ហាញវិញ');
};

$('editForm').onsubmit = async e => {
  e.preventDefault();
  const row = Object.fromEntries([...new FormData(e.target)].map(([k, v]) => [k, v.trim() || null]));
  const { error } = await db.from('materials').update(row).eq('id', editId);
  if (error) return $('editErr').textContent = error.message;
  $('editBox').close();
  await loadStock();
  say('បានកែរួច');
};
