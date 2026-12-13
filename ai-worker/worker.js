// Socius Studentium — eslab qolish iboralari uchun kichik server (Cloudflare Worker).
// API kaliti shu yerda emas: Cloudflare'da "GEMINI_API_KEY" nomli maxfiy o'zgaruvchi (Secret) sifatida saqlanadi.
const ALLOWED = ['https://mirzabekkarimbayev08-bot.github.io'];

const json = (obj, status, cors) =>
  new Response(JSON.stringify(obj), { status, headers: { ...cors, 'Content-Type': 'application/json; charset=utf-8' } });

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const cors = {
      'Access-Control-Allow-Origin': ALLOWED.includes(origin) ? origin : ALLOWED[0],
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Vary': 'Origin',
    };
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (req.method !== 'POST') return new Response('Socius AI ishlayapti ✓', { headers: cors });
    if (!ALLOWED.includes(origin)) return json({ error: 'origin' }, 403, cors);
    if (!env.GEMINI_API_KEY) return json({ error: 'no_key' }, 500, cors);

    let body;
    try { body = await req.json(); } catch { return json({ error: 'bad_request' }, 400, cors); }
    const q = String(body.q || '').slice(0, 1500).trim();
    const a = String(body.a || '').slice(0, 800).trim();
    if (!q || !a) return json({ error: 'bad_request' }, 400, cors);

    const prompt = `Sen o'quvchilarga test javoblarini yodlashda yordam beradigan quvnoq o'qituvchisan. Quyidagi savol va uning to'g'ri javob(lar)ini oson eslab qolish uchun bitta qisqa, kulgili va esda qolarli "kalit ibora" (mnemonika) o'ylab top. Ibora to'g'ri javob so'zining tovushlari yoki bo'g'inlariga o'xshash so'zlardan tuzilsin va savoldagi asosiy so'z bilan bog'lansin. Agar to'g'ri javob bir nechta bo'lsa, hammasini bitta iboraga jamla.
Misol: Savol: "Moychechak qaysi turkumga kiradi?" To'g'ri javob: "Sutchikandoshlar". Kalit ibora: "Mushuk sut ichdi" — moychechak ↔ mushuk, sut ichdi ↔ sutchikan.
${body.again ? "Oldingisidan butunlay boshqacha, yangi ibora o'ylab top.\n" : ''}
Javobni o'zbek tilida, savol qaysi yozuvda (lotin yoki kirill) bo'lsa o'sha yozuvda, markdown va qo'shtirnoqsiz, aynan ikki qatorda yoz:
1-qator: faqat kalit iboraning o'zi (ko'pi bilan 8 so'z).
2-qator: ibora javob bilan qanday bog'langanini bitta qisqa gapda tushuntir.

Savol: ${q}
To'g'ri javob: ${a}`;

    const model = env.MODEL || 'gemini-flash-latest';
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { temperature: body.again ? 1.2 : 0.9, maxOutputTokens: 2048 },
      }),
    });
    if (r.status === 429) return json({ error: 'rate_limited' }, 429, cors);
    if (!r.ok) return json({ error: 'ai', status: r.status, detail: (await r.text()).slice(0, 300) }, 502, cors);
    const d = await r.json();
    const text = ((d.candidates && d.candidates[0] && d.candidates[0].content && d.candidates[0].content.parts) || [])
      .map(p => (p.thought ? '' : p.text || '')).join('').trim();
    if (!text) return json({ error: 'empty' }, 502, cors);
    return json({ text }, 200, cors);
  },
};
