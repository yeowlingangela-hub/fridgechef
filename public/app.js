/* ============================================================
   FRIDGECHEF — Frontend Application
   ============================================================ */

// ─── State ───────────────────────────────────────────────────
const state = {
  currentScreen:    'upload',
  uploadedFile:     null,
  previewUrl:       null,
  ingredients:      [],       // [{name, quantity, category}]
  recipes:          [],       // [{id, name, emoji, …}]
  activeTab:        'available',
  savedRecipes:     [],       // saved to localStorage
  pendingEmailId:   null,     // recipe id waiting to be emailed
};

const STORAGE_KEY = 'fridgechef_saved_v1';

// ─── Init ────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  loadSaved();
  initUpload();
  initKeyboard();
  updateSavedCount();
});

// ─── Screen Navigation ───────────────────────────────────────
function showScreen(name) {
  // Hide current, show target
  document.querySelectorAll('.screen').forEach(s => {
    s.classList.remove('active');
    s.hidden = true;
  });

  const target = document.getElementById(`${name}Screen`);
  if (!target) return;
  target.hidden = false;
  // Trigger animation on next frame
  requestAnimationFrame(() => target.classList.add('active'));

  state.currentScreen = name;
  updateStepBar(name);
}

function updateStepBar(screen) {
  const map = { upload: 1, ingredients: 2, recipes: 3 };
  const current = map[screen] || 1;

  for (let i = 1; i <= 3; i++) {
    const el = document.getElementById(`step${i}`);
    if (!el) continue;
    el.classList.remove('active', 'done');
    if (i < current)  el.classList.add('done');
    if (i === current) el.classList.add('active');
  }

  // Connectors
  document.querySelectorAll('.step-connector').forEach((c, i) => {
    c.classList.toggle('done', i + 1 < current);
  });
}

// ─── File Upload / Camera ────────────────────────────────────
function initUpload() {
  const dropZone = document.getElementById('dropZone');

  // Drag & drop
  dropZone.addEventListener('dragover', e => {
    e.preventDefault();
    dropZone.classList.add('drag-over');
  });

  dropZone.addEventListener('dragleave', e => {
    if (!dropZone.contains(e.relatedTarget)) {
      dropZone.classList.remove('drag-over');
    }
  });

  dropZone.addEventListener('drop', e => {
    e.preventDefault();
    dropZone.classList.remove('drag-over');
    const file = e.dataTransfer?.files?.[0];
    if (file) handleFileSelected(file);
  });

  // Click anywhere on drop zone triggers file input
  dropZone.addEventListener('click', e => {
    if (!e.target.closest('label')) {
      document.getElementById('fileInput').click();
    }
  });

  dropZone.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      document.getElementById('fileInput').click();
    }
  });

  // File inputs
  document.getElementById('fileInput').addEventListener('change', e => {
    const file = e.target.files?.[0];
    if (file) handleFileSelected(file);
    e.target.value = ''; // reset so same file can be re-selected
  });

  document.getElementById('cameraInput').addEventListener('change', e => {
    const file = e.target.files?.[0];
    if (file) handleFileSelected(file);
    e.target.value = '';
  });
}

function handleFileSelected(file) {
  const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
  if (!allowed.includes(file.type.toLowerCase())) {
    showToast('Please upload a JPEG, PNG, WebP, or GIF image.', 'error');
    return;
  }
  if (file.size > 20 * 1024 * 1024) {
    showToast('Image must be under 20 MB.', 'error');
    return;
  }

  if (state.previewUrl) URL.revokeObjectURL(state.previewUrl);

  state.uploadedFile = file;
  state.previewUrl   = URL.createObjectURL(file);

  document.getElementById('previewImg').src = state.previewUrl;
  document.getElementById('dropZone').hidden   = true;
  document.getElementById('previewWrap').hidden = false;
}

function resetUpload() {
  if (state.previewUrl) { URL.revokeObjectURL(state.previewUrl); state.previewUrl = null; }
  state.uploadedFile = null;
  document.getElementById('previewImg').src    = '';
  document.getElementById('dropZone').hidden   = false;
  document.getElementById('previewWrap').hidden = true;
}

