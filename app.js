(function(){
  const projectsRoot = document.getElementById('projects');
  const projectTemplate = document.getElementById('project-template');
  const addBtn = document.getElementById('add-project');
  const saveBtn = document.getElementById('save-portfolio');
  const exportBtn = document.getElementById('export-portfolio');
  const importInput = document.getElementById('import-json');
  const previewRoot = document.getElementById('portfolio-preview');

  function createProjectNode(data){
    const node = projectTemplate.content.firstElementChild.cloneNode(true);
    const titleInput = node.querySelector('.project-title');
    const imgInput = node.querySelector('.project-image-input');
    const imgData = node.querySelector('.project-image-data');
    const preview = node.querySelector('.image-preview');
    const desc = node.querySelector('.project-desc');
    const date = node.querySelector('.project-date');
    const removeBtn = node.querySelector('.remove-project');

    if(data){
      titleInput.value = data.title || '';
      desc.value = data.description || '';
      date.value = data.date || '';
      if(data.image){ imgData.value = data.image; setPreviewImage(preview,data.image); }
    }

    imgInput.addEventListener('change', (e)=>{
      const f = e.target.files && e.target.files[0];
      if(!f) return;
      const reader = new FileReader();
      reader.onload = ()=>{
        imgData.value = reader.result;
        setPreviewImage(preview, reader.result);
      };
      reader.readAsDataURL(f);
    });

    removeBtn.addEventListener('click', ()=>{
      node.remove();
      renderPreview();
    });

    // update preview when fields change
    titleInput.addEventListener('input', renderPreview);
    desc.addEventListener('input', renderPreview);
    date.addEventListener('change', renderPreview);

    return node;
  }

  function setPreviewImage(container, dataUrl){
    container.innerHTML = '';
    if(!dataUrl) return;
    const img = document.createElement('img');
    img.src = dataUrl;
    container.appendChild(img);
  }

  function addProject(data){
    const node = createProjectNode(data);
    projectsRoot.appendChild(node);
    renderPreview();
  }

  function readProjectsFromForm(){
    const items = [];
    projectsRoot.querySelectorAll('.project').forEach(p=>{
      const title = p.querySelector('.project-title').value.trim();
      const desc = p.querySelector('.project-desc').value.trim();
      const date = p.querySelector('.project-date').value;
      const image = p.querySelector('.project-image-data').value || null;
      if(!title && !desc && !image && !date) return; // skip empty
      items.push({title: title, description:desc, date: date, image: image});
    });
    return items;
  }

  function saveToLocal(){
    const data = readProjectsFromForm();
    localStorage.setItem('studentPortfolio_v1', JSON.stringify(data));
    alert('Saved to browser local storage');
  }

  function loadFromLocal(){
    const raw = localStorage.getItem('studentPortfolio_v1');
    if(!raw) return;
    try{
      const arr = JSON.parse(raw);
      projectsRoot.innerHTML = '';
      arr.forEach(a=>addProject(a));
    }catch(e){console.error(e)}
    renderPreview();
  }

  function renderPreview(){
    previewRoot.innerHTML = '';
    const data = readProjectsFromForm();
    if(data.length===0){ previewRoot.innerHTML = '<p class="small">No projects yet — add one to see a preview.</p>'; return; }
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
      const p = document.createElement('p'); p.textContent = d.description || ''; p.style.marginTop = '8px'; card.appendChild(p);
      previewRoot.appendChild(card);
    });
  }

  function exportJSON(){
    const data = readProjectsFromForm();
    const blob = new Blob([JSON.stringify(data, null, 2)], {type:'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'portfolio.json';
    document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(url);
  }

  function importJSON(file){
    if(!file) return;
    const r = new FileReader();
    r.onload = ()=>{
      try{
        const arr = JSON.parse(r.result);
        projectsRoot.innerHTML = '';
        arr.forEach(a=>addProject(a));
        renderPreview();
        alert('Imported portfolio JSON');
      }catch(e){ alert('Invalid JSON file'); }
    };
    r.readAsText(file);
  }

  // wire up controls
  addBtn.addEventListener('click', ()=>addProject());
  saveBtn.addEventListener('click', saveToLocal);
  exportBtn.addEventListener('click', exportJSON);
  importInput.addEventListener('change', (e)=>importJSON(e.target.files && e.target.files[0]));

  // initialize with one project if empty
  window.addEventListener('DOMContentLoaded', ()=>{
    loadFromLocal();
    if(projectsRoot.children.length===0) addProject();
    renderPreview();
  });

})();