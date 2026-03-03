/* ============================================================
   FRIDGECHEF — Frontend Application
   Features: Image compression, i18n (EN/ZH/FR), full recipe flow
   ============================================================ */

// ─── Translations ─────────────────────────────────────────────
const TRANSLATIONS = {
  en: {
    saved: 'Saved',
    step1: 'Upload Photo', step2: 'Review Ingredients', step3: 'Get Recipes',
    heroTitle: "What's in your fridge?",
    heroSubtitle: "Snap or upload a photo — our AI chef will identify your ingredients and suggest delicious recipes you can make right now.",
    dragDrop: 'Drag & drop a photo here',
    uploadHint: 'Supports JPEG, PNG, WebP — max 20 MB',
    uploadPhoto: 'Upload Photo', takePhoto: 'Take Photo', changePhoto: 'Change photo',
    identifyBtn: 'Identify Ingredients',
    foundIngredients: 'Found Ingredients',
    editBefore: 'Edit ingredients before finding recipes.',
    editorHint: 'Tap × to remove • type below to add more',
    addPlaceholder: 'Add an ingredient…', addBtn: 'Add',
    findRecipes: 'Find Recipes',
    recipeSuggestions: 'Recipe Suggestions', basedOn: 'Based on your ingredients',
    tabHave: 'Use What I Have', tabExtra: 'Need a Few More',
    emailTitle: '📧 Email This Recipe',
    emailDesc: "Enter your email and we'll send the full recipe with instructions.",
    emailLabel: 'Your email address', emailPlaceholder: 'you@example.com',
    sendRecipe: 'Send Recipe', sending: 'Sending…',
    savedRecipes: 'Saved Recipes',
    noSaved: "No saved recipes yet.\nTap ❤️ on any recipe to save it here.",
    fromFridge: '🥗 Ingredients from your fridge', toBuy: "🛒 You'll need to buy",
    instructions: '👨‍🍳 Instructions', emailRecipe: 'Email This Recipe', unsave: 'Unsave',
    analysingPhoto: 'Analysing your photo…',
    findingRecipes: 'Finding the best recipes for you…',
    selectPhotoFirst: 'Please select a photo first.',
    noFoodDetected: 'No food items detected. Try a clearer photo of your ingredients.',
    addOneIngredient: 'Please add at least one ingredient.',
    alreadyInList: 'is already in the list.',
    enterEmail: 'Please enter your email address.',
    validEmail: 'Please enter a valid email address.',
    recipeNotFound: 'Recipe not found.',
    recipeSaved: 'Recipe saved! ❤️', removedFromSaved: 'Removed from saved recipes.',
    emailNotConfigured: 'Email not configured. Add SMTP settings to .env file.',
    typeJpegPng: 'Please upload a JPEG, PNG, WebP, or GIF image.',
    imageTooLarge: 'Image must be under 20 MB.',
    heicNotSupported: 'HEIC photos are not supported. Please use "Take Photo" or convert to JPEG.',
    compressingImage: 'Compressing image…',
    backBtn: 'Back',
    weFounded: 'We found', ingredients: 'ingredients', ingredient: 'ingredient',
    editAsNeeded: '— edit as needed.',
    startOver: 'Start over? Your current session will be cleared.',
    emptyHaveTitle: 'All recipes need a few extras',
    emptyHaveDesc: 'Great news — switch to the "Need a Few More" tab to see recipes.',
    emptyExtraTitle: 'All recipes use only your ingredients!',
    emptyExtraDesc: 'Switch to the "Use What I Have" tab to explore your options.',
    cookTime: 'Cook Time', servings: 'Servings', difficulty: 'Difficulty', cuisine: 'Cuisine',
    noExtraNeeded: '✨ No extra ingredients needed!',
    sentTo: 'Recipe sent to',
    youHave: 'You have', youllNeed: "You'll need",
    viewInstructions: 'View Instructions', hideInstructions: 'Hide Instructions',
  },
  zh: {
    saved: '已收藏',
    step1: '上传照片', step2: '确认食材', step3: '获取食谱',
    heroTitle: '你的冰箱里有什么？',
    heroSubtitle: '拍一张照片或上传图片，我们的AI厨师将识别您的食材并推荐您现在就可以做的美味食谱。',
    dragDrop: '将照片拖放到这里',
    uploadHint: '支持 JPEG、PNG、WebP — 最大 20 MB',
    uploadPhoto: '上传照片', takePhoto: '拍照', changePhoto: '更换照片',
    identifyBtn: '识别食材',
    foundIngredients: '识别到的食材',
    editBefore: '查找食谱前请编辑食材列表。',
    editorHint: '点击 × 删除 • 在下方输入添加更多',
    addPlaceholder: '添加食材…', addBtn: '添加',
    findRecipes: '查找食谱',
    recipeSuggestions: '推荐食谱', basedOn: '根据您的食材推荐',
    tabHave: '用现有食材', tabExtra: '还需购买少量',
    emailTitle: '📧 发送食谱',
    emailDesc: '输入您的邮箱，我们将发送完整食谱和烹饪步骤。',
    emailLabel: '您的邮箱地址', emailPlaceholder: 'you@example.com',
    sendRecipe: '发送食谱', sending: '发送中…',
    savedRecipes: '已收藏的食谱',
    noSaved: '暂无收藏食谱。\n点击食谱上的 ❤️ 收藏。',
    fromFridge: '🥗 冰箱中已有的食材', toBuy: '🛒 需要购买',
    instructions: '👨‍🍳 烹饪步骤', emailRecipe: '发送食谱', unsave: '取消收藏',
    analysingPhoto: '正在分析您的照片…',
    findingRecipes: '正在为您寻找最佳食谱…',
    selectPhotoFirst: '请先选择一张照片。',
    noFoodDetected: '未检测到食物。请尝试拍摄更清晰的食材照片。',
    addOneIngredient: '请至少添加一种食材。',
    alreadyInList: '已在列表中。',
    enterEmail: '请输入您的邮箱地址。',
    validEmail: '请输入有效的邮箱地址。',
    recipeNotFound: '未找到食谱。',
    recipeSaved: '食谱已收藏！❤️', removedFromSaved: '已从收藏中删除。',
    emailNotConfigured: '邮件服务未配置，请在 .env 文件中添加 SMTP 设置。',
    typeJpegPng: '请上传 JPEG、PNG、WebP 或 GIF 格式的图片。',
    imageTooLarge: '图片必须小于 20 MB。',
    heicNotSupported: '不支持 HEIC 格式，请点击"拍照"或将图片转换为 JPEG。',
    compressingImage: '正在压缩图片…',
    backBtn: '返回',
    weFounded: '识别到', ingredients: '种食材', ingredient: '种食材',
    editAsNeeded: '，可按需编辑。',
    startOver: '重新开始？当前会话将被清除。',
    emptyHaveTitle: '所有食谱都需要额外食材',
    emptyHaveDesc: '好消息 — 切换到"还需购买少量"标签查看食谱。',
    emptyExtraTitle: '所有食谱只需您现有的食材！',
    emptyExtraDesc: '切换到"用现有食材"标签探索更多选项。',
    cookTime: '烹饪时间', servings: '份量', difficulty: '难度', cuisine: '菜系',
    noExtraNeeded: '✨ 无需额外购买食材！',
    sentTo: '食谱已发送至',
    youHave: '您有', youllNeed: '还需购买',
    viewInstructions: '查看步骤', hideInstructions: '隐藏步骤',
  },
  fr: {
    saved: 'Sauvegardés',
    step1: 'Télécharger', step2: 'Ingrédients', step3: 'Recettes',
    heroTitle: "Qu'y a-t-il dans votre frigo ?",
    heroSubtitle: "Prenez ou téléchargez une photo — notre chef IA identifiera vos ingrédients et suggérera de délicieuses recettes à préparer maintenant.",
    dragDrop: 'Glissez-déposez une photo ici',
    uploadHint: 'JPEG, PNG, WebP — 20 Mo max',
    uploadPhoto: 'Télécharger', takePhoto: 'Prendre une photo', changePhoto: 'Changer la photo',
    identifyBtn: 'Identifier les ingrédients',
    foundIngredients: 'Ingrédients détectés',
    editBefore: 'Modifiez les ingrédients avant de chercher des recettes.',
    editorHint: 'Appuyez sur × pour supprimer • tapez ci-dessous pour en ajouter',
    addPlaceholder: 'Ajouter un ingrédient…', addBtn: 'Ajouter',
    findRecipes: 'Trouver des recettes',
    recipeSuggestions: 'Suggestions de recettes', basedOn: 'Basé sur vos ingrédients',
    tabHave: "Avec ce que j'ai", tabExtra: 'Quelques achats',
    emailTitle: '📧 Envoyer la recette',
    emailDesc: "Entrez votre e-mail et nous enverrons la recette complète avec les instructions.",
    emailLabel: 'Votre adresse e-mail', emailPlaceholder: 'vous@exemple.com',
    sendRecipe: 'Envoyer la recette', sending: 'Envoi…',
    savedRecipes: 'Recettes sauvegardées',
    noSaved: "Aucune recette sauvegardée.\nAppuyez sur ❤️ pour sauvegarder.",
    fromFridge: '🥗 Ingrédients de votre frigo', toBuy: '🛒 À acheter',
    instructions: '👨‍🍳 Instructions', emailRecipe: 'Envoyer par e-mail', unsave: 'Retirer',
    analysingPhoto: 'Analyse de votre photo…',
    findingRecipes: 'Recherche des meilleures recettes…',
    selectPhotoFirst: "Veuillez d'abord sélectionner une photo.",
    noFoodDetected: 'Aucun aliment détecté. Essayez une photo plus nette.',
    addOneIngredient: 'Veuillez ajouter au moins un ingrédient.',
    alreadyInList: 'est déjà dans la liste.',
    enterEmail: 'Veuillez entrer votre adresse e-mail.',
    validEmail: 'Veuillez entrer une adresse e-mail valide.',
    recipeNotFound: 'Recette introuvable.',
    recipeSaved: 'Recette sauvegardée ! ❤️', removedFromSaved: 'Retirée des sauvegardées.',
    emailNotConfigured: 'Service e-mail non configuré. Ajoutez les paramètres SMTP dans .env.',
    typeJpegPng: 'Veuillez télécharger une image JPEG, PNG, WebP ou GIF.',
    imageTooLarge: "L'image doit faire moins de 20 Mo.",
    heicNotSupported: "Le format HEIC n'est pas supporté. Utilisez \"Prendre une photo\" ou convertissez en JPEG.",
    compressingImage: "Compression de l'image…",
    backBtn: 'Retour',
    weFounded: 'Nous avons trouvé', ingredients: 'ingrédients', ingredient: 'ingrédient',
    editAsNeeded: ' — modifiez si nécessaire.',
    startOver: 'Recommencer ? La session actuelle sera effacée.',
    emptyHaveTitle: 'Toutes les recettes nécessitent des extras',
    emptyHaveDesc: "Bonne nouvelle — passez à l'onglet \"Quelques achats\" pour voir les recettes.",
    emptyExtraTitle: 'Toutes les recettes utilisent vos ingrédients !',
    emptyExtraDesc: "Passez à l'onglet \"Avec ce que j'ai\" pour explorer.",
    cookTime: 'Temps de cuisson', servings: 'Portions', difficulty: 'Difficulté', cuisine: 'Cuisine',
    noExtraNeeded: '✨ Aucun ingrédient supplémentaire nécessaire !',
    sentTo: 'Recette envoyée à',
    youHave: 'Vous avez', youllNeed: 'À acheter',
    viewInstructions: 'Voir les étapes', hideInstructions: 'Masquer les étapes',
  },
};