// ─── Step 1 → 2: Identify Ingredients ───────────────────────
async function startAnalysis() {
  if (!state.uploadedFile) { showToast('Please select a photo first.', 'error'); return; }

  showLoading('Analysing your photo…');

  const formData = new FormData();
  formData.append('image', state.uploadedFile);

  try {
    const res  = await fetch('/api/identify', { method: 'POST', body: formData });
    const data = await res.json();

    if (!res.ok) throw new Error(data.error || 'Failed to identify ingredients.');

    state.ingredients = data.ingredients || [];

    if (state.ingredients.length === 0) {
      hideLoading();
      showToast('No food items detected. Try a clearer photo of your ingredients.', 'error');
      return;
    }

    hideLoading();
    renderIngredients();
    showScreen('ingredients');

    const count = state.ingredients.length;
    document.getElementById('ingredientSummary').textContent =
      `We found ${count} ingredient${count !== 1 ? 's' : ''} — edit as needed.`;

    // Show thumbnail
    document.getElementById('thumbImg').src = state.previewUrl;

  } catch (err) {
    hideLoading();
    showToast(err.message, 'error');
  }
}

// ─── Ingredient Editor ────────────────────────────────────────
function renderIngredients() {
  const wrap = document.getElementById('chipWrap');
  wrap.innerHTML = '';

  state.ingredients.forEach((ing, idx) => {
    const chip = document.createElement('div');
    chip.className = 'chip';
    chip.dataset.cat = ing.category || 'other';
    chip.setAttribute('aria-label', `${ing.name}, category ${ing.category || 'other'}`);

    chip.innerHTML = `
      <span>${escapeHtml(capitalise(ing.name))}</span>
      <button class="chip-remove" onclick="removeIngredient(${idx})" aria-label="Remove ${escapeHtml(ing.name)}">×</button>
    `;
    wrap.appendChild(chip);
  });
}

function removeIngredient(idx) {
  state.ingredients.splice(idx, 1);
  renderIngredients();

  if (state.ingredients.length === 0) {
    showToast('Add at least one ingredient to find recipes.', 'info');
  }
}

function addIngredient() {
  const input = document.getElementById('addInput');
  const name  = input.value.trim().toLowerCase();
  if (!name) return;

  if (state.ingredients.some(i => i.name === name)) {
    showToast(`"${capitalise(name)}" is already in the list.`, 'info');
    input.value = '';
    return;
  }

  state.ingredients.push({ name, quantity: 'some', category: 'other' });
  renderIngredients();
  input.value = '';
  input.focus();
}

function onAddKeydown(e) {
  if (e.key === 'Enter') { e.preventDefault(); addIngredient(); }
}

// ─── Step 2 → 3: Generate Recipes ───────────────────────────
async function startRecipeGeneration() {
  if (state.ingredients.length === 0) {
    showToast('Please add at least one ingredient.', 'error');
    return;
  }

  showLoading('Finding the best recipes for you…');

  try {
    const res  = await fetch('/api/recipes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ingredients: state.ingredients })
    });
    const data = await res.json();

    if (!res.ok) throw new Error(data.error || 'Failed to generate recipes.');

    state.recipes   = data.recipes || [];
    state.activeTab = 'available';

    hideLoading();
    renderRecipes();
    showScreen('recipes');

    const ingNames = state.ingredients.slice(0, 3).map(i => capitalise(i.name)).join(', ');
    const extra    = state.ingredients.length > 3 ? ` +${state.ingredients.length - 3} more` : '';
    document.getElementById('recipeSummary').textContent = `Based on: ${ingNames}${extra}`;

  } catch (err) {
    hideLoading();
    showToast(err.message, 'error');
  }
}

// ─── Recipe Display ───────────────────────────────────────────
function renderRecipes() {
  const available = state.recipes.filter(r => !r.extraIngredients?.length);
  const extra     = state.recipes.filter(r => r.extraIngredients?.length > 0);

  document.getElementById('countAvail').textContent = available.length;
  document.getElementById('countExtra').textContent = extra.length;

  renderTab();
}

