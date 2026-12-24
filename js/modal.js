// ទម្រង់បញ្ចូលទិន្នន័យជា pop up
function makeModal(formId, title) {
  const form = $(formId), box = document.createElement('dialog');
  box.innerHTML = `<h3>${title}</h3>`;
  form.hidden = false;
  box.append(form);
  const close = document.createElement('button');
  close.type = 'button';
  close.textContent = 'បិទ';
  close.onclick = () => box.close();
  form.append(close);
  document.body.append(box);
  const msg = $('msg'), home = msg.parentNode;
  form.addEventListener('reset', () => box.close()); // រក្សាទុកជោគជ័យ
  box.addEventListener('close', () => home.prepend(msg));
  return () => { say(''); box.append(msg); box.showModal(); };
}

const openMat = makeModal('addMat', 'បន្ថែមសម្ភារៈ');
const openMove = makeModal('addMove', 'ទទួលចូល / បើកចេញ');

const addBtn = document.createElement('button');
addBtn.type = 'button';
addBtn.className = 'main';
addBtn.textContent = '+ បន្ថែមសម្ភារៈ';
addBtn.onclick = openMat;
$('importBar').prepend(addBtn);

// ប៊ូតុង "ចូល / ចេញ" បើក pop up លើទំព័រស្តុក
document.querySelector('[data-v="move"]').onclick = async () => {
  view('stock');
  await loadStock();
  openMove();
};
