// ផ្ទាំង "មើល"៖ លម្អិតតាម UT / Style របស់មួយមុខសម្ភារៈ (បើកពីតារាងស្តុកដែលបង្រួមហើយ)
const matBox = document.createElement('dialog');
matBox.id = 'matBox';
matBox.innerHTML = `
  <div id="matSheet">
    <div class="docHead">
      <h2 id="matTitle"></h2>
      <div class="docSub">Material Detail</div>
    </div>
    <div class="wrap"><table id="matT"></table></div>
  </div>
  <div class="bar noPrint">
    <button type="button" id="matClose">បិទ</button>
  </div>`;
document.body.append(matBox);
matBox.querySelector('#matClose').onclick = () => matBox.close();

function openMaterialDetail(id) {
  const m = stock.find(x => x.id == id);
  if (!m) return say('រកមិនឃើញសម្ភារៈនេះ', true);
  const num = n => Math.round(n * 100) / 100;
  $('matTitle').textContent = [m.code, m.name, m.color, m.size].filter(Boolean).join(' — ');

  const groups = utStyleGroups(m).sort((a, b) => (a.ut ?? '').localeCompare(b.ut ?? '') || (a.style ?? '').localeCompare(b.style ?? ''));
  const body = groups.map(r => '<tr>' +
    [r.date ? new Date(r.date).toLocaleString('en-GB') : '-', r.ut ?? '-', r.style ?? '-', num(r.got), num(r.used), num(r.got - r.used)]
      .map(c => `<td>${esc(c)}</td>`).join('') + '</tr>').join('')
    || `<tr><td colspan="6">គ្មានចលនាទេ</td></tr>`;
  $('matT').innerHTML = table(['ទទួលចូលចុងក្រោយ', 'UT', 'Style', 'ចូល', 'ចែកក្រុមដេរ', 'នៅសល់'], body);

  matBox.showModal();
}

document.addEventListener('click', e => { if (e.target.dataset.view) openMaterialDetail(e.target.dataset.view); });
