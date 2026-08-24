import { kv } from '@vercel/kv';

const FORM_ID = '20260820174855750861035';

async function pushToKdocs(rec, token) {
  if (!token) return;
  const answer = {
    token: '1',
    answer_json: {
      ext: { preset_key_id: '', preset_key_value: '', is_verified: false },
      answers: {
        pLZlUo: { type: 'input', value: rec.name || '' },
        wFLq9q: { type: 'telphone', value: rec.phone || '' },
        z18r5J: { type: 'idcard', value: rec.idCard || '' },
        nJzZPx: { type: 'select', selectValue: [{ itemId: 'cGcE3P', value: '选项1' }] },
        tYlhuk: { type: 'select', selectValue: [{ itemId: 'UpQk4t', value: '选项1' }] },
        JkjeGX: { type: 'input', value: '20元(到院交费)' },
        tMrNA5: { type: 'date', value: rec.date || '' },
        CvyOI0: { type: 'select', selectValue: [{ itemId: 'zlie51', value: '选项1' }] },
        AiXWrD: { type: 'input', value: `医生:${rec.doctor || ''} ${rec.rank || ''} | 诊室:${rec.room || ''} | 时段:${rec.slot || ''} | 单号:${rec.no || ''} | 到院交费` }
      }
    }
  };
  try {
    await fetch(`https://developer.kdocs.cn/api/v1/openapi/personal/forms/${FORM_ID}/answers?access_token=${token}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(answer)
    });
  } catch (e) { console.warn('kdocs push failed', e); }
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(404).end();

  const rec = req.body;
  if (!rec || !rec.no) return res.status(400).json({ ok: false });

  let list = await kv.get('records').catch(() => null) || [];
  if (!Array.isArray(list)) list = [];
  rec.serverTime = new Date().toISOString();
  list.unshift(rec);
  await kv.set('records', list);

  pushToKdocs(rec, process.env.KDOCS_TOKEN);

  return res.json({ ok: true });
}
