// ចូល / ចេញ
$('addMove').onsubmit = e => { e.preventDefault(); save(e.target, 'movements', r => r.moved_at = new Date(r.moved_at).toISOString()); };

// បំពេញ Color, ប្រភេទ, Size តាម Code ដែលបានជ្រើស
$('mat').onchange = () => {
  const m = stock.find(x => x.id == $('mat').value);
  $('mColor').value = m?.color ?? '';
  $('mCat').value = m?.category ?? '';
  $('mSize').value = m?.size ?? '';
};

// ដាក់ម៉ោងបច្ចុប្បន្នពេលបើកទម្រង់
document.querySelector('[data-v="move"]').addEventListener('click', () => {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  $('when').value = now.toISOString().slice(0, 16);
  $('mat').value = '';
  $('mColor').value = $('mCat').value = $('mSize').value = '';
});
