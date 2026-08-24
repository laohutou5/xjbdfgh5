import { kv } from '@vercel/kv';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(404).end();

  const body = req.body;
  if (!body || !body.no) return res.status(400).json({ ok: false });

  let list = await kv.get('records').catch(() => null) || [];
  if (!Array.isArray(list)) list = [];
  const idx = list.findIndex(r => r.no === body.no);
  if (idx >= 0) {
    if (body.status) list[idx].status = body.status;
    if (body.payStatus) list[idx].payStatus = body.payStatus;
    await kv.set('records', list);
  }
  return res.json({ ok: true });
}
