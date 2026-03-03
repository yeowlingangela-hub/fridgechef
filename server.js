require('dotenv').config();
const express    = require('express');
const multer     = require('multer');
const Anthropic  = require('@anthropic-ai/sdk');
const nodemailer = require('nodemailer');
const path       = require('path');

// ── Startup checks ─────────────────────────────────────────────
if (!process.env.ANTHROPIC_API_KEY) {
  console.error('\n❌  ANTHROPIC_API_KEY is not set!');
  console.error('    Copy .env.example to .env and add your key.\n');
  process.exit(1);
}
console.log('✓  API key loaded:', process.env.ANTHROPIC_API_KEY.slice(0, 18) + '…');

const app = express();

// ── Multer — memory storage, 25 MB limit ───────────────────────
// Client compresses before upload so 25 MB is a generous safety cap.
// We accept all image/* types here and validate more carefully below
// so we can return a proper JSON error instead of a multer exception.
const upload = multer({
  storage: multer.memoryStorage(),
  limits:  { fileSize: 25 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const mime = (file.mimetype || '').toLowerCase();
    // Reject HEIC/HEIF at the gate — Claude API does not accept them
    if (mime.includes('heic') || mime.includes('heif')) {
      return cb(new Error('HEIC_FORMAT'));
    }
    const ok = /^image\/(jpeg|jpg|png|webp|gif)$/i.test(mime);
    ok ? cb(null, true) : cb(new Error(`UNSUPPORTED_TYPE:${mime}`));
  }
});

// ── Anthropic client ───────────────────────────────────────────
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// ── Helpers ────────────────────────────────────────────────────

/**
 * Claude API accepts only these four media types.
 * Normalise non-standard variants.
 */
function normaliseMediaType(raw) {
  const map = {
    'image/jpg':  'image/jpeg',
    'image/jpeg': 'image/jpeg',
    'image/png':  'image/png',
    'image/gif':  'image/gif',
    'image/webp': 'image/webp',
  };
  return map[(raw || '').toLowerCase()] || 'image/jpeg';
}

/** Extract a JSON value from Claude's response even when it wraps it in markdown. */
function extractJSON(text) {
  text = text.trim();
  try { return JSON.parse(text); } catch {}

  const fence = text.match(/```(?:json)?\s*\n?([\s\S]*?)\n?```/);
  if (fence) { try { return JSON.parse(fence[1].trim()); } catch {} }

  const arrMatch = text.match(/\[[\s\S]*\]/);
  if (arrMatch) { try { return JSON.parse(arrMatch[0]); } catch {} }

  throw new Error('Could not parse JSON from model response.');
}

/** Build a human-readable error message from an Anthropic API error. */
function apiErrorMessage(err) {
  const status = err.status || err.statusCode;
  if (status === 401) return 'Invalid API key — check ANTHROPIC_API_KEY in your .env file.';
  if (status === 403) return 'API key does not have permission for this operation.';
  if (status === 413) return 'Image is too large for the Claude API. The client should have compressed it — please try again.';
  if (status === 429) return 'Rate limit reached. Please wait a moment and try again.';
  if (status === 529) return 'Claude API is overloaded. Please try again in a few seconds.';
  if (status >= 500)  return `Claude API server error (${status}). Please try again.`;
  if (status === 400) {
    const msg = (err.message || '').toLowerCase();
    if (msg.includes('image'))      return `Image rejected by API: ${err.message}`;
    if (msg.includes('media_type')) return `Unsupported image format: ${err.message}`;
    if (msg.includes('base64'))     return 'Image encoding error — please try a different photo.';
    if (msg.includes('too large'))  return 'Image is too large for the API. Please use a smaller photo.';
    return `Bad request: ${err.message}`;
  }
  return err.message || 'Unknown error from Claude API.';
}

/** Returns a language instruction to append to prompts. */
function langInstruction(lang) {
  if (lang === 'zh') {
    return '\n\nIMPORTANT: All text values in the JSON (name, description, instructions, tip, category) must be in Simplified Chinese (简体中文). JSON keys stay in English.';
  }
  if (lang === 'fr') {
    return '\n\nIMPORTANT: All text values in the JSON (name, description, instructions, tip, category) must be in French (Français). JSON keys stay in English.';
  }
  return '';
}