// ─── State ────────────────────────────────────────────────────
const state = {
  currentScreen:  'upload',
  uploadedFile:   null,
  previewUrl:     null,
  ingredients:    [],
  recipes:        [],
  activeTab:      'available',
  savedRecipes:   [],
  pendingEmailId: null,
  lang:           'en',
};

const STORAGE_KEY  = 'fridgechef_saved_v1';
const LANG_KEY     = 'fridgechef_lang';

// ─── i18n ─────────────────────────────────────────────────────
function t(key) {
  return (TRANSLATIONS[state.lang] || TRANSLATIONS.en)[key] || TRANSLATIONS.en[key] || key;
}

function applyTranslations() {
  // Text content
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.dataset.i18n;
    el.textContent = t(key);
  });
  // Placeholders
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });
  // Highlight active lang button
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.lang === state.lang);
  });
  // Update document lang attribute
  document.documentElement.lang = state.lang;
}

function setLanguage(lang) {
  if (!TRANSLATIONS[lang]) return;
  state.lang = lang;
  localStorage.setItem(LANG_KEY, lang);
  applyTranslations();
  // Re-render dynamic content that embeds translated strings
  if (state.currentScreen === 'ingredients') {
    renderIngredients();
    updateIngredientSummary();
  }
  if (state.currentScreen === 'recipes') {
    renderTab();
  }
}

