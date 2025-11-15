
/* small DOM helpers */
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => Array.from(r.querySelectorAll(s));

/* AFFIRMATIONS - used on index */
const affirmations = [
  'I am deserving of peace and happiness.',
  'I give myself permission to rest and recover.',
  'I am learning and growing every day.',
  'I am enough, exactly as I am.'
];

function initAffirmation(){
  const btn = $('#newAff');
  if(!btn) return;
  btn.addEventListener('click', ()=>{
    const t = affirmations[Math.floor(Math.random()*affirmations.length)];
    $('#affirmation').textContent = `"${t}"`;
  });
}

/* LocalStorage helpers */
function saveTo(key, val){ localStorage.setItem(key, JSON.stringify(val)); }
function loadFrom(key, def){ try{ return JSON.parse(localStorage.getItem(key)) ?? def; }catch(e){ return def; } }

/* JOURNAL - code runs on journal.html and index */
function initJournal(){
  const journalModal = $('#journalModal');
  const entriesList = $('#journalEntries');
  const entriesSummary = $('#entriesList');

  function render(){
    const entries = loadFrom('safespace_entries', []);
    if(entries.length===0){
  if(entriesList) entriesList.innerHTML = '<div class="muted">No journal entries yet.</div>';
    if(entriesSummary) entriesSummary.textContent = 'No entries yet — start writing to save your thoughts.';
      return;
    }
    if(entriesSummary){
    entriesSummary.innerHTML = entries.slice(-3).reverse().map(e=>`<div><strong>${e.title||'Untitled'}</strong><div class="muted" style="font-size:13px">${new Date(e.time).toLocaleString()}</div></div>`).join('<hr>');
       }
    if(entriesList){
      entriesList.innerHTML = entries.slice().reverse().map((e, idx)=>{
        return `<div class="card-entry"><div style="display:flex;justify-content:space-between"><strong>${escapeHtml(e.title||'Untitled')}</strong><small class="muted">${new Date(e.time).toLocaleString()}</small></div><div style="margin-top:6px">${escapeHtml(e.body).replace(/\\n/g,'<br>')}</div><div style="margin-top:8px"><button data-idx="${entries.length-1-idx}" class="editBtn btn btn-outline">Edit</button> <button data-idx="${entries.length-1-idx}" class="deleteBtn btn btn-outline">Delete</button></div></div>`;
      }).join('');
      // add handlers
      $$('.deleteBtn', entriesList).forEach(b=>b.addEventListener('click', e=>{
        const idx = Number(b.dataset.idx);
     const ent = loadFrom('safespace_entries', []);
        ent.splice(idx,1); saveTo('safespace_entries', ent); render();
      }));
      $$('.editBtn', entriesList).forEach(b=>b.addEventListener('click', e=>{
        const idx = Number(b.dataset.idx);
   const ent = loadFrom('safespace_entries', []);
        const item = ent[idx];
      if(!item) return;
        // put into modal fields and remove the old entry
      $('#entryTitle').value = item.title;
        $('#entryBody').value = item.body;
      ent.splice(idx,1); saveTo('safespace_entries', ent);
        render();
        // open modal if present
        if($('#journalModal')) $('#journalModal').style.display = 'block';
      }));
    }
  }

  // hook up save button (modal)
  if($('#saveEntry')){
    $('#saveEntry').addEventListener('click', ()=>{
    const title = $('#entryTitle').value.trim();
  const body = $('#entryBody').value.trim();
    if(!body){ alert('Please write something before saving.'); return; }
      const entries = loadFrom('safespace_entries', []);
  entries.push({title, body, time: Date.now()});
      saveTo('safespace_entries', entries);
      if($('#entryTitle')) $('#entryTitle').value = '';  
    if($('#entryBody')) $('#entryBody').value = '';
      // close modal if present
      if($('#journalModal')) $('#journalModal').style.display = 'none';
      render();
    });
  }

  render();
}

