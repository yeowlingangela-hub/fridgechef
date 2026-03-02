require('dotenv').config();
const express = require('express');
const multer = require('multer');
const Anthropic = require('@anthropic-ai/sdk');
const nodemailer = require('nodemailer');
const path = require('path');

const app = express();

// Configure multer — memory storage, 20 MB limit, images only
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
    if (allowed.includes(file.mimetype.toLowerCase())) {
      cb(null, true);
    } else {
      cb(new Error('Only JPEG, PNG, WebP, or GIF images are supported.'));
    }
  }
});

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// ─── Utility: robustly extract JSON from Claude's response ───────────────────
function extractJSON(text) {
  text = text.trim();
  try { return JSON.parse(text); } catch {}

  // Strip markdown code fences
  const fence = text.match(/```(?:json)?\s*\n?([\s\S]*?)\n?```/);
  if (fence) {
    try { return JSON.parse(fence[1].trim()); } catch {}
  }

  // Find the outermost JSON array
  const arrStart = text.indexOf('[');
  const arrEnd   = text.lastIndexOf(']');
  if (arrStart !== -1 && arrEnd > arrStart) {
    try { return JSON.parse(text.slice(arrStart, arrEnd + 1)); } catch {}
  }

  throw new Error('Could not extract JSON from model response.');
}

// ─── POST /api/identify — Identify food ingredients in an image ──────────────
app.post('/api/identify', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No image provided.' });

    const base64    = req.file.buffer.toString('base64');
    const mediaType = req.file.mimetype;

    const response = await anthropic.messages.create({
      model: 'claude-opus-4-6',
      max_tokens: 1024,
      messages: [{
        role: 'user',
        content: [
          {
            type: 'image',
            source: { type: 'base64', media_type: mediaType, data: base64 }
          },
          {
            type: 'text',
            text: `Examine this image and identify every visible food ingredient, produce item, or food product.

Return a JSON array of objects. Each object must have:
- "name": string — the ingredient name, lowercase (e.g. "cherry tomatoes")
- "quantity": string — estimated amount, or "some" if unclear (e.g. "3", "1 cup", "some")
- "category": string — exactly one of: vegetable, fruit, dairy, meat, seafood, grain, condiment, spice, beverage, other

Example:
[
  {"name": "eggs", "quantity": "6", "category": "dairy"},
  {"name": "cherry tomatoes", "quantity": "1 cup", "category": "vegetable"},
  {"name": "olive oil", "quantity": "some", "category": "condiment"}
]

If no food items are visible, return: []
Return ONLY the JSON array — no explanation, no markdown.`
          }
        ]
      }]
    });

    const ingredients = extractJSON(response.content[0].text);
    if (!Array.isArray(ingredients)) {
      return res.status(500).json({ error: 'Unexpected response format. Please try again.' });
    }
    res.json({ ingredients, count: ingredients.length });

  } catch (err) {
    console.error('Identify error:', err.message);
    const msg = (err.status === 400 || err.message.includes('image'))
      ? 'Image could not be processed. Please try a different photo.'
      : 'Failed to analyse image. Please try again.';
    res.status(500).json({ error: msg });
  }
});

// ─── POST /api/recipes — Generate recipes from a list of ingredients ─────────
app.post('/api/recipes', async (req, res) => {
  try {
    const { ingredients } = req.body;
    if (!ingredients?.length) {
      return res.status(400).json({ error: 'At least one ingredient is required.' });
    }

    const list = ingredients.map(i => (typeof i === 'string' ? i : i.name)).join(', ');

    const response = await anthropic.messages.create({
      model: 'claude-opus-4-6',
      max_tokens: 4096,
      messages: [{
        role: 'user',
        content: `I have these ingredients: ${list}

Suggest 5 diverse, delicious, and achievable recipes. Include:
- 2–3 recipes using ONLY (or predominantly) the ingredients I already have
- 2–3 recipes that need just 1–4 extra common grocery items

Return a JSON array of exactly 5 recipe objects. Each object must follow this schema precisely:
{
  "id": "recipe-1",
  "name": "Recipe Name",
  "emoji": "🍝",
  "description": "An appetising 1–2 sentence description of the dish.",
  "cuisine": "Italian",
  "difficulty": "Easy",
  "cookTime": "30 minutes",
  "prepTime": "10 minutes",
  "servings": 4,
  "availableIngredients": ["ingredient from my list", "another ingredient from my list"],
  "extraIngredients": ["extra item 1", "extra item 2"],
  "instructions": [
    "Step 1: Clear, specific instruction.",
    "Step 2: Next instruction.",
    "Step 3: Continue.",
    "Step 4: Final step."
  ],
  "tip": "An optional helpful cooking tip."
}

Rules:
- "difficulty" must be exactly "Easy", "Medium", or "Hard"
- "extraIngredients" must be [] if the recipe uses only available ingredients
- "availableIngredients" lists only the ingredients from my list that this recipe uses
- "instructions" must have 4–8 steps
- Use id values "recipe-1" through "recipe-5"

Return ONLY the JSON array — no markdown, no explanation.`
      }]
    });

    let recipes = extractJSON(response.content[0].text);
    if (!Array.isArray(recipes)) {
      return res.status(500).json({ error: 'Unexpected response format. Please try again.' });
    }

    // Guarantee IDs are set
    recipes = recipes.map((r, i) => ({ ...r, id: r.id || `recipe-${i + 1}` }));
    res.json({ recipes });

  } catch (err) {
    console.error('Recipes error:', err.message);
    res.status(500).json({ error: 'Failed to generate recipes. Please try again.' });
  }
});