// ─── Init ─────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  // Restore language preference
  const savedLang = localStorage.getItem(LANG_KEY);
  if (savedLang && TRANSLATIONS[savedLang]) state.lang = savedLang;

  loadSaved();
  initUpload();
  initKeyboard();
  updateSavedCount();
  applyTranslations();
});

// ─── Screen Navigation ────────────────────────────────────────
function showScreen(name) {
  document.querySelectorAll('.screen').forEach(s => {
    s.classList.remove('active');
    s.hidden = true;
  });
  const target = document.getElementById(`${name}Screen`);
  if (!target) return;
  target.hidden = false;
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
  document.querySelectorAll('.step-connector').forEach((c, i) => {
    c.classList.toggle('done', i + 1 < current);
  });
}

// ─── Image Compression ────────────────────────────────────────
/**
 * Resize and compress an image using the Canvas API.
 * Targets ≤ 1920 px on the long edge and ≤ 1.5 MB JPEG output.
 * Falls back gracefully to the original file on any error.
 */
async function compressImage(file, maxPx = 1920, quality = 0.82) {
  return new Promise(resolve => {
    // Only compress if there's real need
    const needsResize = file.size > 500 * 1024; // > 500 KB
    if (!needsResize) return resolve(file);

    const url = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      URL.revokeObjectURL(url);
      try {
        let { width: w, height: h } = img;
        const scale = maxPx / Math.max(w, h);
        if (scale < 1) { w = Math.round(w * scale); h = Math.round(h * scale); }

        const canvas = document.createElement('canvas');
        canvas.width  = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);

        // Reduce quality further if still large
        let q = quality;
        canvas.toBlob(blob => {
          if (!blob) return resolve(file);
          // If still > 1.5 MB, compress again at lower quality
          if (blob.size > 1.5 * 1024 * 1024) {
            q = Math.max(0.60, quality - 0.15);
            canvas.toBlob(blob2 => resolve(blob2 || file), 'image/jpeg', q);
          } else {
            resolve(blob);
          }
        }, 'image/jpeg', q);
      } catch {
        resolve(file);
      }
    };

    img.onerror = () => { URL.revokeObjectURL(url); resolve(file); };
    img.src = url;
  });
}

