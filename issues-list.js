// ទំព័រ "បើកទៅក្រុមដេរ"៖ តារាងប្រវត្តិបើក/ចែក
$('move').innerHTML = `
  <div class="bar">
    <button type="button" class="main" id="newIssue">+ បើកថ្មី</button>
    <select id="groupFilter" aria-label="ក្រុម"><option value="">គ្រប់ក្រុម</option>${GROUPS.map(g => `<option>${g}</option>`).join('')}</select>
    <input id="issueSearch" placeholder="ស្វែងរក UT Style Code">
  </div>
  <div class="wrap"><table id="issueT"></table></div>`;

let issues = [];

function drawIssues() {
  const q = $('issueSearch').value.toLowerCase(), group = $('groupFilter').value;
  $('issueT').innerHTML = table(['Date / Time','ក្រុមដេរ','ប្រតិបត្តិការ','Code','UT','Style','Color','Size','ចំនួន','ខ្នាត','អ្នកទទួល','កំណត់សម្គាល់'],
    issues.filter(v => (!group || v.line === group) && `${v.ut_no} ${v.style} ${v.materials.code}`.toLowerCase().includes(q))
      .map(v => '<tr>' + [new Date(v.moved_at).toLocaleString('en-GB'), v.line, v.type === 'out' ? 'ចែកឱ្យ' : 'សងវិញ',
        v.materials.code, v.ut_no, v.style, v.materials.color, v.materials.size, v.qty, v.materials.unit, v.receiver, v.remark]
        .map(c => `<td>${esc(c)}</td>`).join('') + '</tr>').join(''));
}
$('issueSearch').oninput = $('groupFilter').onchange = drawIssues;

async function loadIssues() {
  const { data, error } = await db.from('movements')
    .select('type, qty, moved_at, line, ut_no, style, receiver, remark, materials(code,color,size,unit)')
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
