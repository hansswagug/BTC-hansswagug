export default async function handler(req, res) {
  const { model } = req.query;
  const allowed = ['gemini-3.5-flash-lite', 'gemini-flash-latest'];
  if (req.method !== 'POST' || !allowed.includes(model)) {
    return res.status(400).json({ error: 'Bad request' });
  }
  const r = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': process.env.GEMINI_API_KEY,
      },
      body: JSON.stringify(req.body),
    }
  );
  res.status(r.status).json(await r.json());
}