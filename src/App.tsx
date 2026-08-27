import { useState, useEffect, type FormEvent } from 'react';
import { Copy, Check } from 'lucide-react';

export default function App() {
  const [password, setPassword] = useState('Facebook@2024');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [uid, setUid] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch('/api/settings')
      .then((res) => res.json())
      .then((data) => {
        if (data.password) setPassword(data.password);
      })
      .catch(() => {});
  }, []);

  const handlePasswordChange = async (newPass: string) => {
    setPassword(newPass);
    try {
      await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: newPass }),
      });
    } catch {}
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    const cleanNum = phone.replace(/[^0-9]/g, '');
    if (!cleanNum) return;

    setLoading(true);
    setUid(null);

    try {
      const res = await fetch('/api/create-account', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: cleanNum, password }),
      });
      const data = await res.json();
      if (data.uid) {
        setUid(data.uid);
      } else {
        setUid('অ্যাকাউন্ট তৈরি হয়নি বা UID পাওয়া যায়নি');
      }
    } catch {
      setUid('সার্ভার এরর');
    } finally {
      setLoading(false);
    }
  };

  const copyUid = () => {
    if (!uid) return;
    navigator.clipboard.writeText(uid);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="min-h-screen bg-white text-black p-4 flex flex-col items-center justify-center font-sans">
      <div className="w-full max-w-sm border border-gray-400 p-4 rounded bg-white">
        <h1 className="text-lg font-bold text-center border-b border-gray-300 pb-2 mb-4">
          Facebook Account Creator
        </h1>

        <form onSubmit={handleCreate} className="space-y-3">
          <div>
            <label className="block text-xs font-bold mb-1">পাসওয়ার্ড সেট করুন</label>
            <input
              type="text"
              value={password}
              onChange={(e) => handlePasswordChange(e.target.value)}
              className="w-full p-2 border border-gray-400 rounded text-sm font-mono outline-none"
              placeholder="পাসওয়ার্ড"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">ফোন নম্বর বসান</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full p-2 border border-gray-400 rounded text-sm font-mono outline-none"
              placeholder="017xxxxxxxx"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading || !phone}
            className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white font-bold text-sm rounded cursor-pointer transition-colors"
          >
            {loading ? 'তৈরি হচ্ছে...' : 'ক্রিয়েট অ্যাকাউন্ট'}
          </button>
        </form>

        {uid && (
          <div className="mt-4 p-3 border border-gray-300 rounded bg-gray-50 text-center">
            <div className="text-xs text-gray-600 mb-1">Facebook UID:</div>
            <div className="font-mono text-base font-bold text-blue-700 select-all break-all">
              {uid}
            </div>

            {/^\d+$/.test(uid) && (
              <button
                type="button"
                onClick={copyUid}
                className="mt-2 inline-flex items-center gap-1 px-3 py-1 bg-black text-white text-xs rounded cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'কপি হয়েছে' : 'UID কপি করুন'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
