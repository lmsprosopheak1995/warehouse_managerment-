// មុខងាររួម
const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const say = (t, bad) => { $('msg').textContent = t; $('msg').className = bad ? 'low' : ''; };
let role = 'viewer';

const table = (head, body) =>
  '<tr>' + head.map(h => `<th>${h}</th>`).join('') + '</tr>' +
  (body || `<tr><td colspan="${head.length}">មិនទាន់មានទិន្នន័យ</td></tr>`);

async function save(form, tableName, clean) {
  const btn = form.querySelector('button');
  const row = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, v.trim() || null]));
  clean(row);
  btn.disabled = true;
  const { error } = await db.from(tableName).insert(row);
  btn.disabled = false;
  if (error) return say('រក្សាទុកមិនបាន៖ ' + error.message, true);
  form.reset();
  await loadStock();
  say('បានរក្សាទុក');
}

// បង្ហាញកំហុសលើអេក្រង់ ជាមួយឈ្មោះឯកសារ និងលេខបន្ទាត់
window.onerror = (m, file, line) => say(`កំហុស៖ ${m} (${String(file).split('/').pop()} បន្ទាត់ ${line})`, true);
