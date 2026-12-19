import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

// Login email shaklida bo‘lishi kerak (backend bilan bir xil qoida)
const LOGIN_RE = /^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/;

// Kirish va ro‘yxatdan o‘tish — bitta chek ko‘rinishidagi oyna, ikki varaq
export default function Login() {
  const { user, ready, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  // Kirgandan keyin foydalanuvchi avval ochmoqchi bo‘lgan sahifaga qaytariladi
  const from = location.state?.from || '/';

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState({ username: '', password: '', repeat: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Allaqachon kirgan bo‘lsa — login sahifasini ko‘rsatmaymiz
  if (ready && user) return <Navigate to={from} replace />;

  const isRegister = mode === 'register';
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const switchMode = (next) => {
    setMode(next);
    setError('');
  };

  // Serverdagi qoidalar bilan bir xil: xatoni so‘rov yuborishdan oldin ko‘rsatamiz
  const validate = () => {
    const username = form.username.trim().toLowerCase();
    if (!username) return 'Loginni kiriting';
    if (isRegister && (username.length > 60 || !LOGIN_RE.test(username))) {
      return 'Login email shaklida bo‘lishi kerak, masalan: akbarali@gmail.com';
    }
    if (!form.password) return 'Parolni kiriting';
    if (isRegister && form.password.length < 8) return 'Parol kamida 8 belgidan iborat bo‘lishi kerak';
    if (isRegister && new TextEncoder().encode(form.password).length > 72) return 'Parol juda uzun (ko‘pi bilan 72 belgi)';
    if (isRegister && form.password !== form.repeat) return 'Ikkala parol bir xil emas';
    return '';
  };

  // «Kirish» / «Ro‘yxatdan o‘tish» bosilganda: avval tekshiramiz, keyin serverga yuboramiz
  const submit = async (e) => {
    e.preventDefault();
    const problem = validate();
    if (problem) return setError(problem);

    setBusy(true);
    setError('');
    try {
      await (isRegister ? register : login)(form.username, form.password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="receipt-shadow auth-shadow">
        <section className="receipt auth-card" aria-label={isRegister ? 'Ro‘yxatdan o‘tish' : 'Kirish'}>
          <header className="receipt-head">
            <strong>Mini-do‘kon</strong>
            <span>{isRegister ? 'Yangi hisob ochish' : 'Kassaga kirish'}</span>
          </header>

          <hr className="receipt-rule" />

          <div className="auth-body">
            <div className="auth-tabs" role="tablist" aria-label="Kirish yoki ro‘yxatdan o‘tish">
              <button type="button" role="tab" aria-selected={!isRegister} className={!isRegister ? 'is-on' : ''} onClick={() => switchMode('login')}>
                Kirish
              </button>
              <button type="button" role="tab" aria-selected={isRegister} className={isRegister ? 'is-on' : ''} onClick={() => switchMode('register')}>
                Ro‘yxatdan o‘tish
              </button>
            </div>

            <form className="form" onSubmit={submit} noValidate>
              <label className="field">
                <span>Login</span>
                <input
                  value={form.username}
                  onChange={set('username')}
                  autoComplete="username"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  autoFocus
                  inputMode="email"
                  placeholder="akbarali@gmail.com"
                />
              </label>

              <label className="field">
                <span>Parol</span>
                <span className="password-wrap">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={form.password}
                    onChange={set('password')}
                    autoComplete={isRegister ? 'new-password' : 'current-password'}
                    placeholder={isRegister ? 'kamida 8 belgi' : ''}
                  />
                  <button type="button" className="password-toggle" onClick={() => setShowPassword((v) => !v)} aria-pressed={showPassword}>
                    {showPassword ? 'Yashirish' : 'Ko‘rsatish'}
                  </button>
                </span>
              </label>

              {isRegister && (
                <label className="field">
                  <span>Parolni takrorlang</span>
                  <input type={showPassword ? 'text' : 'password'} value={form.repeat} onChange={set('repeat')} autoComplete="new-password" />
                </label>
              )}

              {error && (
                <div className="alert" role="alert">
                  {error}
                </div>
              )}

              <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
                {busy ? 'Kutilmoqda…' : isRegister ? 'Hisob ochish' : 'Kirish'}
              </button>
            </form>

            {!isRegister && (
              <p className="auth-hint">
                Sinab ko‘rish uchun: login <b>demo</b>, parol <b>demo12345</b>
              </p>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