// ─── File Upload / Camera ─────────────────────────────────────
function initUpload() {
  const dropZone = document.getElementById('dropZone');

  dropZone.addEventListener('dragover', e => {
    e.preventDefault();
    dropZone.classList.add('drag-over');
  });
  dropZone.addEventListener('dragleave', e => {
    if (!dropZone.contains(e.relatedTarget)) dropZone.classList.remove('drag-over');
  });
  dropZone.addEventListener('drop', e => {
    e.preventDefault();
    dropZone.classList.remove('drag-over');
    const file = e.dataTransfer?.files?.[0];
    if (file) handleFileSelected(file);
  });
  dropZone.addEventListener('click', e => {
    if (!e.target.closest('label')) document.getElementById('fileInput').click();
  });
  dropZone.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); document.getElementById('fileInput').click(); }
  });

  document.getElementById('fileInput').addEventListener('change', e => {
    const file = e.target.files?.[0];
    if (file) handleFileSelected(file);
    e.target.value = '';
  });
  document.getElementById('cameraInput').addEventListener('change', e => {
    const file = e.target.files?.[0];
    if (file) handleFileSelected(file);
    e.target.value = '';
  });
}

function handleFileSelected(file) {
  const mime = (file.type || '').toLowerCase();

  // Detect HEIC/HEIF — not supported by Canvas or Claude API
  if (mime.includes('heic') || mime.includes('heif') || file.name.toLowerCase().endsWith('.heic') || file.name.toLowerCase().endsWith('.heif')) {
    showToast(t('heicNotSupported'), 'error');
    return;
  }

  const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
  if (mime && !allowed.includes(mime)) {
    showToast(t('typeJpegPng'), 'error');
    return;
  }
  if (file.size > 20 * 1024 * 1024) {
    showToast(t('imageTooLarge'), 'error');
    return;
  }

  if (state.previewUrl) URL.revokeObjectURL(state.previewUrl);

  state.uploadedFile = file;
  state.previewUrl   = URL.createObjectURL(file);

  document.getElementById('previewImg').src     = state.previewUrl;
  document.getElementById('dropZone').hidden    = true;
  document.getElementById('previewWrap').hidden = false;
}

