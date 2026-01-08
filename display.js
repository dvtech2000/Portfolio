(function(){
  const previewRoot = document.getElementById('portfolio-preview');
  const fileLoad = document.getElementById('file-load');
  const clearBtn = document.getElementById('clear-local');

  function render(data){
    previewRoot.innerHTML = '';
    if(!data || data.length===0){ previewRoot.innerHTML = '<p class="small">No projects to display.</p>'; return; }
    data.forEach(d=>{
      const card = document.createElement('div');
      card.className = 'card-project';
      const title = document.createElement('h3');
      title.textContent = d.title || 'Untitled project';
      const dateEl = document.createElement('div');
      dateEl.className = 'date';
      dateEl.textContent = d.date ? new Date(d.date).toLocaleDateString() : '';
      card.appendChild(title);
      card.appendChild(dateEl);
      if(d.image){ const img = document.createElement('img'); img.src = d.image; card.appendChild(img); }
      const p = document.createElement('p'); p.textContent = d.description || ''; p.style.marginTop='8px'; card.appendChild(p);
      previewRoot.appendChild(card);
    });
  }

  function loadLocal(){
    const raw = localStorage.getItem('studentPortfolio_v1');
    if(!raw) return null;
    try{ return JSON.parse(raw); }catch(e){return null}
  }

  function loadFile(file){
    if(!file) return;
    const r = new FileReader();
    r.onload = ()=>{
      try{
        const arr = JSON.parse(r.result);
        render(arr);
      }catch(e){ alert('Invalid JSON file'); }
    };
    r.readAsText(file);
  }

  fileLoad.addEventListener('change', (e)=>loadFile(e.target.files && e.target.files[0]));
  clearBtn.addEventListener('click', ()=>{ localStorage.removeItem('studentPortfolio_v1'); alert('Local copy cleared'); render([]); });

  window.addEventListener('DOMContentLoaded', ()=>{
    const data = loadLocal();
    render(data || []);
  });
})();