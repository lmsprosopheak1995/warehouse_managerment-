// ទំព័រ "បើកទៅក្រុមដេរ"៖ តារាងប្រវត្តិបើក/ចែក
$('move').innerHTML = `
  <div class="bar">
    <button type="button" class="main" id="newIssue">+ បើកថ្មី</button>
    <select id="groupFilter" aria-label="ក្រុម"><option value="">គ្រប់ក្រុម</option>${GROUPS.map(g => `<option>${g}</option>`).join('')}</select>
    <input id="issueSearch" placeholder="ស្វែងរក UT Style Code">
  </div>
  <div class="wrap"><table id="issueT"></table></div>`;

let issues = [];
const ISSUE_TYPES = { out: 'ចែកឱ្យ', return: 'សងវិញ' };

// ដាក់ជាក្រុមតាមលេខឯកសារ (doc_no) ដូចប័ណ្ណ ERP មួយសន្លឹក = ប្រតិបត្តិការមួយដង
function groupDocs() {
  const docs = new Map();
  for (const v of issues) {
    const key = v.doc_no ?? ('row-' + v.id); // ជួរចាស់គ្មានលេខឯកសារ បង្ហាញដោយឡែកៗ
    if (!docs.has(key)) docs.set(key, { doc_no: v.doc_no, type: v.type, moved_at: v.moved_at, line: v.line,
      ut_no: v.ut_no, style: v.style, receiver: v.receiver, remark: v.remark, codes: new Set(), total: 0 });
    const d = docs.get(key);
    d.codes.add(v.materials.code);
    d.total += Number(v.qty);
  }
  return [...docs.values()].sort((a, b) => b.moved_at.localeCompare(a.moved_at));
}

function drawIssues() {
  const q = $('issueSearch').value.toLowerCase(), group = $('groupFilter').value;
  const num = n => Math.round(n * 100) / 100;
  const rows = groupDocs().filter(d => (!group || d.line === group) &&
    `${d.doc_no ?? ''} ${d.ut_no ?? ''} ${d.style ?? ''} ${[...d.codes].join(' ')}`.toLowerCase().includes(q));
  $('issueT').innerHTML = table(['Date / Time','លេខឯកសារ','ក្រុមដេរ','ប្រតិបត្តិការ','UT','Style','មុខសម្ភារៈ','ចំនួនសរុប','អ្នកទទួល','កំណត់សម្គាល់',''],
    rows.map(d => '<tr>' + [new Date(d.moved_at).toLocaleString('en-GB'), d.doc_no ?? '-', d.line, ISSUE_TYPES[d.type] ?? d.type,
      d.ut_no, d.style, d.codes.size, num(d.total), d.receiver, d.remark].map(c => `<td>${esc(c)}</td>`).join('') +
      `<td>${d.doc_no ? `<button data-doc="${esc(d.doc_no)}">មើលឯកសារ</button>` : ''}</td></tr>`).join(''));
}
$('issueSearch').oninput = $('groupFilter').onchange = drawIssues;
$('issueT').addEventListener('click', e => { if (e.target.dataset.doc) openDoc(e.target.dataset.doc); });

async function loadIssues() {
  const { data, error } = await db.from('movements')
    .select('id, doc_no, type, qty, moved_at, line, ut_no, style, receiver, remark, materials(code,color,size,unit)')
    .in('type', ['out', 'return']).order('moved_at', { ascending: false }).limit(1000);
  if (error) return say(error.message, true);
  issues = data;
  drawIssues();
}

const loadStockOnly = loadStock;
loadStock = async () => {
  await loadStockOnly();
  if (!$('move').hidden) await loadIssues();
};

const moveBtn = document.querySelector('[data-v="move"]');
moveBtn.onclick = () => { view('move'); $('title').textContent = moveBtn.textContent; };

$('newIssue').onclick = async () => {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  await loadStock();
  $('when').value = now.toISOString().slice(0, 16);
  openMove();
};
