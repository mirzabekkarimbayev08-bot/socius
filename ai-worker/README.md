# Socius AI server (Cloudflare Worker)

Test mashqdagi "eslab qolish iboralari"ni Telegram/GitHub versiyasida ishlatish uchun kichik server.
API kaliti saytda ko'rinmaydi — u faqat Cloudflare'da maxfiy o'zgaruvchi sifatida saqlanadi.

1. https://aistudio.google.com/apikey — Gemini API kalitini oling.
2. https://dash.cloudflare.com — Workers & Pages → Create → Worker → Deploy → Edit code → `worker.js` mazmunini qo'ying → Deploy.
3. Worker → Settings → Variables and Secrets → Add → Type: Secret, Name: `GEMINI_API_KEY`, Value: kalit.
4. Worker manzilini (`https://....workers.dev`) `test.html` dagi `AI_URL` ga yozing.
