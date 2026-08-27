import express from 'express';
import path from 'path';
import fs from 'fs';
import https from 'https';
import axios from 'axios';
import { randomUUID } from 'crypto';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const DATA_DIR = path.join(process.cwd(), 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
const SETTINGS_FILE = path.join(DATA_DIR, 'settings.json');

function getSettings() {
  try {
    if (fs.existsSync(SETTINGS_FILE)) {
      return JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf-8'));
    }
  } catch (e) {}
  return { password: 'Facebook@2024' };
}

function saveSettings(settings: { password?: string }) {
  const current = getSettings();
  const updated = { ...current, ...settings };
  fs.writeFileSync(SETTINGS_FILE, JSON.stringify(updated, null, 2), 'utf-8');
  return updated;
}

const FIRST_NAMES = ["Jean", "Marie", "Pierre", "Sophie", "Lucas", "Emma", "Louis", "Chloe", "Hugo", "Ines", "Paul", "Alice", "Jules", "Louise", "Leon", "Jeanne"];
const LAST_NAMES = ["Dupont", "Martin", "Durand", "Lefevre", "Moreau", "Petit", "Roux", "Richard", "Simon", "Laurent", "Bernard", "Dubois", "Thomas", "Robert", "Garcia", "Martinez"];

function getRandomName() {
  const fname = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
  const lname = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
  return { fname, lname };
}

function getRandomBirth() {
  const day = Math.floor(Math.random() * 28) + 1;
  const month = Math.floor(Math.random() * 12) + 1;
  const year = Math.floor(Math.random() * (2005 - 1980 + 1)) + 1980;
  return { day, month, year };
}

async function executeFacebookAccountCreation(phoneRaw: string, customPassword?: string) {
  const phone = phoneRaw.replace(/[^0-9]/g, '');
  if (!phone || phone.length < 9) {
    return { success: false, error: 'ভুল ফোন নম্বর!' };
  }

  const { fname, lname } = getRandomName();
  const { day, month, year } = getRandomBirth();
  const settings = getSettings();
  const password = customPassword?.trim() || settings.password;

  const url = 'https://limited.facebook.com/reg/submit/?privacy_mutation_token=eyJ0eXBlIjowLCJjcmVhdGlvbl90aW1lIjoxNzgyMTQ5MzY4LCJjYWxsc2l0ZV9pZCI6OTA3OTI0NDAyOTQ4MDU4fQ%3D%3D&app_id=103&multi_step_form=1&skip_suma=0&shouldForceMTouch=1';

  const headers = {
    'User-Agent': 'Mozilla/5.0 (Linux; Android 12; itel S665L Build/SP1A.210812.016; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/150.0.7871.181 Mobile Safari/537.36',
    'Accept-Encoding': 'gzip, deflate, br, zstd',
    'Content-Type': 'application/x-www-form-urlencoded',
    'sec-ch-ua-platform': '"Android"',
    'sec-ch-ua': '"Not;A=Brand";v="8", "Chromium";v="150", "Android WebView";v="150"',
    'x-response-format': 'JSONStream',
    'sec-ch-ua-mobile': '?1',
    'x-asbd-id': '359341',
    'x-fb-lsd': 'AdSHqmTdiMjlFsWjdhD0eGXu-Bs',
    'x-requested-with': 'XMLHttpRequest',
    'origin': 'https://limited.facebook.com',
    'sec-fetch-site': 'same-origin',
    'sec-fetch-mode': 'cors',
    'sec-fetch-dest': 'empty',
    'referer': 'https://limited.facebook.com/reg/?is_two_steps_login=0&cid=103&refsrc=deprecated&soft=hjk',
    'accept-language': 'FR-fr,fr;q=0.9,fr-FR;q=0.8,fr;q=0.7',
    'priority': 'u=1, i'
  };

  const payloadData: Record<string, string> = {
    ccp: '2',
    reg_instance: 'XOmKakC2s5-3jfAGryw2rxU-',
    submission_request: 'true',
    helper: '',
    reg_impression_id: randomUUID(),
    ns: '1',
    zero_header_af_client: '',
    app_id: '103',
    logger_id: randomUUID(),
    'field_names[0]': 'firstname',
    firstname: fname,
    lastname: lname,
    'field_names[1]': 'birthday_wrapper',
    birthday_day: String(day),
    birthday_month: String(month),
    birthday_year: String(year),
    age_step_input: '',
    did_use_age: 'false',
    'field_names[2]': 'reg_email__',
    reg_email__: phone,
    'field_names[3]': 'sex',
    sex: '2',
    preferred_pronoun: '',
    custom_gender: '',
    reg_passwd__: password,
    was_shown_name_suggestions: 'false',
    did_use_suggested_name: 'false',
    use_custom_gender: 'false',
    guid: '',
    pre_form_step: '',
    fb_dtsg: 'NAfznW1h8-Km1epILxcsuVRbKMkxAHdtkx5dsRUVjhrCX5fGkQj12cg:0:0',
    jazoest: '25122',
    lsd: 'AdSHqmTdiMjlFsWjdhD0eGXu-Bs',
    __dyn: '1Z3pawlEnwm8_Bg9ppoW5UdE4a2i5U4e0C86u7E39x60zU3ex608ewk9E4W0pKq0FE6S0x81vohw73wGwcq1GwqU2YwbK0oi0zE1jU1soG0hi0Lo6-0Co1kU1UU3jwea',
    __csr: '',
    __hsdp: '',
    __hblp: '',
    __sjsp: '',
    __req: 'g',
    __fmt: '1',
    __a: 'AYwzBQAEosnN5QDO66HuDzW0eUYCMh925ZhvItPfhdAchqNzwmmohqUIQ8wDBG3kk4l54iabwHqWQdgDyUuFC1liO91o71nO8bU',
    __user: '0'
  };

  const params = new URLSearchParams();
  for (const key of Object.keys(payloadData)) {
    params.append(key, payloadData[key]);
  }

  const httpsAgent = new https.Agent({ rejectUnauthorized: false });

  try {
    const response = await axios.post(url, params.toString(), {
      headers,
      httpsAgent,
      timeout: 35000,
      validateStatus: () => true
    });

    const setCookieHeaders = response.headers['set-cookie'] || [];
    let uid: string | null = null;

    for (const cookie of setCookieHeaders) {
      const match = cookie.match(/c_user=([0-9]+)/i);
      if (match && match[1]) {
        uid = match[1];
        break;
      }
    }

    if (!uid && typeof response.data === 'string') {
      const matchUid = response.data.match(/"c_user":"?(\d+)"?/i) || response.data.match(/c_user=(\d+)/i) || response.data.match(/"userID":"?(\d+)"?/i);
      if (matchUid && matchUid[1]) {
        uid = matchUid[1];
      }
    }

    if (uid) {
      return { success: true, uid, phone, password };
    } else {
      return { success: false, error: 'No c_user in cookies', phone };
    }
  } catch (err: any) {
    return { success: false, error: err?.message || 'Connection Error' };
  }
}

app.get('/api/settings', (req, res) => res.json(getSettings()));
app.post('/api/settings', (req, res) => {
  const updated = saveSettings({ password: req.body.password });
  res.json({ success: true, settings: updated });
});

app.post('/api/create-account', async (req, res) => {
  const { phone, password } = req.body;
  const result = await executeFacebookAccountCreation(phone, password);
  res.json(result);
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
