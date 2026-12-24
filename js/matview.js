// ផ្ទាំង "មើល"៖ ប្រវត្តិចលនាលម្អិត (raw movements) របស់មួយជួរ Code + UT + Style
const matBox = document.createElement('dialog');
matBox.id = 'matBox';
matBox.innerHTML = `
  <div id="matSheet">
    <div class="docHead">
      <h2 id="matTitle"></h2>
      <div class="docSub">Movement Detail</div>
    </div>
    <div class="wrap"><table id="matT"></table></div>
  </div>
  <div class="bar noPrint">
    <button type="button" id="matClose">បិទ</button>
  </div>`;
document.body.append(matBox);
matBox.querySelector('#matClose').onclick = () => matBox.close();

const MOVE_TYPES = { in: 'ចូល', out: 'ចែកឱ្យ', return: 'សងវិញ', adjust: 'កែតម្រូវ' };

function openMaterialDetail(id, ut, style) {
  const m = stock.find(x => x.id == id);
  if (!m) return say('រកមិនឃើញសម្ភារៈនេះ', true);
  const num = n => Math.round(n * 100) / 100;
  $('matTitle').textContent = `${[m.code, m.color, m.size].filter(Boolean).join(' ')} — UT ${ut || '-'} / Style ${style || '-'}`;

  const list = movs.filter(v => v.material_id === m.id && (v.ut_no ?? '') === (ut ?? '') && (v.style ?? '') === (style ?? ''))
    .sort((a, b) => a.moved_at.localeCompare(b.moved_at));
  const body = list.map(v => '<tr>' +
    [new Date(v.moved_at).toLocaleString('en-GB'), MOVE_TYPES[v.type] ?? v.type, num(v.qty), v.line ?? '-', v.receiver ?? '-', v.remark ?? '-']
      .map(c => `<td>${esc(c)}</td>`).join('') +
    `<td>${v.doc_no ? `<button data-opendoc="${esc(v.doc_no)}">${esc(v.doc_no)}</button>` : '-'}</td></tr>`
  ).join('') || `<tr><td colspan="7">គ្មានចលនាទេ</td></tr>`;
  $('matT').innerHTML = table(['កាលបរិច្ឆេទ', 'ប្រតិបត្តិការ', 'ចំនួន', 'ក្រុមដេរ', 'អ្នកទទួល', 'កំណត់សម្គាល់', 'លេខឯកសារ'], body);

  matBox.showModal();
}

document.addEventListener('click', e => {
  if (e.target.dataset.view !== undefined) openMaterialDetail(e.target.dataset.view, e.target.dataset.ut, e.target.dataset.style);
  if (e.target.dataset.opendoc) openDoc(e.target.dataset.opendoc);
});