// ─── POST /api/email — Email a recipe ────────────────────────────────────────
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
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
    });

    const availRows = (recipe.availableIngredients || [])
      .map(i => `<li style="padding:3px 0;color:#166534;">✓ ${i}</li>`).join('');
    const extraRows = (recipe.extraIngredients || []).length
      ? (recipe.extraIngredients || []).map(i => `<li style="padding:3px 0;color:#9a3412;">+ ${i}</li>`).join('')
      : '';
    const stepRows = (recipe.instructions || [])
      .map(s => `<li style="padding:7px 0;line-height:1.6;color:#374151;">${s}</li>`).join('');

    const html = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${recipe.name} — FridgeChef</title></head>
<body style="margin:0;padding:20px;background:#f0fdf4;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;">
<div style="max-width:600px;margin:0 auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,.1);">

  <div style="background:linear-gradient(135deg,#16a34a,#15803d);padding:32px 24px;text-align:center;">
    <div style="font-size:40px;margin-bottom:8px;">🍳</div>
    <h1 style="margin:0;color:#fff;font-size:26px;font-weight:700;letter-spacing:-.5px;">FridgeChef</h1>
    <p style="margin:6px 0 0;color:rgba(255,255,255,.8);font-size:13px;">Your AI kitchen companion</p>
  </div>

  <div style="padding:32px 24px;">
    <div style="text-align:center;margin-bottom:24px;">
      <div style="font-size:56px;margin-bottom:12px;">${recipe.emoji || '🍽️'}</div>
      <h2 style="margin:0 0 10px;font-size:26px;font-weight:700;color:#111827;">${recipe.name}</h2>
      <p style="margin:0;color:#6b7280;font-size:15px;line-height:1.6;">${recipe.description || ''}</p>
    </div>

    <div style="display:flex;background:#f9fafb;border-radius:12px;padding:16px;margin-bottom:28px;text-align:center;">
      <div style="flex:1;padding:0 8px;">
        <div style="font-size:20px;">⏱️</div>
        <div style="font-size:11px;color:#9ca3af;margin:4px 0 2px;text-transform:uppercase;letter-spacing:.5px;">Cook Time</div>
        <div style="font-size:14px;font-weight:600;color:#111827;">${recipe.cookTime || '—'}</div>
      </div>
      <div style="flex:1;padding:0 8px;border-left:1px solid #e5e7eb;border-right:1px solid #e5e7eb;">
        <div style="font-size:20px;">👥</div>
        <div style="font-size:11px;color:#9ca3af;margin:4px 0 2px;text-transform:uppercase;letter-spacing:.5px;">Servings</div>
        <div style="font-size:14px;font-weight:600;color:#111827;">${recipe.servings || '—'}</div>
      </div>
      <div style="flex:1;padding:0 8px;">
        <div style="font-size:20px;">📊</div>
        <div style="font-size:11px;color:#9ca3af;margin:4px 0 2px;text-transform:uppercase;letter-spacing:.5px;">Difficulty</div>
        <div style="font-size:14px;font-weight:600;color:#111827;">${recipe.difficulty || '—'}</div>
      </div>
    </div>

    <h3 style="margin:0 0 14px;font-size:17px;color:#111827;padding-bottom:8px;border-bottom:2px solid #dcfce7;">🥗 Ingredients</h3>
    <p style="margin:0 0 6px;font-size:11px;font-weight:600;color:#15803d;text-transform:uppercase;letter-spacing:.5px;">From your fridge</p>
    <ul style="margin:0 0 ${extraRows ? '0' : '20px'};padding:0;list-style:none;">${availRows}</ul>

    ${extraRows ? `
    <div style="margin:16px 0 20px;background:#fff7ed;border-radius:8px;padding:12px 14px;">
      <p style="margin:0 0 6px;font-size:11px;font-weight:600;color:#9a3412;text-transform:uppercase;letter-spacing:.5px;">You'll need to buy</p>
      <ul style="margin:0;padding:0;list-style:none;">${extraRows}</ul>
    </div>` : `<p style="margin:0 0 20px;color:#15803d;font-size:14px;font-style:italic;">✨ No extra ingredients needed!</p>`}

    <h3 style="margin:0 0 14px;font-size:17px;color:#111827;padding-bottom:8px;border-bottom:2px solid #dcfce7;">👨‍🍳 Instructions</h3>
    <ol style="margin:0;padding-left:22px;">${stepRows}</ol>

    ${recipe.tip ? `<div style="margin-top:24px;background:#fef9c3;border-radius:8px;padding:14px 16px;border-left:3px solid #ca8a04;">
      <p style="margin:0;font-size:14px;color:#78350f;line-height:1.6;"><strong>💡 Tip:</strong> ${recipe.tip}</p>
    </div>` : ''}
  </div>

  <div style="background:#f9fafb;padding:18px 24px;text-align:center;border-top:1px solid #e5e7eb;">
    <p style="margin:0;color:#9ca3af;font-size:12px;">Recipe by <strong style="color:#16a34a;">FridgeChef</strong> — AI-powered kitchen companion</p>
  </div>
</div>
</body></html>`;

    await transporter.sendMail({
      from:    `"FridgeChef" <${process.env.SMTP_USER}>`,
      to:      email,
      subject: `🍳 FridgeChef Recipe: ${recipe.name}`,
      html
    });

    res.json({ success: true, message: 'Recipe sent to your inbox!' });

  } catch (err) {
    console.error('Email error:', err.message);
    res.status(500).json({ error: 'Failed to send email. Please check your address and try again.' });
  }
});

// ─── Start server ─────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n🍳  FridgeChef is running!`);
  console.log(`    Open http://localhost:${PORT} in your browser\n`);
});