// ── POST /api/identify — vision endpoint ──────────────────────
app.post('/api/identify', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image received. Please select a photo and try again.' });
    }

    // Validate the buffer is non-trivially small
    if (req.file.buffer.length < 500) {
      return res.status(400).json({ error: 'The uploaded image appears to be empty or corrupt. Please try a different photo.' });
    }

    const mediaType = normaliseMediaType(req.file.mimetype);
    const base64    = req.file.buffer.toString('base64');
    const lang      = (req.body.lang || req.query.lang || 'en').trim();

    console.log(`→ /api/identify  ${(req.file.size / 1024).toFixed(0)} KB  ${req.file.mimetype} → ${mediaType}  lang=${lang}`);

    const response = await anthropic.messages.create({
      model:      'claude-sonnet-4-6',
      max_tokens: 1024,
      messages: [{
        role: 'user',
        content: [
          {
            type:   'image',
            source: { type: 'base64', media_type: mediaType, data: base64 }
          },
          {
            type: 'text',
            text: `Examine this image and identify every visible food ingredient, produce item, or food product.

Return a JSON array of objects. Each object must have:
- "name": string — ingredient name in lowercase (e.g. "cherry tomatoes")
- "quantity": string — estimated amount, or "some" if unclear
- "category": string — exactly one of: vegetable, fruit, dairy, meat, seafood, grain, condiment, spice, beverage, other

Example:
[
  {"name": "eggs", "quantity": "6", "category": "dairy"},
  {"name": "cherry tomatoes", "quantity": "1 cup", "category": "vegetable"},
  {"name": "olive oil", "quantity": "some", "category": "condiment"}
]

If no food items are visible, return: []
Return ONLY the JSON array — no explanation, no markdown.${langInstruction(lang)}`
          }
        ]
      }]
    });

    const raw = response.content[0]?.text;
    if (!raw) {
      return res.status(500).json({ error: 'Empty response from Claude API. Please try again.' });
    }

    let ingredients;
    try {
      ingredients = extractJSON(raw);
    } catch {
      console.error('✗ JSON parse failed. Raw response:', raw.slice(0, 300));
      return res.status(500).json({ error: 'Could not parse ingredient list from AI response. Please try again.' });
    }

    if (!Array.isArray(ingredients)) {
      return res.status(500).json({ error: 'Unexpected response format from AI. Please try again.' });
    }

    console.log(`✓ /api/identify  found ${ingredients.length} ingredients`);
    res.json({ ingredients, count: ingredients.length });

  } catch (err) {
    console.error('✗ /api/identify error:', err.status || '', err.message);
    if (err.error) console.error('  API error body:', JSON.stringify(err.error));

    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'Image exceeds the 25 MB server limit. The app should compress it — please try again.' });
    }
    if (err.message === 'HEIC_FORMAT') {
      return res.status(400).json({ error: 'HEIC/HEIF photos are not supported. Please convert to JPEG first or use the "Take Photo" button.' });
    }
    if (err.message && err.message.startsWith('UNSUPPORTED_TYPE:')) {
      const t = err.message.split(':')[1];
      return res.status(400).json({ error: `Unsupported file type "${t}". Please upload a JPEG, PNG, WebP, or GIF.` });
    }

    res.status(500).json({ error: apiErrorMessage(err) });
  }
});

