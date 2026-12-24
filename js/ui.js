// ចំណងជើងទំព័រ និងផ្ទាំងសង្ខេប
document.querySelector('main').insertAdjacentHTML('afterbegin', '<h2 id="title">ឃ្លាំងសម្ភារៈស្តុក</h2>');
$('stock').insertAdjacentHTML('afterbegin', '<div id="cards"></div>');

document.querySelectorAll('[data-v="stock"],[data-v="summary"],[data-v="report"]')
  .forEach(b => b.addEventListener('click', () => $('title').textContent = b.textContent));

function drawCards() {
  const active = stock.filter(m => m.active), ids = new Set(active.map(m => m.id));
  const today = new Date().toDateString();
  const cards = [
    ['មុខសម្ភារៈ (Code)', new Set(active.map(m => m.code)).size],
    ['UT ក្នុងស្តុក', new Set(movs.filter(v => ids.has(v.material_id) && v.ut_no).map(v => v.ut_no)).size],
    ['ចែកថ្ងៃនេះ (ជួរ)', movs.filter(v => v.type === 'out' && new Date(v.moved_at).toDateString() === today).length],
    ['ជិតអស់ (Code/Size)', active.filter(m => Number(m.balance) <= Number(m.min_stock)).length, 'warn']
  ];
  $('cards').innerHTML = cards.map(([label, n, c]) => `<div class="${n && c ? c : ''}">${label}<b>${n}</b></div>`).join('');
}
new MutationObserver(drawCards).observe($('stockT'), { childList: true });
drawCards();