function resetUpload() {
  if (state.previewUrl) { URL.revokeObjectURL(state.previewUrl); state.previewUrl = null; }
  state.uploadedFile = null;
  document.getElementById('previewImg').src     = '';
  document.getElementById('dropZone').hidden    = false;
  document.getElementById('previewWrap').hidden = true;
}

// ─── Step 1 → 2: Identify Ingredients ────────────────────────
async function startAnalysis() {
  if (!state.uploadedFile) { showToast(t('selectPhotoFirst'), 'error'); return; }

  showLoading(t('compressingImage'));

  // Compress before upload (critical for mobile photos)
  let fileToUpload;
  try {
    fileToUpload = await compressImage(state.uploadedFile);
    console.log(`Image: ${(state.uploadedFile.size / 1024).toFixed(0)} KB → ${(fileToUpload.size / 1024).toFixed(0)} KB`);
  } catch {
    fileToUpload = state.uploadedFile; // fallback
  }

  showLoading(t('analysingPhoto'));

  const formData = new FormData();
  formData.append('image', fileToUpload, 'photo.jpg');
  formData.append('lang', state.lang);

  try {
    const res  = await fetch('/api/identify', { method: 'POST', body: formData });
    const data = await res.json();

    if (!res.ok) throw new Error(data.error || 'Failed to identify ingredients.');

    state.ingredients = data.ingredients || [];

    if (state.ingredients.length === 0) {
      hideLoading();
      showToast(t('noFoodDetected'), 'error');
      return;
    }

    hideLoading();
    renderIngredients();
    showScreen('ingredients');
    updateIngredientSummary();

    // Show thumbnail
    document.getElementById('thumbImg').src = state.previewUrl;

  } catch (err) {
    hideLoading();
    showToast(err.message, 'error');
  }
}

function updateIngredientSummary() {
  const count = state.ingredients.length;
  const word  = count === 1 ? t('ingredient') : t('ingredients');
  document.getElementById('ingredientSummary').textContent =
    `${t('weFounded')} ${count} ${word} ${t('editAsNeeded')}`;
}