// ── POST /api/recipes ─────────────────────────────────────────
app.post('/api/recipes', async (req, res) => {
  try {
    const { ingredients, lang = 'en', cuisine = 'any' } = req.body;
    if (!ingredients?.length) {
      return res.status(400).json({ error: 'At least one ingredient is required.' });
    }

    const list = ingredients.map(i => (typeof i === 'string' ? i : i.name)).join(', ');
    console.log(`→ /api/recipes  lang=${lang}  cuisine=${cuisine}  ingredients: ${list.slice(0, 100)}`);

    // Build cuisine constraint line for the prompt
    const cuisineNames = {
      chinese: 'Chinese',
      italian: 'Italian',
      french:  'French',
      western: 'Western / American',
    };
    const cuisineConstraint = (cuisine && cuisine !== 'any' && cuisineNames[cuisine])
      ? `\nIMPORTANT: All 3 recipes MUST be ${cuisineNames[cuisine]} cuisine. Every recipe must be a recognisable ${cuisineNames[cuisine]} dish.`
      : '\nChoose 3 diverse recipes from any cuisine that best suit the ingredients.';

    const response = await anthropic.messages.create({
      model:      'claude-sonnet-4-6',
      max_tokens: 4096,
      messages: [{
        role: 'user',
        content: `I have these ingredients: ${list}
${cuisineConstraint}

Suggest 3 delicious and achievable recipes. Include a mix of:
- Recipes using ONLY (or predominantly) the ingredients I already have
- Recipes that need just 1–4 extra common grocery items

Return a JSON array of exactly 3 recipe objects, each with this exact schema:
{
  "id": "recipe-1",
  "name": "Recipe Name",
  "emoji": "🍝",
  "description": "Appetising 1–2 sentence description.",
  "cuisine": "Italian",
  "difficulty": "Easy",
  "cookTime": "30 minutes",
  "prepTime": "10 minutes",
  "servings": 4,
  "availableIngredients": ["ingredient from my list"],
  "extraIngredients": ["extra item 1"],
  "instructions": ["Step 1.", "Step 2.", "Step 3.", "Step 4."],
  "tip": "Optional cooking tip."
}

Rules:
- "difficulty" must be exactly "Easy", "Medium", or "Hard"
- "extraIngredients" is [] when recipe uses only available ingredients
- "availableIngredients" lists only ingredients from my list that this recipe uses
- "instructions" has 4–8 clear steps
- Use ids "recipe-1" through "recipe-3"

Return ONLY the JSON array — no markdown, no explanation.${langInstruction(lang)}`
      }]
    });

    const raw = response.content[0]?.text;
    if (!raw) {
      return res.status(500).json({ error: 'Empty response from Claude API. Please try again.' });
    }

    let recipes;
    try {
      recipes = extractJSON(raw);
    } catch {
      console.error('✗ /api/recipes JSON parse failed. Raw:', raw.slice(0, 300));
      return res.status(500).json({ error: 'Could not parse recipes from AI response. Please try again.' });
    }

    if (!Array.isArray(recipes)) {
      return res.status(500).json({ error: 'Unexpected response format. Please try again.' });
    }

    recipes = recipes.map((r, i) => ({ ...r, id: r.id || `recipe-${i + 1}` }));
    console.log(`✓ /api/recipes  generated ${recipes.length} recipes`);
    res.json({ recipes });

  } catch (err) {
    console.error('✗ /api/recipes error:', err.status || '', err.message);
    res.status(500).json({ error: apiErrorMessage(err) });
  }
});

