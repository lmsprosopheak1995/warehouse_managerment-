// UT និង Style ជ្រើសរើសពីស្តុក
function chosenIds() {
  return stock.filter(m => groupKey(m) === $('mat').value).map(m => m.id);
}

// ប្តូរប្រអប់វាយ ទៅជាបញ្ជីជ្រើស (ពេលចែក សងវិញ ឬកែតម្រូវ)
function setPick(name, label, values) {
  let el = moveForm.elements[name];
  const value = el.value, list = $('type').value !== 'in' && values.length > 0;
  if (list !== (el.tagName === 'SELECT')) {
    const next = document.createElement(list ? 'select' : 'input');
    next.name = name;
    next.required = el.required;
    next.onchange = refreshPick;
    if (!list) next.value = value;
    el.replaceWith(next);
    el = next;
  }
  if (!list) return;
  el.innerHTML = `<option value="">ជ្រើសរើស ${label}</option>` + values.map(v => `<option>${esc(v)}</option>`).join('');
  el.value = values.includes(value) ? value : values.length === 1 ? values[0] : '';
}

function refreshPick() {
  const ids = chosenIds();
  const inStock = movs.filter(v => ids.includes(v.material_id));
  const unique = a => [...new Set(a.filter(Boolean))].sort();
  setPick('ut_no', 'UT', unique(inStock.map(v => v.ut_no)));
  const ut = moveForm.elements.ut_no.value;
  setPick('style', 'Style', unique(inStock.filter(v => !ut || v.ut_no === ut).map(v => v.style)));

  // ចំនួនដែលមាន សម្រាប់ UT + Style ដែលបានជ្រើស
  const style = moveForm.elements.style.value;
  sizeBox.querySelectorAll('input').forEach(input => {
    const m = stock.find(x => x.id == input.dataset.id);
    let have = Number(m.balance);
    if ($('type').value === 'out' && ut && style) {
      const left = inStock.filter(v => v.material_id === m.id && v.ut_no === ut && v.style === style)
        .reduce((sum, v) => sum + (v.type === 'out' ? -v.qty : Number(v.qty)), 0);
      have = Math.max(0, Math.min(have, Math.round(left * 100) / 100));
      input.max = have;
    }
    input.parentNode.querySelector('small').textContent = `(មាន ${have} ${m.unit})`;
  });
}
new MutationObserver(refreshPick).observe(sizeBox, { childList: true });