function switchTab(tab) {
  state.activeTab = tab;

  document.getElementById('tabAvail').classList.toggle('active', tab === 'available');
  document.getElementById('tabAvail').setAttribute('aria-selected', tab === 'available');
  document.getElementById('tabExtra').classList.toggle('active', tab === 'extra');
  document.getElementById('tabExtra').setAttribute('aria-selected', tab === 'extra');

  renderTab();
}

function renderTab() {
  const isAvail = state.activeTab === 'available';
  const list    = isAvail
    ? state.recipes.filter(r => !r.extraIngredients?.length)
    : state.recipes.filter(r => r.extraIngredients?.length > 0);

  const grid = document.getElementById('recipesGrid');
  grid.innerHTML = '';

  if (list.length === 0) {
    grid.innerHTML = `
      <div class="empty-state" style="grid-column:1/-1">
        <div class="empty-icon">${isAvail ? '🌟' : '🛒'}</div>
        <h3>${isAvail ? 'All recipes need a few extras' : 'All recipes use only your ingredients!'}</h3>
        <p>${isAvail
          ? 'Great news — switch to the "Need a Few More" tab to see recipes.'
          : 'Switch to the "Use What I Have" tab to explore your options.'
        }</p>
      </div>`;
    return;
  }

  list.forEach((recipe, i) => {
    const originalIdx = state.recipes.indexOf(recipe);
    grid.appendChild(buildRecipeCard(recipe, originalIdx));
  });
}

function buildRecipeCard(recipe, globalIdx) {
  const isSaved = isRecipeSaved(recipe.id);
  const diff    = (recipe.difficulty || 'Easy').toLowerCase();

  const card = document.createElement('div');
  card.className = 'recipe-card';
  card.dataset.gi = globalIdx % 6;
  card.dataset.id = recipe.id;
  card.style.animationDelay = `${(globalIdx % 5) * 0.06}s`;

  const availList = (recipe.availableIngredients || [])
    .map(i => `<li>${escapeHtml(capitalise(i))}</li>`).join('');
  const extraList = (recipe.extraIngredients || [])
    .map(i => `<li>${escapeHtml(capitalise(i))}</li>`).join('');

  const extraSection = extraList
    ? `<div class="ing-group need"><h4>You'll need</h4><ul>${extraList}</ul></div>`
    : '';

  const stepItems = (recipe.instructions || [])
    .map(s => `<li>${escapeHtml(s)}</li>`).join('');

  const tipHtml = recipe.tip
    ? `<div class="tip-box">💡 ${escapeHtml(recipe.tip)}</div>`
    : '';

  card.innerHTML = `
    <div class="card-head">
      <div class="card-actions">
        <button class="icon-action${isSaved ? ' saved' : ''}"
          onclick="toggleSave('${recipe.id}')"
          aria-label="${isSaved ? 'Remove from saved' : 'Save recipe'}"
          title="${isSaved ? 'Remove from saved' : 'Save recipe'}"
        >${isSaved ? '❤️' : '🤍'}</button>
        <button class="icon-action"
          onclick="showEmailModal('${recipe.id}')"
          aria-label="Email this recipe"
          title="Email this recipe"
        >📧</button>
      </div>
      <span class="card-emoji" aria-hidden="true">${recipe.emoji || '🍽️'}</span>
      <div class="card-meta">
        <span class="meta-badge">⏱ ${escapeHtml(recipe.cookTime || '—')}</span>
        <span class="meta-badge">👥 ${recipe.servings || '—'}</span>
        <span class="meta-badge diff-${diff}">
          <span class="diff-chip">${escapeHtml(recipe.difficulty || 'Easy')}</span>
        </span>
      </div>
    </div>

    <div class="card-body">
      <div>
        <h3 class="recipe-name">${escapeHtml(recipe.name)}</h3>
        <p class="recipe-desc">${escapeHtml(recipe.description || '')}</p>
      </div>

      <div class="ingredients-split${extraSection ? '' : ' full-width'}">
        <div class="ing-group have">
          <h4>You have</h4>
          <ul>${availList}</ul>
        </div>
        ${extraSection}
      </div>

      <div class="instructions-toggle">
        <button class="toggle-btn" aria-expanded="false" onclick="toggleInstructions(this)">
          View Instructions
          <span class="toggle-arrow" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="6 9 12 15 18 9"/>
            </svg>
          </span>
        </button>
        <ol class="instructions-list" hidden>${stepItems}</ol>
        ${tipHtml}
      </div>
    </div>
  `;

  return card;
}