// ── POST /api/email ───────────────────────────────────────────
app.post('/api/email', async (req, res) => {
  try {
    const { email, recipe } = req.body;
    if (!email || !recipe) {
      return res.status(400).json({ error: 'Email address and recipe data are required.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
      return res.status(503).json({
        error: 'Email service is not configured. Add SMTP settings to your .env file.',
        setup: true
      });
    }

    const transporter = nodemailer.createTransport({
      host:   process.env.SMTP_HOST,
      port:   parseInt(process.env.SMTP_PORT || '587'),
      secure: process.env.SMTP_PORT === '465',
      auth:   { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
    });

    const availRows = (recipe.availableIngredients || [])
      .map(i => `<li style="padding:3px 0;color:#5d1a2b;">✓ ${i}</li>`).join('');
    const extraRows = (recipe.extraIngredients || []).length
      ? (recipe.extraIngredients || []).map(i => `<li style="padding:3px 0;color:#7e5030;">+ ${i}</li>`).join('')
      : '';
    const stepRows = (recipe.instructions || [])
      .map(s => `<li style="padding:7px 0;line-height:1.6;color:#3d2c18;">${s}</li>`).join('');

    const html = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${recipe.name} — FridgeChef</title></head>
<body style="margin:0;padding:20px;background:#f5e8cc;font-family:Georgia,serif;">
<div style="max-width:600px;margin:0 auto;background:#faf3e4;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(58,13,24,.2);">

  <div style="background:linear-gradient(135deg,#a0304a,#3d0e1e);padding:36px 24px;text-align:center;">
    <div style="font-size:40px;margin-bottom:10px;">🍳</div>
    <h1 style="margin:0;color:#faf3e4;font-size:28px;font-weight:700;font-family:Georgia,serif;">FridgeChef</h1>
    <p style="margin:8px 0 0;color:rgba(250,243,228,.75);font-size:13px;">Your AI kitchen companion</p>
  </div>

  <div style="padding:36px 28px;">
    <div style="text-align:center;margin-bottom:28px;">
      <div style="font-size:58px;margin-bottom:14px;">${recipe.emoji || '🍽️'}</div>
      <h2 style="margin:0 0 12px;font-size:26px;font-weight:700;color:#3d0e1e;font-family:Georgia,serif;">${recipe.name}</h2>
      <p style="margin:0;color:#6b4c38;font-size:15px;line-height:1.7;">${recipe.description || ''}</p>
    </div>

    <div style="display:flex;background:#f5e8cc;border-radius:10px;padding:18px;margin-bottom:28px;text-align:center;">
      <div style="flex:1;padding:0 8px;"><div style="font-size:20px;">⏱️</div><div style="font-size:11px;color:#8c5c38;margin:4px 0 2px;text-transform:uppercase;letter-spacing:.5px;">Cook Time</div><div style="font-size:14px;font-weight:600;color:#3d0e1e;">${recipe.cookTime || '—'}</div></div>
      <div style="flex:1;padding:0 8px;border-left:1px solid #edd3aa;border-right:1px solid #edd3aa;"><div style="font-size:20px;">👥</div><div style="font-size:11px;color:#8c5c38;margin:4px 0 2px;text-transform:uppercase;letter-spacing:.5px;">Servings</div><div style="font-size:14px;font-weight:600;color:#3d0e1e;">${recipe.servings || '—'}</div></div>
      <div style="flex:1;padding:0 8px;"><div style="font-size:20px;">📊</div><div style="font-size:11px;color:#8c5c38;margin:4px 0 2px;text-transform:uppercase;letter-spacing:.5px;">Difficulty</div><div style="font-size:14px;font-weight:600;color:#3d0e1e;">${recipe.difficulty || '—'}</div></div>
    </div>

    <h3 style="margin:0 0 14px;font-size:16px;color:#3d0e1e;padding-bottom:8px;border-bottom:2px solid #edd3aa;font-family:Georgia,serif;">🥗 Ingredients</h3>
    <p style="margin:0 0 6px;font-size:11px;font-weight:700;color:#5d1a2b;text-transform:uppercase;letter-spacing:.5px;">From your fridge</p>
    <ul style="margin:0 0 ${extraRows ? '0' : '20px'};padding:0;list-style:none;">${availRows}</ul>
    ${extraRows ? `<div style="margin:14px 0 20px;background:#f5e8cc;border-radius:8px;padding:12px 14px;"><p style="margin:0 0 6px;font-size:11px;font-weight:700;color:#7e5030;text-transform:uppercase;letter-spacing:.5px;">You'll need to buy</p><ul style="margin:0;padding:0;list-style:none;">${extraRows}</ul></div>` : `<p style="margin:0 0 20px;color:#5d1a2b;font-size:14px;font-style:italic;">✨ No extra ingredients needed!</p>`}

    <h3 style="margin:0 0 14px;font-size:16px;color:#3d0e1e;padding-bottom:8px;border-bottom:2px solid #edd3aa;font-family:Georgia,serif;">👨‍🍳 Instructions</h3>
    <ol style="margin:0;padding-left:22px;">${stepRows}</ol>
    ${recipe.tip ? `<div style="margin-top:24px;background:#f5e8cc;border-radius:8px;padding:14px 16px;border-left:3px solid #c49034;"><p style="margin:0;font-size:14px;color:#6b4018;line-height:1.6;"><strong>💡 Tip:</strong> ${recipe.tip}</p></div>` : ''}
  </div>

  <div style="background:#f5e8cc;padding:18px 24px;text-align:center;border-top:1px solid #edd3aa;">
    <p style="margin:0;color:#8c5c38;font-size:12px;">Recipe by <strong style="color:#a0304a;">FridgeChef</strong> — AI-powered kitchen companion</p>
  </div>
</div>
</body></html>`;

    await transporter.sendMail({
      from:    `"FridgeChef" <${process.env.SMTP_USER}>`,
      to:      email,
      subject: `🍳 FridgeChef Recipe: ${recipe.name}`,
      html
    });

    console.log(`✓ /api/email  sent "${recipe.name}" to ${email}`);
    res.json({ success: true, message: 'Recipe sent to your inbox!' });

  } catch (err) {
    console.error('✗ /api/email error:', err.message);
    res.status(500).json({ error: 'Failed to send email. Please check your address and try again.' });
  }
});

// ── Start server ──────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n🍳  FridgeChef is running at http://localhost:${PORT}\n`);
});
