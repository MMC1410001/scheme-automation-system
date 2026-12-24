import { useState } from 'react';
import { AlertCircle, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const { error: err } = await login(email.trim().toLowerCase(), password);
    if (err) {
      setError('Invalid email or password. Please try again.');
    }
    setLoading(false);
  };

  const quickFill = (name: string) => {
    setEmail(`${name.toLowerCase()}@acmepaints.com`);
    setPassword('1234');
    setError('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f8f8f6] via-white to-[#f0f4f0] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-3xl shadow-2xl shadow-black/8 border border-brand-gray-2 overflow-hidden">
          <div className="bg-brand-black px-8 pt-10 pb-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-white rounded-lg px-3 py-1.5">
                <img src="/logo.png" alt="Acme Paints" className="h-7 object-contain" />
              </div>
            </div>
            <h1 className="text-2xl font-bold text-white leading-tight">Scheme Gen</h1>
            <p className="text-sm text-white/50 mt-1">Regional Scheme Management Platform</p>
          </div>

          <div className="px-8 py-8">
            <p className="text-xs font-semibold text-brand-gray-4 uppercase tracking-wider mb-6">Sign in to continue</p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-brand-black mb-1.5">Email Address</label>
                <div className="relative">
                  <Mail size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-gray-4" />
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="user@example.com"
                    required
                    className="w-full pl-10 pr-4 py-3 text-sm bg-brand-gray border border-brand-gray-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-green/30 focus:border-brand-green transition-all placeholder:text-brand-gray-4"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-black mb-1.5">Password</label>
                <div className="relative">
                  <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-gray-4" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="w-full pl-10 pr-10 py-3 text-sm bg-brand-gray border border-brand-gray-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-green/30 focus:border-brand-green transition-all placeholder:text-brand-gray-4"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(p => !p)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-brand-gray-4 hover:text-brand-black transition-colors"
                  >
                    {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-3.5 py-3">
                  <AlertCircle size={13} className="text-red-500 flex-shrink-0" />
                  <p className="text-xs text-red-600">{error}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-brand-black text-white text-sm font-semibold py-3.5 rounded-xl hover:bg-brand-black/85 transition-all active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed mt-2"
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            <div className="mt-6 pt-6 border-t border-brand-gray-2">
              <p className="text-[11px] text-brand-gray-4 mb-3 font-medium">Quick access (demo)</p>
              <div className="grid grid-cols-2 gap-2">
                {['Abhinav', 'Kamlesh', 'Darpan', 'Himanshu'].map(name => (
                  <button
                    key={name}
                    onClick={() => quickFill(name)}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg border border-brand-gray-2 hover:border-brand-gray-3 hover:bg-brand-gray text-left transition-all group"
                  >
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-bold text-white flex-shrink-0
                      ${name === 'Himanshu' ? 'bg-brand-orange' : 'bg-brand-black'}`}>
                      {name.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold text-brand-black leading-none">{name}</p>
                      <p className="text-[9px] text-brand-gray-4 mt-0.5">{name === 'Himanshu' ? 'Approver' : 'Maker'}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <p className="text-center text-[11px] text-brand-gray-4 mt-5">
          Acme Paints · FY 2025–26 · Scheme Management
        </p>
      </div>
    </div>
  );
}
