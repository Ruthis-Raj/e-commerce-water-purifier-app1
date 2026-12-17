import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db, configured } from './lib/firebase';
import Dashboard from './pages/Dashboard.jsx';
import Products from './pages/Products.jsx';
import Users from './pages/Users.jsx';
import Orders from './pages/Orders.jsx';
import Services from './pages/Services.jsx';
import Sales from './pages/Sales.jsx';

const NAV = [
  ['dashboard', 'Dashboard', '📊', Dashboard],
  ['products', 'Products & Pricing', '💧', Products],
  ['customers', 'Customers', '👥', (p) => <Users {...p} kind="customer" />],
  ['dealers', 'Dealers & Approval', '🤝', (p) => <Users {...p} kind="dealer" />],
  ['orders', 'Customer Orders', '🛒', (p) => <Orders {...p} type="customer" />],
  ['dealerorders', 'Dealer Bulk Orders', '📦', (p) => <Orders {...p} type="dealer" />],
  ['services', 'Service Desk', '🛠️', Services],
  ['sales', 'Sales Statistics', '📈', Sales],
];

function Login({ error }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [err, setErr] = useState(error || '');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    setBusy(true);
    setErr('');
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      const snap = await getDoc(doc(db, 'users', cred.user.uid));
      if (!snap.exists() || snap.data().role !== 'admin') {
        await signOut(auth);
        setErr('Access denied: this account does not have admin privileges.');
      }
    } catch (x) {
      const msg = x?.message ? x.message.replace('Firebase: ', '') : 'Sign-in failed. Please try again.';
      setErr(msg);
    }
    setBusy(false);
  };

  return (
    <div className="min-h-screen bg-[#071630] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-4xl grid md:grid-cols-2 rounded-3xl overflow-hidden shadow-2xl bg-white border border-white/10">
        {/* Brand Panel */}
        <div className="relative hidden md:flex flex-col justify-between p-10 bg-gradient-to-br from-[#0A1F44] via-[#0E326E] to-[#0284C7] text-white">
          <div>
            <div className="inline-flex items-center gap-2.5 bg-white/10 backdrop-blur px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide uppercase">
              <span className="h-2 w-2 rounded-full bg-cyan-300" />
              Califnco Admin Portal
            </div>
            <h1 className="mt-6 text-3xl font-extrabold leading-tight">
              Pure Water.<br />Smarter Operations.
            </h1>
            <p className="mt-3 text-sm text-sky-100/90 leading-relaxed">
              Manage your water purifier catalog, pricing, customer &amp; dealer orders, dealer approvals, and service desk — synced live with Firebase.
            </p>
          </div>

          <div className="space-y-3 text-xs text-sky-100/90">
            <div className="flex items-center gap-3 bg-white/10 rounded-xl p-3">
              <span className="text-lg">🔄</span>
              <div>
                <p className="font-semibold text-white">Real-Time Firebase Sync</p>
                <p className="text-sky-200/80">Product prices &amp; stock update instantly.</p>
              </div>
            </div>
            <div className="flex items-center gap-3 bg-white/10 rounded-xl p-3">
              <span className="text-lg">🛡️</span>
              <div>
                <p className="font-semibold text-white">Role-Protected Access</p>
                <p className="text-sky-200/80">Restricted to verified admin accounts only.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Form Panel */}
        <div className="p-8 sm:p-10 flex flex-col justify-center">
          <div className="md:hidden inline-flex items-center gap-2 text-[#0A1F44] font-extrabold text-lg mb-4">
            <span>💧</span> Califnco Admin
          </div>
          <h2 className="text-2xl font-extrabold text-[#0A1F44]">Sign in</h2>
          <p className="text-slate-500 text-sm mt-1">
            Enter your admin credentials to access the dashboard.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Admin Email
              </label>
              <input
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-100 transition"
                placeholder="admin@califnco.com"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 pr-16 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-100 transition"
                  placeholder="Enter password"
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-blue-600 hover:text-blue-800 px-1.5 py-1"
                >
                  {showPw ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            {err && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700">
                {err}
              </div>
            )}

            <button
              disabled={busy}
              className="w-full bg-gradient-to-r from-[#0A1F44] to-blue-600 hover:from-[#0E2A5C] hover:to-blue-700 text-white rounded-xl py-2.5 text-sm font-semibold shadow-lg shadow-blue-600/20 transition disabled:opacity-60 cursor-pointer"
            >
              {busy ? 'Signing in…' : 'Sign in to Admin Portal'}
            </button>
          </form>

          <p className="mt-6 text-center text-[11px] text-slate-400">
            Califnco Water Purifier &bull; Admin Control Panel
          </p>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [state, setState] = useState({ loading: true, admin: null });
  const [page, setPage] = useState('dashboard');

  useEffect(() => {
    return onAuthStateChanged(auth, async (u) => {
      if (!u) return setState({ loading: false, admin: null });
      try {
        const s = await getDoc(doc(db, 'users', u.uid));
        setState({
          loading: false,
          admin: s.exists() && s.data().role === 'admin' ? { uid: u.uid, email: u.email } : null,
        });
      } catch {
        setState({ loading: false, admin: null });
      }
    });
  }, []);

  if (!configured) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
        <div className="max-w-md w-full bg-white rounded-2xl border border-red-200 p-6 shadow-sm text-center">
          <p className="text-2xl mb-2">⚠️</p>
          <h1 className="text-lg font-bold text-slate-900">Firebase is not configured</h1>
          <p className="text-sm text-slate-600 mt-2">
            Copy <code className="bg-slate-100 px-1.5 py-0.5 rounded">admin/.env.example</code> to{' '}
            <code className="bg-slate-100 px-1.5 py-0.5 rounded">admin/.env</code> and fill the{' '}
            <code className="bg-slate-100 px-1.5 py-0.5 rounded">VITE_FIREBASE_*</code> values (or set them in Vercel).
          </p>
        </div>
      </div>
    );
  }

  if (state.loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#071630] text-white">
        <div className="text-center space-y-2">
          <div className="text-3xl animate-pulse">💧</div>
          <p className="text-sm text-sky-200">Loading Califnco Admin…</p>
        </div>
      </div>
    );
  }

  if (!state.admin) return <Login />;

  const Page = NAV.find((n) => n[0] === page)[3];

  return (
    <div className="min-h-screen md:flex bg-[#f4f7fc]">
      <aside className="bg-[#0A1F44] text-white md:w-64 md:min-h-screen p-4 flex md:flex-col gap-1.5 overflow-x-auto shadow-lg">
        <div className="hidden md:flex items-center gap-2.5 px-2 pb-4 mb-2 border-b border-white/10">
          <span className="text-2xl">💧</span>
          <div>
            <h1 className="text-lg font-extrabold leading-tight">Califnco Admin</h1>
            <p className="text-[11px] text-sky-200/80 truncate max-w-[160px]">{state.admin.email}</p>
          </div>
        </div>

        {NAV.map(([k, label, icon]) => (
          <button
            key={k}
            onClick={() => setPage(k)}
            className={`flex items-center gap-2.5 text-left whitespace-nowrap px-3.5 py-2.5 rounded-xl text-sm transition cursor-pointer ${
              page === k
                ? 'bg-blue-600 text-white font-semibold shadow-sm'
                : 'text-slate-200 hover:bg-white/10'
            }`}
          >
            <span>{icon}</span>
            <span>{label}</span>
          </button>
        ))}

        <button
          onClick={() => signOut(auth)}
          className="md:mt-auto flex items-center gap-2.5 text-left whitespace-nowrap px-3.5 py-2.5 rounded-xl text-sm text-red-300 hover:bg-red-500/15 transition cursor-pointer"
        >
          <span>🚪</span>
          <span>Logout</span>
        </button>
      </aside>

      <main className="flex-1 p-4 md:p-8 overflow-x-auto">
        <Page go={setPage} />
      </main>
    </div>
  );
}
