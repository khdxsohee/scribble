const KEY = 'scribble.v1';
let notes = load();
let current = notes[0]?.id || null;

const $notes = document.getElementById('notes');
const $title = document.getElementById('title');
const $body = document.getElementById('body');
const $q = document.getElementById('q');
const $saved = document.getElementById('saved');

function load(){ try{ return JSON.parse(localStorage.getItem(KEY)) || []; }catch{ return []; } }
function save(){ localStorage.setItem(KEY, JSON.stringify(notes)); }
function uid(){ return Math.random().toString(36).slice(2,9); }

function render(filter=''){
  const f = filter.toLowerCase();
  $notes.innerHTML = '';
  notes
    .filter(n => !f || (n.title+n.body).toLowerCase().includes(f))
    .forEach(n => {
      const li = document.createElement('li');
      if(n.id===current) li.classList.add('active');
      li.innerHTML = `<div class="t">${escape(n.title||'(untitled)')}</div><div class="p">${escape(n.body.slice(0,40))}</div>`;
      li.onclick = () => { current = n.id; render($q.value); open(); };
      $notes.appendChild(li);
    });
}
function open(){
  const n = notes.find(x=>x.id===current);
  if(!n){ $title.value=''; $body.value=''; return; }
  $title.value = n.title; $body.value = n.body;
}
function touch(){
  const n = notes.find(x=>x.id===current); if(!n) return;
  n.title = $title.value; n.body = $body.value; n.updated = Date.now();
  save(); $saved.textContent = 'saved';
  clearTimeout(touch._t); touch._t = setTimeout(()=>{$saved.textContent='';render($q.value);},600);
}
function escape(s){return s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));}

document.getElementById('new').onclick = () => {
  const n = {id:uid(), title:'', body:'', updated:Date.now()};
  notes.unshift(n); current = n.id; save(); render($q.value); open(); $title.focus();
};
document.getElementById('del').onclick = () => {
  if(!current) return;
  if(!confirm('Delete this note?')) return;
  notes = notes.filter(x=>x.id!==current);
  current = notes[0]?.id || null; save(); render($q.value); open();
};
$title.oninput = touch; $body.oninput = touch;
$q.oninput = e => render(e.target.value);

if(!notes.length){ document.getElementById('new').click(); }
else { render(); open(); }