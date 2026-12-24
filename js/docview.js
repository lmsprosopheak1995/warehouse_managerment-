// ឯកសារពេញលេញ (ដូចប័ណ្ណ ERP)៖ បើកមើល + បោះពុម្ព តាមលេខឯកសារ (doc_no)
const DOC_TYPES = { in: 'ចូលពីឃ្លាំងធំ', out: 'ចែកឱ្យក្រុមដេរ', return: 'ក្រុមដេរសងវិញ', adjust: 'កែតម្រូវ (+/-)' };

const docBox = document.createElement('dialog');
docBox.id = 'docBox';
docBox.innerHTML = `
  <div id="docSheet">
    <div class="docHead">
      <h2>ប័ណ្ណចេញ / ចូល សម្ភារៈ</h2>
      <div class="docSub">Material Movement Document</div>
    </div>
    <div class="docGrid" id="docGrid"></div>
    <div class="wrap"><table id="docT"></table></div>
    <div class="docSign">
      <div>អ្នករៀបចំ<br><br>....................</div>
      <div>អ្នកត្រួតពិនិត្យ<br><br>....................</div>
      <div>អ្នកអនុម័ត<br><br>....................</div>
      <div>អ្នកទទួល<br><br>....................</div>
    </div>
  </div>
  <div class="bar noPrint">
    <button type="button" class="main" id="docPrint">បោះពុម្ព / Print</button>
    <button type="button" id="docClose">បិទ</button>
  </div>`;
document.body.append(docBox);
docBox.querySelector('#docClose').onclick = () => docBox.close();
docBox.querySelector('#docPrint').onclick = () => print();

async function openDoc(docNo) {
  if (!docNo) return;
  const { data, error } = await db.from('movements')
    .select('type, qty, moved_at, ut_no, style, line, supplier, invoice_no, receiver, remark, materials(code,name,category,color,size,unit)')
    .eq('doc_no', docNo).order('id');
  if (error) return say(error.message, true);
  if (!data.length) return say('រកមិនឃើញឯកសារលេខ ' + docNo, true);

  const h = data[0];
  const fields = [
    ['លេខឯកសារ', docNo],
    ['កាលបរិច្ឆេទ', new Date(h.moved_at).toLocaleString('en-GB')],
    ['ប្រភេទប្រតិបត្តិការ', DOC_TYPES[h.type] ?? h.type],
    ['ក្រុមដេរ', h.line ?? '-'],
    ['UT', h.ut_no ?? '-'],
    ['Style', h.style ?? '-'],
    ['អ្នកផ្គត់ផ្គង់', h.supplier ?? '-'],
    ['Invoice / PO', h.invoice_no ?? '-'],
    ['អ្នកទទួល', h.receiver ?? '-'],
    ['កំណត់សម្គាល់', h.remark ?? '-'],
  ];
  $('docGrid').innerHTML = fields.map(([l, v]) => `<div><span>${esc(l)}</span><b>${esc(v)}</b></div>`).join('');

  let total = 0;
  const num = n => Math.round(n * 100) / 100;
  const body = data.map((r, i) => {
    total += Number(r.qty);
    return '<tr>' + [i + 1, r.materials.code, r.materials.name, r.materials.category, r.materials.color, r.materials.size, num(r.qty), r.materials.unit]
      .map(c => `<td>${esc(c)}</td>`).join('') + '</tr>';
  }).join('') + `<tr class="docTotal"><td colspan="6">សរុប / Total</td><td>${num(total)}</td><td></td></tr>`;
  $('docT').innerHTML = table(['#', 'កូដ', 'ឈ្មោះសម្ភារៈ', 'ប្រភេទ', 'ពណ៌', 'Size', 'ចំនួន', 'ខ្នាត'], body);

  docBox.showModal();
}