function toggleInstructions(btn) {
  const isOpen = btn.getAttribute('aria-expanded') === 'true';
  const list   = btn.nextElementSibling;

  btn.setAttribute('aria-expanded', String(!isOpen));
  list.hidden = isOpen;

  btn.querySelector('.toggle-btn span:first-child') && (
    btn.childNodes[0].textContent = isOpen ? 'View Instructions' : 'Hide Instructions'
  );

  // Update button text
  const textNode = [...btn.childNodes].find(n => n.nodeType === Node.TEXT_NODE);
  if (textNode) textNode.textContent = isOpen ? 'View Instructions' : 'Hide Instructions ';
}

// ─── Save / Unsave Recipes ────────────────────────────────────
function loadSaved() {
  try {
    state.savedRecipes = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    state.savedRecipes = [];
  }
}

function persistSaved() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.savedRecipes));
}

function isRecipeSaved(id) {
  return state.savedRecipes.some(r => r.id === id);
}

function toggleSave(recipeId) {
  const recipe = state.recipes.find(r => r.id === recipeId);
  if (!recipe) return;

  if (isRecipeSaved(recipeId)) {
    state.savedRecipes = state.savedRecipes.filter(r => r.id !== recipeId);
    persistSaved();
    updateSavedCount();
    refreshCardSaveBtn(recipeId, false);
    showToast('Removed from saved recipes.', 'info');
  } else {
    state.savedRecipes.unshift({ ...recipe, savedAt: Date.now() });
    persistSaved();
    updateSavedCount();
    refreshCardSaveBtn(recipeId, true);
    animateSavedCount();
    showToast('Recipe saved! ❤️', 'success');
  }
}

function refreshCardSaveBtn(recipeId, saved) {
  const card = document.querySelector(`.recipe-card[data-id="${recipeId}"]`);
  if (!card) return;
  const btn = card.querySelector('.icon-action');
  if (!btn) return;
  btn.classList.toggle('saved', saved);
  btn.textContent = saved ? '❤️' : '🤍';
  btn.title = saved ? 'Remove from saved' : 'Save recipe';
  btn.setAttribute('aria-label', saved ? 'Remove from saved' : 'Save recipe');

  if (saved) btn.classList.add('pop');
  setTimeout(() => btn.classList.remove('pop'), 400);
}

function updateSavedCount() {
  const el = document.getElementById('savedCount');
  const count = state.savedRecipes.length;
  el.textContent = count;
  el.hidden = count === 0;
}

function animateSavedCount() {
  const el = document.getElementById('savedCount');
  el.classList.remove('pop');
  void el.offsetWidth; // reflow
  el.classList.add('pop');
}

// ─── Saved Recipes Drawer ─────────────────────────────────────
function toggleDrawer() {
  const drawer   = document.getElementById('savedDrawer');
  const backdrop = document.getElementById('drawerBackdrop');
  const isOpen   = !drawer.hidden;

  if (isOpen) {
    drawer.hidden   = true;
    backdrop.hidden = true;
    document.body.style.overflow = '';
  } else {
    renderDrawer();
    drawer.hidden   = false;
    backdrop.hidden = false;
    document.body.style.overflow = 'hidden';
  }
}