/* COMMUNITY - simple comments saved locally */
function initCommunity(){
  if(!$('#postComment')) return;
  function renderComments(){
    const comments = loadFrom('safespace_comments', []);
    const out = $('#commentsList');
    if(!out) return;
    if(comments.length===0) return out.innerHTML = '<div class="muted">No comments yet. Be the first to share a kind thought.</div>';
    out.innerHTML = comments.slice().reverse().map(c=>`<div style="margin-bottom:10px"><div>${escapeHtml(c.text)}</div><div class="muted" style="font-size:12px">${new Date(c.t).toLocaleString()}</div></div>`).join('');
  }
  $('#postComment').addEventListener('click', ()=>{
    const v = $('#communityInput').value.trim();
    if(!v) return;
    const comments = loadFrom('safespace_comments', []);
    comments.push({text:v, t:Date.now()}); saveTo('safespace_comments', comments);
    $('#communityInput').value = ''; renderComments();
  });
  if($('#clearComments')) $('#clearComments').addEventListener('click', ()=>{
    if(confirm('Clear all comments?')){ saveTo('safespace_comments', []); renderComments(); }
  });
  renderComments();
}

// RESOURCES  
function initResources(){
  const container = $('#resourcesList');
  if(!container) return;

  const sampleResources = [
    {
      title: 'Breathing exercises for anxiety',
      url: 'https://tools.wearewithyou.org.uk/deepbreathing/'
    },
    {
      title: 'Guided meditation for relaxation',
      url: 'https://www.headspace.com/meditation/guided-meditation'
    },
    {
      title: 'How to build a healthy routine',
      url: 'https://extraordinaryroutines.com/habit-experiment-1'
    }
  ];

  container.innerHTML = sampleResources.map(r=>{
    return `
      <div style="margin-bottom:12px;padding:14px;border-radius:10px;border:1px solid rgba(15,23,42,0.08);background:#fff;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong style="font-size:18px">${escapeHtml(r.title)}</strong>
             <a class="btn btn-outline" href="${r.url}" target="_blank" rel="noopener noreferrer">Open</a>
        </div>
      </div>
    `;
  }).join('');
}

/* PROFILE */
function initProfile(){
  const form = $('#profileForm');
  if(!form) return;
  function loadProfile(){
    const p = loadFrom('safespace_profile', {name:'Vinith User', bio:'Always be kind...'});
    if($('#Name')) $('#Name').value = p.name || '';
    if($('#bio')) $('#bio').value = p.bio || '';
  }
  loadProfile();
  form.addEventListener('submit', e=>{
    e.preventDefault();
    const name = $('#displayName').value;
    const bio = $('#bio').value;
    saveTo('safespace_profile', {name,bio});
    alert('Profile saved (local only)');
  });
 
}

/* POST-SESSION notes */
function initPostSession(){
  if(!$('#savePostSession')) return;
  function render(){
    const notes = loadFrom('safespace_postsession', []);
    const out = $('#postSessionList');
    if(!out) return;
    if(notes.length===0) return out.innerHTML = '<div class="muted">No post-session notes yet.</div>';
    out.innerHTML = notes.slice().reverse().map(n=>`<div style="margin-bottom:10px"><div>${escapeHtml(n.text)}</div><div class="muted" style="font-size:12px">${new Date(n.t).toLocaleString()}</div></div>`).join('');
  }
  $('#savePostSession').addEventListener('click', ()=>{
    const v = $('#postSessionText').value.trim();
    if(!v) return;
    const notes = loadFrom('safespace_postsession', []);
    notes.push({text:v,t:Date.now()}); saveTo('safespace_postsession', notes);
    $('#postSessionText').value = ''; render();
  });
  render();
}

/* Emergency button handler on any page */
function initEmergency(){
  const btn = $('#emergencyBtn');
  if(!btn) return;
  btn.addEventListener('click', ()=>{
    alert('If you are in immediate danger, call local emergency services.\n\nHere are some helpline numbers you can call:\n\n 100 - National');
  }); 
}

/* small helpers */
function escapeHtml(s){ return String(s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

/* Entry point - detect page by body data-page attribute */
document.addEventListener('DOMContentLoaded', ()=>{
  initAffirmation();
  initEmergency();
  // page-specific initializers
  const page = document.body.dataset.page || 'index';
  if(page === 'index') { /* index uses only affirmation and previews */ }
  if(page === 'journal') initJournal();
  if(page === 'community') initCommunity();
  if(page === 'resources') initResources();
  if(page === 'profile') initProfile();
  if(page === 'postsession') initPostSession();
});
