const usernameDisplay = document.getElementById('username-display');
const moduleTitle = document.getElementById('module-title');
const navItems = document.querySelectorAll('.nav-item');
const modules = document.querySelectorAll('.module-container');

// Load User Info
window.electronAPI.getUserInfo().then(info => {
  usernameDisplay.textContent = `User: ${info.username}`;
});

// Module Switching Logic
navItems.forEach(item => {
  item.addEventListener('click', () => {
    const targetModule = item.getAttribute('data-module');
    
    // Update Nav
    navItems.forEach(ni => ni.classList.remove('active'));
    item.classList.add('active');
    
    // Update Module Visibility
    modules.forEach(m => {
      m.classList.remove('active');
      if (m.id === `${targetModule}-module`) {
        m.classList.add('active');
      }
    });
    
    // Update Title
    moduleTitle.textContent = item.textContent;
  });
});

// Kanban Drag & Drop Logic
function allowDrop(ev) {
  ev.preventDefault();
}

function drag(ev) {
  ev.dataTransfer.setData("text", ev.target.id);
}

function drop(ev) {
  ev.preventDefault();
  const data = ev.dataTransfer.getData("text");
  const column = ev.target.closest('.column');
  if (column) {
    column.appendChild(document.getElementById(data));
    console.log(`Moved card ${data} to ${column.id}`);
  }
}

// Shortcut Management
function addShortcut() {
  const pathInput = document.getElementById('app-path');
  const path = pathInput.value.trim();
  if (!path) return;

  const list = document.getElementById('shortcuts-list');
  const item = document.createElement('div');
  item.style = "background:#333; padding:10px; border-radius:4px; display:flex; justify-content:space-between; align-items:center;";
  item.innerHTML = `
    <span style="font-size:12px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; flex-grow:1;">${path}</span>
    <button onclick="window.electronAPI.spawnApp('${path.replace(/\\/g, '\\\\')}')" style="margin-left:10px; padding:4px 8px; background:#28a745; border:none; color:white; border-radius:3px; cursor:pointer;">Launch</button>
  `;
  list.appendChild(item);
  pathInput.value = '';
}