// ─── Ingredient Editor ─────────────────────────────────────────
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
  if (state.ingredients.length === 0) showToast(t('addOneIngredient'), 'info');
}

function addIngredient() {
  const input = document.getElementById('addInput');
  const name  = input.value.trim().toLowerCase();
  if (!name) return;

  if (state.ingredients.some(i => i.name === name)) {
    showToast(`"${capitalise(name)}" ${t('alreadyInList')}`, 'info');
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

// ─── Step 2 → 3: Generate Recipes ────────────────────────────
async function startRecipeGeneration() {
  if (state.ingredients.length === 0) { showToast(t('addOneIngredient'), 'error'); return; }

  showLoading(t('findingRecipes'));

  try {
    const res  = await fetch('/api/recipes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ingredients: state.ingredients, lang: state.lang })
    });
    const data = await res.json();

    if (!res.ok) throw new Error(data.error || 'Failed to generate recipes.');

    state.recipes   = data.recipes || [];
    state.activeTab = 'available';

    hideLoading();
    renderRecipes();
    showScreen('recipes');

    const ingNames = state.ingredients.slice(0, 3).map(i => capitalise(i.name)).join(', ');
    const extra    = state.ingredients.length > 3 ? ` +${state.ingredients.length - 3}` : '';
    document.getElementById('recipeSummary').textContent = `${t('basedOn')}: ${ingNames}${extra}`;

  } catch (err) {
    hideLoading();
    showToast(err.message, 'error');
  }
}

// ─── Recipe Display ────────────────────────────────────────────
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
        <h3>${isAvail ? escapeHtml(t('emptyHaveTitle')) : escapeHtml(t('emptyExtraTitle'))}</h3>
        <p>${isAvail ? escapeHtml(t('emptyHaveDesc')) : escapeHtml(t('emptyExtraDesc'))}</p>
      </div>`;
    return;
  }

  list.forEach(recipe => {
    const globalIdx = state.recipes.indexOf(recipe);
    grid.appendChild(buildRecipeCard(recipe, globalIdx));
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
    ? `<div class="ing-group need"><h4>${escapeHtml(t('youllNeed'))}</h4><ul>${extraList}</ul></div>`
    : '';

  const stepItems = (recipe.instructions || []).map(s => `<li>${escapeHtml(s)}</li>`).join('');
  const tipHtml   = recipe.tip ? `<div class="tip-box">💡 ${escapeHtml(recipe.tip)}</div>` : '';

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
          <h4>${escapeHtml(t('youHave'))}</h4>
          <ul>${availList}</ul>
        </div>
        ${extraSection}
      </div>

      <div class="instructions-toggle">
        <button class="toggle-btn" aria-expanded="false" onclick="toggleInstructions(this)">
          ${escapeHtml(t('viewInstructions'))}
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
  // Update text node (first text node before the arrow span)
  const textNode = [...btn.childNodes].find(n => n.nodeType === Node.TEXT_NODE);
  if (textNode) textNode.textContent = isOpen ? t('viewInstructions') : t('hideInstructions') + ' ';
}

// ─── Save / Unsave ────────────────────────────────────────────
function loadSaved() {
  try { state.savedRecipes = JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
  catch { state.savedRecipes = []; }
}
function persistSaved() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state.savedRecipes)); }
function isRecipeSaved(id) { return state.savedRecipes.some(r => r.id === id); }

function toggleSave(recipeId) {
  const recipe = state.recipes.find(r => r.id === recipeId);
  if (!recipe) return;

  if (isRecipeSaved(recipeId)) {
    state.savedRecipes = state.savedRecipes.filter(r => r.id !== recipeId);
    persistSaved(); updateSavedCount(); refreshCardSaveBtn(recipeId, false);
    showToast(t('removedFromSaved'), 'info');
  } else {
    state.savedRecipes.unshift({ ...recipe, savedAt: Date.now() });
    persistSaved(); updateSavedCount(); refreshCardSaveBtn(recipeId, true); animateSavedCount();
    showToast(t('recipeSaved'), 'success');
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
  if (saved) { btn.classList.add('pop'); setTimeout(() => btn.classList.remove('pop'), 400); }
}

function updateSavedCount() {
  const el = document.getElementById('savedCount');
  const count = state.savedRecipes.length;
  el.textContent = count;
  el.hidden = count === 0;
}

function animateSavedCount() {
  const el = document.getElementById('savedCount');
  el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
}

// ─── Saved Recipes Drawer ──────────────────────────────────────
function toggleDrawer() {
  const drawer   = document.getElementById('savedDrawer');
  const backdrop = document.getElementById('drawerBackdrop');
  const isOpen   = !drawer.hidden;
  if (isOpen) {
    drawer.hidden = true; backdrop.hidden = true; document.body.style.overflow = '';
  } else {
    renderDrawer(); drawer.hidden = false; backdrop.hidden = false; document.body.style.overflow = 'hidden';
  }
}

function renderDrawer() {
  const body = document.getElementById('drawerBody');
  body.innerHTML = '';

  if (state.savedRecipes.length === 0) {
    body.innerHTML = `
      <div class="drawer-empty">
        <div class="empty-icon">🤍</div>
        <p>${escapeHtml(t('noSaved')).replace('\n', '<br>')}</p>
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
  persistSaved(); updateSavedCount(); renderDrawer(); refreshCardSaveBtn(recipeId, false);
  showToast(t('removedFromSaved'), 'info');
}