function renderDrawer() {
  const body = document.getElementById('drawerBody');
  body.innerHTML = '';

  if (state.savedRecipes.length === 0) {
    body.innerHTML = `
      <div class="drawer-empty">
        <div class="empty-icon">🤍</div>
        <p>No saved recipes yet.<br>Tap ❤️ on any recipe to save it here.</p>
      </div>`;
    return;
  }

  state.savedRecipes.forEach(recipe => {
    const card = document.createElement('div');
    card.className = 'saved-card';
    card.innerHTML = `
      <div class="saved-emoji" aria-hidden="true">${recipe.emoji || '🍽️'}</div>
      <div class="saved-info">
        <div class="saved-name" title="${escapeHtml(recipe.name)}">${escapeHtml(recipe.name)}</div>
        <div class="saved-meta">⏱ ${escapeHtml(recipe.cookTime || '—')} · 👥 ${recipe.servings || '—'} · ${escapeHtml(recipe.difficulty || '—')}</div>
      </div>
      <div class="saved-btns">
        <button class="icon-btn" onclick="viewSavedRecipe('${recipe.id}')" title="View recipe" aria-label="View ${escapeHtml(recipe.name)}">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
          </svg>
        </button>
        <button class="icon-btn" onclick="emailSavedRecipe('${recipe.id}')" title="Email recipe" aria-label="Email ${escapeHtml(recipe.name)}">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
          </svg>
        </button>
        <button class="icon-btn danger" onclick="removeSaved('${recipe.id}')" title="Remove" aria-label="Remove ${escapeHtml(recipe.name)} from saved">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a1 1 0 011-1h4a1 1 0 011 1v2"/>
          </svg>
        </button>
      </div>
    `;
    body.appendChild(card);
  });
}

function removeSaved(recipeId) {
  state.savedRecipes = state.savedRecipes.filter(r => r.id !== recipeId);
  persistSaved();
  updateSavedCount();
  renderDrawer();
  refreshCardSaveBtn(recipeId, false);
  showToast('Removed from saved recipes.', 'info');
}

function emailSavedRecipe(recipeId) {
  toggleDrawer();
  showEmailModal(recipeId, true);
}

// ─── Recipe Detail Modal ──────────────────────────────────────
function viewSavedRecipe(recipeId) {
  const recipe = state.savedRecipes.find(r => r.id === recipeId);
  if (!recipe) return;

  toggleDrawer(); // close drawer first

  const body = document.getElementById('detailBody');
  const availList = (recipe.availableIngredients || []).map(i => `<li>${escapeHtml(capitalise(i))}</li>`).join('');
  const extraList = (recipe.extraIngredients || []).map(i => `<li>${escapeHtml(capitalise(i))}</li>`).join('');
  const steps     = (recipe.instructions || []).map(s => `<li>${escapeHtml(s)}</li>`).join('');

  body.innerHTML = `
    <div class="detail-header">
      <span class="detail-emoji">${recipe.emoji || '🍽️'}</span>
      <h2 class="detail-name">${escapeHtml(recipe.name)}</h2>
      <p class="detail-desc">${escapeHtml(recipe.description || '')}</p>
    </div>

    <div class="detail-stats">
      <div class="stat-item">
        <div class="stat-icon">⏱️</div>
        <div class="stat-label">Cook Time</div>
        <div class="stat-value">${escapeHtml(recipe.cookTime || '—')}</div>
      </div>
      <div class="stat-item">
        <div class="stat-icon">👥</div>
        <div class="stat-label">Servings</div>
        <div class="stat-value">${recipe.servings || '—'}</div>
      </div>
      <div class="stat-item">
        <div class="stat-icon">📊</div>
        <div class="stat-label">Difficulty</div>
        <div class="stat-value">${escapeHtml(recipe.difficulty || '—')}</div>
      </div>
      <div class="stat-item">
        <div class="stat-icon">🍽️</div>
        <div class="stat-label">Cuisine</div>
        <div class="stat-value">${escapeHtml(recipe.cuisine || '—')}</div>
      </div>
    </div>

    <div class="detail-section">
      <h3>🥗 Ingredients from your fridge</h3>
      <ul class="have-list">${availList}</ul>
    </div>

    ${extraList ? `<div class="detail-section">
      <h3>🛒 You'll need to buy</h3>
      <ul class="need-list">${extraList}</ul>
    </div>` : ''}

    <div class="detail-section detail-steps">
      <h3>👨‍🍳 Instructions</h3>
      <ol>${steps}</ol>
    </div>

    ${recipe.tip ? `<div class="detail-tip">💡 <strong>Tip:</strong> ${escapeHtml(recipe.tip)}</div>` : ''}

    <div style="padding:16px 24px;display:flex;gap:10px;flex-wrap:wrap;">
      <button class="btn btn-primary" onclick="emailSaved_fromDetail('${recipe.id}')">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
        </svg>
        Email This Recipe
      </button>
      <button class="btn btn-danger" onclick="removeAndCloseDetail('${recipe.id}')">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/>
        </svg>
        Unsave
      </button>
    </div>
  `;

  document.getElementById('detailModal').hidden   = false;
  document.getElementById('detailBackdrop').hidden = false;
  document.body.style.overflow = 'hidden';
}

