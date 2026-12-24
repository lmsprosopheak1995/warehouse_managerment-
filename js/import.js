// នាំចូលសម្ភារៈពី Excel
const keyOf = m => JSON.stringify([m.code, m.color ?? '', m.size ?? ''].map(x => x.toLowerCase()));
const COLS = { code:'កូដ', name:'ឈ្មោះ', category:'ប្រភេទ', color:'ពណ៌', size:'ទំហំ', unit:'ខ្នាត', min_stock:'ស្តុកអប្បបរមា', qty:'ស្តុកដើម' };

$('template').onclick = () => {
  const sheet = XLSX.utils.aoa_to_sheet([Object.values(COLS)]);
  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, sheet, 'materials');
  XLSX.writeFile(book, 'materials-template.xlsx');
};

$('file').onchange = async e => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    const book = XLSX.read(await file.arrayBuffer(), file.name.toLowerCase().endsWith('.csv') ? { type:'array', codepage:65001 } : { type:'array' });
    const data = XLSX.utils.sheet_to_json(book.Sheets[book.SheetNames[0]], { defval:'' });
    const seen = new Set(stock.map(keyOf));
    const items = [], errors = [];
    data.forEach(r => {
      const row = {};
      for (const [key, label] of Object.entries(COLS)) row[key] = String(r[label] ?? '').trim() || null;
      const line = r.__rowNum__ + 1;
      row.min_stock = Number(row.min_stock ?? 0);
      row.qty = Number(row.qty ?? 0);
      if (!row.code || !row.name || !row.category || !row.unit) errors.push(`ជួរ ${line}៖ ខ្វះ កូដ ឈ្មោះ ប្រភេទ ឬខ្នាត`);
      else if (!(row.min_stock >= 0) || !(row.qty >= 0)) errors.push(`ជួរ ${line}៖ ចំនួនមិនត្រឹមត្រូវ`);
      else if (seen.has(keyOf(row))) errors.push(`ជួរ ${line}៖ កូដ ${row.code} ស្ទួន`);
      else { seen.add(keyOf(row)); items.push(row); }
    });
    if (errors.length) return say(`មិនទាន់នាំចូលទេ មានកំហុស ${errors.length}៖ ` + errors.slice(0, 5).join(' | '), true);
    if (!items.length) return say('រកមិនឃើញទិន្នន័យ សូមប្រើគំរូ Excel', true);
    if (!confirm(`នាំចូលសម្ភារៈ ${items.length} មុខ?`)) return;
    const { data: count, error } = await db.rpc('import_materials', { items });
    if (error) return say('នាំចូលមិនបាន៖ ' + error.message, true);
    await loadStock();
    say(`បាននាំចូល ${count} មុខ`);
  } catch (err) {
    say('អានឯកសារមិនបាន៖ ' + err.message, true);
  } finally {
    e.target.value = '';
  }
};

// អ្នកមើលមិនឃើញប្រអប់នាំចូល
new MutationObserver(() => $('importBar').hidden = role === 'viewer').observe($('stockT'), { childList:true });