function emailSavedRecipe(recipeId) { toggleDrawer(); showEmailModal(recipeId, true); }

// ─── Recipe Detail Modal ───────────────────────────────────────
function viewSavedRecipe(recipeId) {
  const recipe = state.savedRecipes.find(r => r.id === recipeId);
  if (!recipe) return;
  toggleDrawer();

  const body      = document.getElementById('detailBody');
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
        <div class="stat-label">${escapeHtml(t('cookTime'))}</div>
        <div class="stat-value">${escapeHtml(recipe.cookTime || '—')}</div>
      </div>
      <div class="stat-item">
        <div class="stat-icon">👥</div>
        <div class="stat-label">${escapeHtml(t('servings'))}</div>
        <div class="stat-value">${recipe.servings || '—'}</div>
      </div>
      <div class="stat-item">
        <div class="stat-icon">📊</div>
        <div class="stat-label">${escapeHtml(t('difficulty'))}</div>
        <div class="stat-value">${escapeHtml(recipe.difficulty || '—')}</div>
      </div>
      <div class="stat-item">
        <div class="stat-icon">🍽️</div>
        <div class="stat-label">${escapeHtml(t('cuisine'))}</div>
        <div class="stat-value">${escapeHtml(recipe.cuisine || '—')}</div>
      </div>
    </div>

    <div class="detail-section">
      <h3>${escapeHtml(t('fromFridge'))}</h3>
      <ul class="have-list">${availList}</ul>
    </div>

    ${extraList ? `<div class="detail-section">
      <h3>${escapeHtml(t('toBuy'))}</h3>
      <ul class="need-list">${extraList}</ul>
    </div>` : ''}

    <div class="detail-section detail-steps">
      <h3>${escapeHtml(t('instructions'))}</h3>
      <ol>${steps}</ol>
    </div>

    ${recipe.tip ? `<div class="detail-tip">💡 <strong>Tip:</strong> ${escapeHtml(recipe.tip)}</div>` : ''}

    <div style="padding:16px 24px;display:flex;gap:10px;flex-wrap:wrap;">
      <button class="btn btn-primary" onclick="emailSaved_fromDetail('${recipe.id}')">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
        </svg>
        ${escapeHtml(t('emailRecipe'))}
      </button>
      <button class="btn btn-danger" onclick="removeAndCloseDetail('${recipe.id}')">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/>
        </svg>
        ${escapeHtml(t('unsave'))}
      </button>
    </div>
  `;

  document.getElementById('detailModal').hidden    = false;
  document.getElementById('detailBackdrop').hidden = false;
  document.body.style.overflow = 'hidden';
}

function emailSaved_fromDetail(recipeId) { closeDetail(); showEmailModal(recipeId, true); }
function removeAndCloseDetail(recipeId) { removeSaved(recipeId); closeDetail(); }

function closeDetail() {
  document.getElementById('detailModal').hidden    = true;
  document.getElementById('detailBackdrop').hidden = true;
  document.body.style.overflow = '';
}

// ─── Email Modal ───────────────────────────────────────────────
function showEmailModal(recipeId) {
  state.pendingEmailId = recipeId;
  document.getElementById('emailInput').value = '';
  document.getElementById('emailModal').hidden    = false;
  document.getElementById('emailBackdrop').hidden = false;
  document.body.style.overflow = 'hidden';
  setTimeout(() => document.getElementById('emailInput').focus(), 100);
}

function closeEmailModal() {
  document.getElementById('emailModal').hidden    = true;
  document.getElementById('emailBackdrop').hidden = true;
  document.body.style.overflow = '';
  state.pendingEmailId = null;
}

function onEmailKeydown(e) { if (e.key === 'Enter') { e.preventDefault(); sendEmail(); } }

async function sendEmail() {
  const email = document.getElementById('emailInput').value.trim();
  const btn   = document.getElementById('sendEmailBtn');

  if (!email) { showToast(t('enterEmail'), 'error'); return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showToast(t('validEmail'), 'error'); return; }

  const recipeId = state.pendingEmailId;
  const recipe   = [...state.recipes, ...state.savedRecipes].find(r => r.id === recipeId);
  if (!recipe) { showToast(t('recipeNotFound'), 'error'); return; }

  btn.disabled   = true;
  const sendSpan = btn.querySelector('[data-i18n="sendRecipe"]') || btn;
  const origHTML = btn.innerHTML;
  btn.innerHTML  = `<span>${escapeHtml(t('sending'))}</span>`;

  try {
    const res  = await fetch('/api/email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, recipe })
    });
    const data = await res.json();

    if (!res.ok) {
      if (data.setup) showToast(t('emailNotConfigured'), 'error');
      else throw new Error(data.error || 'Failed to send email.');
    } else {
      closeEmailModal();
      showToast(`${t('sentTo')} ${email} 📬`, 'success');
    }
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    btn.disabled = false;
    btn.innerHTML = origHTML;
  }
}

// ─── Reset App ─────────────────────────────────────────────────
function resetApp() {
  if (state.currentScreen === 'upload') return;
  if (!confirm(t('startOver'))) return;
  resetUpload();
  state.ingredients = [];
  state.recipes     = [];
  state.activeTab   = 'available';
  showScreen('upload');
}

// ─── Loading Overlay ───────────────────────────────────────────
function showLoading(msg) {
  document.getElementById('loadingMsg').textContent = msg;
  document.getElementById('loadingOverlay').hidden  = false;
  document.body.style.overflow = 'hidden';
}
function hideLoading() {
  document.getElementById('loadingOverlay').hidden = true;
  document.body.style.overflow = '';
}

// ─── Toast ─────────────────────────────────────────────────────
let toastTimer = null;
function showToast(message, type = 'default', duration = 3400) {
  const toast = document.getElementById('toast');
  if (toastTimer) clearTimeout(toastTimer);
  toast.textContent = message;
  toast.className = `toast ${type} show`;
  toastTimer = setTimeout(() => toast.classList.remove('show'), duration);
}

// ─── Keyboard Shortcuts ────────────────────────────────────────
function initKeyboard() {
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (!document.getElementById('detailModal').hidden)  { closeDetail();      return; }
      if (!document.getElementById('emailModal').hidden)   { closeEmailModal();  return; }
      if (!document.getElementById('savedDrawer').hidden)  { toggleDrawer();     return; }
    }
  });
}

// ─── Helpers ───────────────────────────────────────────────────
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function capitalise(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}