function emailSaved_fromDetail(recipeId) {
  closeDetail();
  showEmailModal(recipeId, true);
}

function removeAndCloseDetail(recipeId) {
  removeSaved(recipeId);
  closeDetail();
}

function closeDetail() {
  document.getElementById('detailModal').hidden   = true;
  document.getElementById('detailBackdrop').hidden = true;
  document.body.style.overflow = '';
}

// ─── Email Modal ──────────────────────────────────────────────
function showEmailModal(recipeId, fromSaved = false) {
  state.pendingEmailId = recipeId;

  const modal  = document.getElementById('emailModal');
  const backdrop = document.getElementById('emailBackdrop');

  document.getElementById('emailInput').value = '';
  modal.hidden    = false;
  backdrop.hidden = false;
  document.body.style.overflow = 'hidden';

  setTimeout(() => document.getElementById('emailInput').focus(), 100);
}

function closeEmailModal() {
  document.getElementById('emailModal').hidden    = true;
  document.getElementById('emailBackdrop').hidden = true;
  document.body.style.overflow = '';
  state.pendingEmailId = null;
}

function onEmailKeydown(e) {
  if (e.key === 'Enter') { e.preventDefault(); sendEmail(); }
}

async function sendEmail() {
  const email  = document.getElementById('emailInput').value.trim();
  const btn    = document.getElementById('sendEmailBtn');

  if (!email) { showToast('Please enter your email address.', 'error'); return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showToast('Please enter a valid email address.', 'error');
    return;
  }

  const recipeId = state.pendingEmailId;
  const recipe   = [...state.recipes, ...state.savedRecipes].find(r => r.id === recipeId);
  if (!recipe) { showToast('Recipe not found.', 'error'); return; }

  btn.disabled = true;
  btn.textContent = 'Sending…';

  try {
    const res  = await fetch('/api/email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, recipe })
    });
    const data = await res.json();

    if (!res.ok) {
      if (data.setup) {
        showToast('Email not configured. Add SMTP settings to .env file.', 'error');
      } else {
        throw new Error(data.error || 'Failed to send email.');
      }
    } else {
      closeEmailModal();
      showToast(`Recipe sent to ${email} 📬`, 'success');
    }

  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    btn.disabled = false;
    btn.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
      </svg> Send Recipe`;
  }
}

// ─── Reset App ────────────────────────────────────────────────
function resetApp() {
  if (state.currentScreen === 'upload') return;
  if (!confirm('Start over? Your current session will be cleared.')) return;

  resetUpload();
  state.ingredients = [];
  state.recipes     = [];
  state.activeTab   = 'available';

  showScreen('upload');
}

// ─── Loading Overlay ──────────────────────────────────────────
function showLoading(msg) {
  document.getElementById('loadingMsg').textContent = msg;
  document.getElementById('loadingOverlay').hidden = false;
  document.body.style.overflow = 'hidden';
}

function hideLoading() {
  document.getElementById('loadingOverlay').hidden = true;
  document.body.style.overflow = '';
}

// ─── Toast ────────────────────────────────────────────────────
let toastTimer = null;

function showToast(message, type = 'default', duration = 3200) {
  const toast = document.getElementById('toast');
  if (toastTimer) clearTimeout(toastTimer);

  toast.textContent = message;
  toast.className = `toast ${type} show`;
  toastTimer = setTimeout(() => toast.classList.remove('show'), duration);
}

// ─── Keyboard Shortcuts ───────────────────────────────────────
function initKeyboard() {
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (!document.getElementById('detailModal').hidden)  { closeDetail();      return; }
      if (!document.getElementById('emailModal').hidden)   { closeEmailModal();  return; }
      if (!document.getElementById('savedDrawer').hidden)  { toggleDrawer();     return; }
    }
  });
}

// ─── Helpers ──────────────────────────────────────────────────
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function capitalise(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}
