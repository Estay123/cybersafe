import React, { useState } from 'react';
import axios from 'axios';

const USERS_API = 'http://127.0.0.1:8008/api/users';

/*
 * 登录 / 注册弹窗。
 * props: { lang, onClose, onAuth(user, token) }
 * 成功后把 token 存进 localStorage('cyber_token')，并回调 onAuth。
 */
export default function AuthPanel({ lang = 'ru', onClose, onAuth }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState({ username: '', email: '', password: '', password2: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const t = (ru, kk) => (lang === 'kk' ? kk : ru);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const parseError = (data) => {
    if (!data) return t('Ошибка соединения', 'Қосылу қатесі');
    if (typeof data === 'string') return data;
    // DRF 字段错误：取第一条
    const firstKey = Object.keys(data)[0];
    const val = data[firstKey];
    return Array.isArray(val) ? val[0] : String(val);
  };

  const submit = async () => {
    setError('');
    if (mode === 'register' && form.password !== form.password2) {
      setError(t('Пароли не совпадают', 'Құпия сөздер сәйкес келмейді'));
      return;
    }
    setBusy(true);
    try {
      if (mode === 'register') {
        // 先注册
        await axios.post(`${USERS_API}/register/`, {
          username: form.username, email: form.email,
          password: form.password, password2: form.password2,
        });
      }
      // 注册后或直接登录
      const res = await axios.post(`${USERS_API}/login/`, {
        username: form.username, password: form.password,
      });
      const { token, user } = res.data;
      localStorage.setItem('cyber_token', token);
      localStorage.setItem('cyber_user', JSON.stringify(user));
      onAuth && onAuth(user, token);
      onClose && onClose();
    } catch (err) {
      setError(parseError(err.response?.data));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-overlay" onClick={onClose}>
      <style>{AUTH_CSS}</style>
      <div className="auth-box" onClick={(e) => e.stopPropagation()}>
        <div className="auth-bar">
          <span>// SECURE_AUTH_GATE</span>
          <button className="auth-x" onClick={onClose}>✕</button>
        </div>

        <div className="auth-tabs">
          <button className={mode === 'login' ? 'auth-tab-on' : ''} onClick={() => { setMode('login'); setError(''); }}>
            {t('ВХОД', 'КІРУ')}
          </button>
          <button className={mode === 'register' ? 'auth-tab-on' : ''} onClick={() => { setMode('register'); setError(''); }}>
            {t('РЕГИСТРАЦИЯ', 'ТІРКЕЛУ')}
          </button>
        </div>

        <div className="auth-fields">
          <input className="auth-input" placeholder={t('Логин', 'Логин')} value={form.username} onChange={set('username')} />
          {mode === 'register' && (
            <input className="auth-input" placeholder="Email" type="email" value={form.email} onChange={set('email')} />
          )}
          <input className="auth-input" placeholder={t('Пароль', 'Құпия сөз')} type="password" value={form.password} onChange={set('password')} />
          {mode === 'register' && (
            <input className="auth-input" placeholder={t('Повторите пароль', 'Құпия сөзді қайталаңыз')} type="password" value={form.password2} onChange={set('password2')} />
          )}
        </div>

        {error && <p className="auth-error">⚠ {error}</p>}

        <button className="auth-submit" disabled={busy} onClick={submit}>
          {busy ? '...' : (mode === 'login' ? t('ВОЙТИ', 'КІРУ') : t('СОЗДАТЬ АККАУНТ', 'АККАУНТ ЖАСАУ'))}
        </button>
      </div>
    </div>
  );
}

const AUTH_CSS = `
.auth-overlay{position:fixed;inset:0;background:rgba(2,6,23,.8);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;z-index:1000;padding:20px;}
.auth-box{width:100%;max-width:380px;background:#070d1a;border:1px solid #1e293b;border-left:2px solid #22d3ee;border-radius:14px;padding:22px;box-shadow:0 20px 60px rgba(0,0,0,.6);font-family:ui-monospace,Menlo,Consolas,monospace;}
.auth-bar{display:flex;justify-content:space-between;align-items:center;font-size:9px;color:#22d3ee;letter-spacing:.18em;border-bottom:1px solid #0f172a;padding-bottom:10px;margin-bottom:16px;}
.auth-x{background:none;border:none;color:#64748b;cursor:pointer;font-size:14px;}
.auth-x:hover{color:#fff;}
.auth-tabs{display:flex;gap:6px;background:#0b1220;border:1px solid #1e293b;border-radius:8px;padding:3px;margin-bottom:18px;}
.auth-tabs button{flex:1;background:none;border:none;color:#64748b;font-weight:800;font-size:11px;letter-spacing:.06em;padding:8px;border-radius:6px;cursor:pointer;font-family:inherit;}
.auth-tab-on{background:#10b981!important;color:#020617!important;}
.auth-fields{display:flex;flex-direction:column;gap:10px;}
.auth-input{background:#000;border:1px solid #1e293b;border-radius:7px;padding:11px;color:#e2e8f0;font-size:13px;font-family:inherit;outline:none;}
.auth-input:focus{border-color:#22d3ee;}
.auth-error{color:#f87171;font-size:11px;margin:12px 0 0;font-weight:700;}
.auth-submit{width:100%;margin-top:18px;background:linear-gradient(to right,#10b981,#22d3ee);color:#020617;border:none;font-weight:900;font-size:12px;letter-spacing:.06em;padding:12px;border-radius:8px;cursor:pointer;font-family:inherit;}
.auth-submit:hover{opacity:.9;}
.auth-submit:disabled{opacity:.5;cursor:not-allowed;}
`;
