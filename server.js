import express from 'express';
import crypto from 'crypto';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;
const BOT_TOKEN = process.env.BOT_TOKEN;

app.use(express.json());

function checkTelegramAuth(initData) {
  const params = new URLSearchParams(initData);
  const hash = params.get('hash');
  params.delete('hash');

  const dataCheckString = Array.from(params.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([key, value]) => `${key}=${value}`)
    .join('\n');

  const secretKey = crypto.createHmac('sha256', 'WebAppData').update(BOT_TOKEN);
  const calculatedHash = crypto.createHash('sha256')
    .update(secretKey.digest())
    .update(dataCheckString)
    .digest('hex');

  return calculatedHash === hash;
}

app.get('/api/user', (req, res) => {
  const initData = req.query.initData;

  if (!initData) {
    return res.status(401).json({ error: 'No init data provided' });
  }

  if (!checkTelegramAuth(initData)) {
    return res.status(403).json({ error: 'Invalid Telegram auth' });
  }

  const params = new URLSearchParams(initData);
  const userParam = params.get('user');

  if (!userParam) {
    return res.status(400).json({ error: 'No user data' });
  }

  try {
    const user = JSON.parse(userParam);
    res.json({ id: user.id, first_name: user.first_name });
  } catch (e) {
    res.status(400).json({ error: 'Invalid user data format' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
