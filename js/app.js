// Login, ប្តូរទំព័រ និងសិទ្ធិ
function view(v) {
  ['stock','move','report'].forEach(id => $(id).hidden = id !== v);
  document.querySelectorAll('[data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === v));
  say('');
  if (v !== 'report') loadStock();
}

async function start() {
  const { data: { session } } = await db.auth.getSession();
  $('login').hidden = !!session;
  $('nav').hidden = !session;
  if (!session) return ['stock','move','report'].forEach(id => $(id).hidden = true);
  const { data } = await db.from('profiles').select('role').eq('id', session.user.id).single();
  role = data?.role ?? 'viewer';
  const canWrite = role !== 'viewer';
  $('addMat').hidden = !canWrite;
  document.querySelector('[data-v="move"]').hidden = !canWrite;
  $('type').querySelector('[value="adjust"]').hidden = role !== 'admin';
  $('type').querySelector('[value="adjust"]').disabled = role !== 'admin';
  view('stock');
}

$('login').onsubmit = async e => {
  e.preventDefault();
  const login = Object.fromEntries(new FormData(e.target));
  login.email = login.email.trim().toLowerCase();
  if (!login.email.includes('@')) login.email += '@warehouse.local'; // username
  const { error } = await db.auth.signInWithPassword(login);
  if (error) return say('ចូលមិនបាន៖ ' + error.message, true);
  e.target.reset();
  start();
};
$('logout').onclick = async () => { await db.auth.signOut(); location.reload(); };
document.querySelectorAll('[data-v]').forEach(b => b.onclick = () => view(b.dataset.v));
start();
