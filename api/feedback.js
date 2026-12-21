// Vercel Serverless Function: Save & Fetch Lalli's Feedback (Admin Code: 1433)
const fs = require('node:fs');
const path = require('node:path');

const TMP_FILE = path.join('/tmp', 'lalli-feedback-store.json');

function readStore() {
  try {
    if (fs.existsSync(TMP_FILE)) {
      return JSON.parse(fs.readFileSync(TMP_FILE, 'utf8'));
    }
  } catch {}
  return [];
}

function writeStore(items) {
  try {
    fs.writeFileSync(TMP_FILE, JSON.stringify(items, null, 2), 'utf8');
  } catch {}
}

module.exports = async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method === 'GET') {
    const code = String((req.query && req.query.code) || '');
    if (code !== '1433') {
      return res.status(401).json({ error: 'Invalid admin code' });
    }
    return res.status(200).json({ items: readStore() });
  }

  if (req.method === 'POST') {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const stars = Number(body.stars || 0);
    const opinion = String(body.opinion || '').trim();
    if (!stars || stars < 1 || stars > 5) {
      return res.status(400).json({ error: 'Rating 1-5 required' });
    }

    const entry = {
      id: body.id || `fb_${Date.now()}`,
      stars,
      opinion,
      createdAt: body.createdAt || new Date().toISOString(),
    };

    const items = readStore();
    items.unshift(entry);
    writeStore(items.slice(0, 100));

    let emailed = false;
    if (process.env.RESEND_API_KEY) {
      try {
        const r = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: process.env.RESEND_FROM || 'Lalli World <onboarding@resend.dev>',
            to: ['klennyok@gmail.com'],
            subject: `Lalli rated your website ${stars}/5 Stars! ❤️`,
            text: `Rating: ${'★'.repeat(stars)}${'☆'.repeat(5 - stars)} (${stars}/5)\n\nLalli's Opinion:\n${opinion || '(No text note written)'}\n\nTime: ${entry.createdAt}`,
          }),
        });
        emailed = r.ok;
      } catch {}
    }

    return res.status(200).json({ ok: true, entry, emailed });
  }

  return res.status(405).json({ error: 'Method not allowed' });
};
