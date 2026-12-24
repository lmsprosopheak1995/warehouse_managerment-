// របាយការណ៍ និង CSV
const TYPES = {in:'ចូល', out:'ចេញ', return:'ត្រឡប់ចូល', adjust:'កែតម្រូវ'};
let rows = [];

$('show').onclick = async () => {
  rows = [];
  const { data, error } = await db.from('movements')
    .select('*, materials(code,name,unit,color,category,size)')
    .gte('moved_at', new Date($('from').value + 'T00:00:00').toISOString())
    .lte('moved_at', new Date($('to').value + 'T23:59:59.999').toISOString())
    .order('moved_at');
  if (error) return say(error.message, true);
  rows = data.map(r => [new Date(r.moved_at).toLocaleString('en-GB'), r.doc_no ?? '', r.materials.code, r.ut_no, r.style,
    r.materials.color, r.materials.category, r.materials.size, TYPES[r.type], r.materials.name,
    r.qty, r.materials.unit, r.supplier, r.invoice_no, r.line, r.receiver, r.remark]);
  $('repT').innerHTML = table(HEAD, rows.map(r => '<tr>' + r.map(c => `<td>${esc(c)}</td>`).join('') + '</tr>').join(''));
  say(data.length >= 1000 ? 'បង្ហាញតែ 1000 ជួរដំបូង សូមបង្រួមកាលបរិច្ឆេទ' : '', data.length >= 1000);
};
const HEAD = ['Date / Time','លេខឯកសារ','Code','UT','Style','Color','ប្រភេទសម្ភារៈ / Tape','Size / សេរី','ចូល/ចេញ','ឈ្មោះ','ចំនួន','ខ្នាត','អ្នកផ្គត់ផ្គង់','Invoice/PO','Line','អ្នកទទួល','កំណត់សម្គាល់'];

$('csv').onclick = () => {
  if (!rows.length) return say('សូមចុច "បង្ហាញ" ជាមុនសិន', true);
  const cell = c => {
    let s = String(c ?? '');
    if (typeof c === 'string' && /^[=+\-@]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  };
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\ufeff' + [HEAD, ...rows].map(r => r.map(cell).join(',')).join('\r\n')], {type:'text/csv'}));
  a.download = 'warehouse-report.csv';
  a.click();
};

const today = new Date().toLocaleDateString('en-CA');
$('from').value = today.slice(0, 8) + '01';
$('to').value = today;
