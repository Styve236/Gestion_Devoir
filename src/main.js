// --- State Management ---
let homeworks = JSON.parse(localStorage.getItem('homeworks')) || [];
let currentFilter = 'all';

// --- Selectors ---
const listContainer = document.getElementById('homework-list');
const statTotal = document.getElementById('stat-total');
const statPending = document.getElementById('stat-pending');
const statDone = document.getElementById('stat-done');
const searchInput = document.getElementById('search-input');
const filterTabs = document.querySelectorAll('.tab');
const modal = document.getElementById('homework-modal');
const homeworkForm = document.getElementById('homework-form');
const btnOpenModal = document.getElementById('btn-open-modal');
const btnCloseModal = document.getElementById('btn-close-modal');
const notifContainer = document.getElementById('notif-container');

// --- Functions ---

function saveToStorage() {
  localStorage.setItem('homeworks', JSON.stringify(homeworks));
  updateStats();
}

function updateStats() {
  statTotal.textContent = homeworks.length;
  statPending.textContent = homeworks.filter(h => !h.completed).length;
  statDone.textContent = homeworks.filter(h => h.completed).length;
}

function renderHomeworks() {
  const query = searchInput.value.toLowerCase();
  
  let filtered = homeworks.filter(h => {
    const matchesSearch = h.title.toLowerCase().includes(query) || h.subject.toLowerCase().includes(query);
    if (!matchesSearch) return false;
    
    if (currentFilter === 'pending') return !h.completed;
    if (currentFilter === 'done') return h.completed;
    return true;
  });

  // Sort by date (closest deadline first)
  filtered.sort((a, b) => new Date(a.date) - new Date(b.date));

  if (filtered.length === 0) {
    listContainer.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">${query ? '🔍' : '📝'}</div>
        <p>${query ? 'Aucun résultat trouvé.' : 'Tout est propre ! Aucun devoir ici.'}</p>
      </div>
    `;
    return;
  }

  listContainer.innerHTML = filtered.map(h => `
    <div class="homework-card glass ${h.completed ? 'completed' : ''}" data-id="${h.id}">
      <div class="homework-header">
        <div style="display: flex; gap: 8px; align-items: center;">
          <span class="homework-subject">${h.subject}</span>
          <span class="priority-tag priority-${h.priority || 'normal'}">${h.priority === 'high' ? 'Urgent' : h.priority === 'low' ? 'Faible' : 'Normal'}</span>
        </div>
        <span class="homework-title">${h.title}</span>
      </div>
      <p class="homework-desc">${h.description || 'Pas de description'}</p>
      <div class="homework-footer">
        <div class="homework-date">
          <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
          ${new Date(h.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
        </div>
        <div class="homework-actions">
          <button class="action-btn check" onclick="toggleComplete('${h.id}')" title="Marquer comme terminé">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
          </button>
          <button class="action-btn" onclick="editHomework('${h.id}')" title="Modifier">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
          </button>
          <button class="action-btn delete" onclick="deleteHomework('${h.id}')" title="Supprimer">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
          </button>
        </div>
      </div>
    </div>
  `).join('');
}

window.toggleComplete = function(id) {
  const hw = homeworks.find(h => h.id === id);
  if (hw) {
    hw.completed = !hw.completed;
    saveToStorage();
    renderHomeworks();
    showNotification(hw.completed ? "Devoir marqué comme terminé ! 🎉" : "Devoir remis en cours.", "success");
  }
}

window.deleteHomework = function(id) {
  if (confirm("Supprimer ce devoir ?")) {
    homeworks = homeworks.filter(h => h.id !== id);
    saveToStorage();
    renderHomeworks();
    showNotification("Devoir supprimé.", "danger");
  }
}

window.editHomework = function(id) {
  const hw = homeworks.find(h => h.id === id);
  if (hw) {
    document.getElementById('edit-id').value = hw.id;
    document.getElementById('hw-title').value = hw.title;
    document.getElementById('hw-subject').value = hw.subject;
    document.getElementById('hw-date').value = hw.date;
    document.getElementById('hw-priority').value = hw.priority || 'normal';
    document.getElementById('hw-desc').value = hw.description || '';
    document.getElementById('modal-title').textContent = "Modifier le devoir";
    modal.style.display = 'flex';
  }
}

function showNotification(message, type = 'info') {
  const notif = document.createElement('div');
  notif.className = `notification glass ${type}`;
  notif.style.borderLeft = `4px solid var(--${type === 'info' ? 'primary' : type})`;
  notif.innerHTML = `<span>${message}</span>`;
  notifContainer.appendChild(notif);
  
  setTimeout(() => {
    notif.style.opacity = '0';
    notif.style.transform = 'translateY(10px)';
    setTimeout(() => notif.remove(), 300);
  }, 3000);
}

// --- Event Listeners ---

btnOpenModal.addEventListener('click', () => {
  homeworkForm.reset();
  document.getElementById('edit-id').value = '';
  document.getElementById('modal-title').textContent = "Nouveau Devoir";
  modal.style.display = 'flex';
});

btnCloseModal.addEventListener('click', () => {
  modal.style.display = 'none';
});

homeworkForm.addEventListener('submit', (e) => {
  e.preventDefault();
  
  const id = document.getElementById('edit-id').value;
  const homeworkData = {
    id: id || Date.now().toString(),
    title: document.getElementById('hw-title').value,
    subject: document.getElementById('hw-subject').value,
    date: document.getElementById('hw-date').value,
    priority: document.getElementById('hw-priority').value,
    description: document.getElementById('hw-desc').value,
    completed: id ? homeworks.find(h => h.id === id).completed : false
  };

  if (id) {
    const index = homeworks.findIndex(h => h.id === id);
    homeworks[index] = homeworkData;
    showNotification("Devoir mis à jour !");
  } else {
    homeworks.push(homeworkData);
    showNotification("Nouveau devoir ajouté ! 🚀", "success");
  }

  saveToStorage();
  renderHomeworks();
  modal.style.display = 'none';
});

searchInput.addEventListener('input', renderHomeworks);

filterTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    filterTabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    currentFilter = tab.dataset.filter;
    renderHomeworks();
  });
});

// --- Initialization ---
updateStats();
renderHomeworks();

// Register Service Worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').then(reg => {
      console.log('SW enregistré !', reg.scope);
    }).catch(err => {
      console.log('Erreur SW:', err);
    });
  });
}
