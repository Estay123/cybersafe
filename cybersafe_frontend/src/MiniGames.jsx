import React, { useState } from 'react';

/*
 * MiniGames.jsx — 三个新课程的互动游戏（隐私 / 病毒 / 社交）
 * 直接 import 到 App.jsx 使用。每个游戏：
 *   props: { lang: 'ru'|'kk', onWin: () => void }
 *   通关时调用 onWin()，你在 App 里据此解锁 quiz。
 * 渲染的是"游戏内容"本身，不带外层面板，正好嵌进你 sandbox 盒子里。
 */

const T = {
  privacy: {
    desc: { ru: 'Реши для каждой карточки: показать всем или держать в секрете.',
      kk: 'Әр карта үшін шеш: бәріне көрсету керек пе, әлде құпия сақтау керек пе.' },
    pub: { ru: 'ПУБЛИЧНО', kk: 'ЖАРИЯЛЫ' }, priv: { ru: 'СЕКРЕТ', kk: 'ҚҰПИЯ' },
    check: { ru: 'ПРОВЕРИТЬ', kk: 'ТЕКСЕРУ' },
    lesson: { ru: 'Адрес, телефон, школа, пароль и кличка питомца — личные данные. Их используют мошенники, держи их в секрете.',
      kk: 'Мекенжай, телефон, мектеп, құпия сөз бен үй жануарының аты — жеке деректер. Оларды құпия сақта.' },
    items: [
      { id: 1, safe: true, ru: 'Никнейм в игре', kk: 'Ойындағы лақап ат' },
      { id: 2, safe: false, ru: 'Домашний адрес', kk: 'Үй мекенжайы' },
      { id: 3, safe: true, ru: 'Любимый цвет', kk: 'Сүйікті түс' },
      { id: 4, safe: false, ru: 'Номер телефона', kk: 'Телефон нөмірі' },
      { id: 5, safe: false, ru: 'Кличка питомца', kk: 'Үй жануарының аты' },
      { id: 6, safe: true, ru: 'Любимая игра', kk: 'Сүйікті ойын' },
      { id: 7, safe: false, ru: 'Название школы', kk: 'Мектеп атауы' },
      { id: 8, safe: false, ru: 'Пароль от почты', kk: 'Поштаның құпия сөзі' },
    ],
  },
  malware: {
    desc: { ru: 'Помести опасные файлы в карантин. Безопасные — пропусти.',
      kk: 'Қауіпті файлдарды карантинге жібер. Қауіпсіздерін өткіз.' },
    scan: { ru: 'ПРОВЕРИТЬ', kk: 'ТЕКСЕРУ' }, quar: { ru: 'В карантине', kk: 'Карантинде' },
    lesson: { ru: 'Файлы .exe от незнакомцев, двойные расширения (.jpg.exe), «бесплатные» бонусы и фейковые антивирусы — это вирусы.',
      kk: 'Бейтаныстардан келген .exe, қос кеңейтім (.jpg.exe), «тегін» бонустар мен жалған антивирустар — бұл вирустар.' },
    files: [
      { id: 1, danger: false, name: 'отпуск_2026.jpg' },
      { id: 2, danger: true, name: 'free_robux.exe' },
      { id: 3, danger: false, name: 'домашка.docx' },
      { id: 4, danger: true, name: 'minecraft_взлом.exe' },
      { id: 5, danger: true, name: 'котик.jpg.exe' },
      { id: 6, danger: false, name: 'песня.mp3' },
      { id: 7, danger: true, name: 'antivirus_FREE.exe' },
      { id: 8, danger: false, name: 'проект.pdf' },
    ],
  },
  social: {
    desc: { ru: 'Профиль открыт всем. Выключи 4 опасные настройки.',
      kk: 'Профиль бәріне ашық. 4 қауіпті баптауды өшір.' },
    fix: { ru: 'ВКЛ — опасно', kk: 'ҚОСУЛЫ — қауіпті' }, safeTxt: { ru: 'ВЫКЛ — безопасно', kk: 'ӨШІРУЛІ — қауіпсіз' },
    lesson: { ru: 'Закрытый профиль, выключенная геолокация, скрытая школа и сообщения только от друзей защищают тебя.',
      kk: 'Жабық профиль, өшірілген геолокация, жасырын мектеп және тек достардан хабарлама сені қорғайды.' },
    settings: [
      { id: 1, ru: 'Профиль виден всем', kk: 'Профильді бәрі көреді' },
      { id: 2, ru: 'Показывать геолокацию', kk: 'Геолокацияны көрсету' },
      { id: 3, ru: 'Школа видна в профиле', kk: 'Мектеп профильде көрінеді' },
      { id: 4, ru: 'Сообщения от незнакомцев', kk: 'Бейтаныстардан хабарлама' },
    ],
  },
  won: { ru: 'СЕКТОР ЗАЩИЩЁН', kk: 'СЕКТОР ҚОРҒАЛДЫ' },
  retry: { ru: 'Есть ошибки — попробуй снова', kk: 'Қателер бар — қайта байқа' },
  again: { ru: 'ЗАНОВО', kk: 'ҚАЙТА' },
};

function Win({ lang, lesson, xp }) {
  return (
    <div className="cg-win">
      <div className="cg-win-badge">✓ {T.won[lang]} · +{xp} XP</div>
      <p className="cg-win-lesson">💡 {lesson[lang]}</p>
    </div>
  );
}

export function PrivacyGame({ lang, onWin }) {
  const d = T.privacy;
  const [choices, setChoices] = useState({});
  const [checked, setChecked] = useState(false);
  const allAnswered = d.items.every((it) => it.id in choices);
  const allCorrect = d.items.every((it) => choices[it.id] === it.safe);
  const choose = (id, asPublic) => { if (!checked) setChoices((c) => ({ ...c, [id]: asPublic })); };
  const verify = () => { setChecked(true); if (allCorrect) onWin(); };
  const reset = () => { setChoices({}); setChecked(false); };
  return (
    <div className="cg-stack"><style>{CSS}</style>
      <p className="cg-desc">{d.desc[lang]}</p>
      <div className="cg-grid2">
        {d.items.map((it) => {
          const v = choices[it.id];
          const wrong = checked && v !== undefined && v !== it.safe;
          const right = checked && v === it.safe;
          return (
            <div key={it.id} className={`cg-card ${wrong ? 'cg-bad' : ''} ${right ? 'cg-good' : ''}`}>
              <span className="cg-card-label">{lang === 'kk' ? it.kk : it.ru}</span>
              <div className="cg-card-btns">
                <button className={`cg-pill ${v === true ? 'cg-pill-on-cyan' : ''}`} onClick={() => choose(it.id, true)}>{d.pub[lang]}</button>
                <button className={`cg-pill ${v === false ? 'cg-pill-on-red' : ''}`} onClick={() => choose(it.id, false)}>{d.priv[lang]}</button>
              </div>
            </div>
          );
        })}
      </div>
      {checked && allCorrect && <Win lang={lang} lesson={d.lesson} xp={40} />}
      {checked && !allCorrect && <p className="cg-retry">✗ {T.retry[lang]}</p>}
      <div className="cg-actions">
        {!checked && <button className="cg-cta" disabled={!allAnswered} onClick={verify}>[ {d.check[lang]} ]</button>}
        {checked && !allCorrect && <button className="cg-cta cg-cta-ghost" onClick={reset}>↺ {T.again[lang]}</button>}
      </div>
    </div>
  );
}

export function MalwareGame({ lang, onWin }) {
  const d = T.malware;
  const [quar, setQuar] = useState({});
  const [checked, setChecked] = useState(false);
  const correct = d.files.every((f) => !!quar[f.id] === f.danger);
  const toggle = (id) => { if (!checked) setQuar((q) => ({ ...q, [id]: !q[id] })); };
  const verify = () => { setChecked(true); if (correct) onWin(); };
  const reset = () => { setQuar({}); setChecked(false); };
  return (
    <div className="cg-stack"><style>{CSS}</style>
      <p className="cg-desc">{d.desc[lang]}</p>
      <div className="cg-files">
        {d.files.map((f) => {
          const q = !!quar[f.id];
          const wrong = checked && q !== f.danger;
          return (
            <button key={f.id} onClick={() => toggle(f.id)} className={`cg-file ${q ? 'cg-file-q' : ''} ${wrong ? 'cg-bad' : ''} ${checked && !wrong ? 'cg-good' : ''}`}>
              <span className="cg-file-ic">{q ? '🔒' : '📄'}</span>
              <span className="cg-file-name">{f.name}</span>
              {q && <span className="cg-file-tag">{d.quar[lang]}</span>}
              {checked && f.danger && <span className="cg-file-x">🦠</span>}
            </button>
          );
        })}
      </div>
      {checked && correct && <Win lang={lang} lesson={d.lesson} xp={50} />}
      {checked && !correct && <p className="cg-retry">✗ {T.retry[lang]}</p>}
      <div className="cg-actions">
        {!checked && <button className="cg-cta" onClick={verify}>[ {d.scan[lang]} ]</button>}
        {checked && !correct && <button className="cg-cta cg-cta-ghost" onClick={reset}>↺ {T.again[lang]}</button>}
      </div>
    </div>
  );
}

export function SocialGame({ lang, onWin }) {
  const d = T.social;
  const [on, setOn] = useState({ 1: true, 2: true, 3: true, 4: true });
  const allSafe = d.settings.every((s) => on[s.id] === false);
  const flip = (id) => setOn((o) => {
    const next = { ...o, [id]: !o[id] };
    if (d.settings.every((s) => next[s.id] === false)) onWin();
    return next;
  });
  return (
    <div className="cg-stack"><style>{CSS}</style>
      <p className="cg-desc">{d.desc[lang]}</p>
      <div className="cg-stack-sm">
        {d.settings.map((s) => {
          const danger = on[s.id];
          return (
            <div key={s.id} className={`cg-setting ${danger ? 'cg-setting-bad' : 'cg-setting-ok'}`}>
              <div className="cg-setting-text">
                <span className="cg-setting-label">{lang === 'kk' ? s.kk : s.ru}</span>
                <span className={`cg-setting-state ${danger ? 'cg-state-bad' : 'cg-state-ok'}`}>{danger ? `⚠ ${d.fix[lang]}` : `✓ ${d.safeTxt[lang]}`}</span>
              </div>
              <button role="switch" aria-checked={!danger} className={`cg-switch ${danger ? 'cg-switch-on' : 'cg-switch-off'}`} onClick={() => flip(s.id)}>
                <span className="cg-knob" />
              </button>
            </div>
          );
        })}
      </div>
      {allSafe && <Win lang={lang} lesson={d.lesson} xp={40} />}
    </div>
  );
}

const CSS = `
.cg-stack{display:flex;flex-direction:column;gap:14px;font-family:ui-monospace,Menlo,Consolas,monospace;}
.cg-stack-sm{display:flex;flex-direction:column;gap:10px;}
.cg-desc{font-size:13px;color:#94a3b8;margin:0 0 4px;font-family:system-ui,sans-serif;line-height:1.5;}
.cg-grid2{display:grid;grid-template-columns:1fr 1fr;gap:10px;}
.cg-card{background:rgba(0,0,0,.3);border:1px solid #1e293b;border-radius:9px;padding:11px 12px;display:flex;flex-direction:column;gap:9px;transition:all .18s;}
.cg-card-label{font-size:13px;color:#e2e8f0;font-family:system-ui,sans-serif;}
.cg-card-btns{display:flex;gap:6px;}
.cg-pill{flex:1;background:#0b1220;border:1px solid #1e293b;color:#64748b;font-size:10px;font-weight:800;letter-spacing:.06em;padding:6px 4px;border-radius:6px;cursor:pointer;font-family:inherit;transition:all .15s;}
.cg-pill:hover{border-color:#334155;}
.cg-pill-on-cyan{background:rgba(34,211,238,.12);border-color:#22d3ee;color:#22d3ee;}
.cg-pill-on-red{background:rgba(239,68,68,.12);border-color:#ef4444;color:#f87171;}
.cg-good{border-color:rgba(52,211,153,.6)!important;}
.cg-bad{border-color:rgba(239,68,68,.6)!important;background:rgba(239,68,68,.06)!important;}
.cg-files{display:grid;grid-template-columns:1fr 1fr;gap:8px;}
.cg-file{display:flex;align-items:center;gap:8px;background:#0b1220;border:1px solid #1e293b;border-radius:8px;padding:10px 11px;cursor:pointer;font-family:inherit;text-align:left;color:#cbd5e1;font-size:12px;transition:all .15s;}
.cg-file:hover{border-color:#334155;}
.cg-file-q{background:rgba(239,68,68,.07);border-color:rgba(239,68,68,.4);}
.cg-file-ic{font-size:15px;}
.cg-file-name{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.cg-file-tag{font-size:8px;color:#f87171;letter-spacing:.05em;font-weight:700;}
.cg-file-x{font-size:13px;}
.cg-setting{display:flex;align-items:center;justify-content:space-between;gap:12px;background:rgba(0,0,0,.3);border:1px solid #1e293b;border-radius:9px;padding:12px 14px;transition:all .2s;}
.cg-setting-bad{border-color:rgba(239,68,68,.35);}
.cg-setting-ok{border-color:rgba(52,211,153,.4);}
.cg-setting-text{display:flex;flex-direction:column;gap:3px;}
.cg-setting-label{font-size:13px;color:#e2e8f0;font-family:system-ui,sans-serif;}
.cg-setting-state{font-size:10px;font-weight:700;letter-spacing:.04em;}
.cg-state-bad{color:#f87171;}.cg-state-ok{color:#34d399;}
.cg-switch{width:46px;height:26px;border-radius:13px;border:none;cursor:pointer;position:relative;transition:background .2s;flex-shrink:0;padding:0;}
.cg-switch-on{background:#7f1d1d;}.cg-switch-off{background:#065f46;}
.cg-knob{position:absolute;top:3px;width:20px;height:20px;border-radius:50%;background:#f8fafc;transition:left .2s;}
.cg-switch-on .cg-knob{left:3px;}.cg-switch-off .cg-knob{left:23px;}
.cg-win{background:linear-gradient(135deg,rgba(16,185,129,.1),rgba(34,211,238,.06));border:1px solid rgba(52,211,153,.4);border-radius:10px;padding:14px 16px;}
.cg-win-badge{font-size:11px;font-weight:900;letter-spacing:.1em;color:#34d399;margin-bottom:7px;}
.cg-win-lesson{font-size:12.5px;color:#cbd5e1;margin:0;line-height:1.55;font-family:system-ui,sans-serif;}
.cg-retry{font-size:12px;color:#f87171;margin:0;font-weight:700;}
.cg-actions{display:flex;justify-content:flex-end;gap:8px;}
.cg-cta{background:linear-gradient(to right,#10b981,#22d3ee);color:#020617;border:none;font-weight:900;font-size:11px;letter-spacing:.06em;padding:9px 18px;border-radius:7px;cursor:pointer;font-family:inherit;transition:opacity .15s;}
.cg-cta:hover{opacity:.9;}
.cg-cta:disabled{background:#1e293b;color:#475569;cursor:not-allowed;}
.cg-cta-ghost{background:none;border:1px solid #334155;color:#94a3b8;}
.cg-pill:focus-visible,.cg-file:focus-visible,.cg-switch:focus-visible,.cg-cta:focus-visible{outline:2px solid #22d3ee;outline-offset:2px;}
@media (max-width:560px){.cg-grid2,.cg-files{grid-template-columns:1fr;}}
@media (prefers-reduced-motion:reduce){*{transition:none!important;}}
`;

// ============ 游戏 4：密码强度（从原 App 内联逻辑抽出为独立组件） ============
export function PasswordGame({ lang, onWin, config = {} }) {
  const [pw, setPw] = useState('');
  const [won, setWon] = useState(false);
  const score = (() => {
    if (!pw) return 0;
    let s = 0;
    if (pw.length >= (config.min_len || 8)) s += 25; else return Math.min(s, 25);
    if (/[A-Z]/.test(pw)) s += 25; else return Math.min(s, 50);
    if (/[0-9]/.test(pw)) s += 25; else return Math.min(s, 75);
    if (/[^A-Za-z0-9]/.test(pw)) s += 25; else return 75;
    return 100;
  })();
  if (score >= 100 && !won) { setWon(true); onWin && onWin(); }
  const lesson = {
    ru: 'Сильный пароль — от 8 символов, с заглавными буквами, цифрами и спецсимволами. Не используй имя или дату рождения.',
    kk: 'Күшті құпия сөз — 8 таңбадан, бас әріптермен, сандармен және арнайы белгілермен. Атыңды немесе туған күніңді қолданба.',
  };
  return (
    <div className="cg-stack"><style>{CSS}</style>
      <div className="cg-pw-bar">
        <span className="cg-pw-attack">BOTNET ATTACK</span>
        <span className="cg-pw-vs">VS</span>
        <span className="cg-pw-shield">SHIELD: {score}%</span>
      </div>
      <div className="cg-pw-track"><div className="cg-pw-fill" style={{ width: score + '%' }} /></div>
      <input
        className="cg-pw-input" type="text" value={pw} onChange={(e) => setPw(e.target.value)}
        placeholder={lang === 'ru' ? 'Введи надёжный пароль...' : 'Сенімді құпия сөз енгіз...'}
      />
      {won && <Win lang={lang} lesson={lesson} xp={50} />}
    </div>
  );
}

// ============ 游戏 5：钓鱼甄别（从原 App 内联逻辑抽出为独立组件） ============
export function PhishingGame({ lang, onWin, config = {} }) {
  const [found, setFound] = useState([]);
  const [won, setWon] = useState(false);
  const hit = (n) => { if (!found.includes(n)) setFound([...found, n]); };
  if (found.length === 3 && !won) { setWon(true); onWin && onWin(); }
  const lesson = {
    ru: 'Признаки фишинга: странный адрес отправителя, обещание подарка и ссылка на чужой сайт. Не нажимай — проверь адрес.',
    kk: 'Фишинг белгілері: оғаш жіберуші мекенжайы, сыйлық уәдесі және бөтен сайтқа сілтеме. Баспа — мекенжайды тексер.',
  };
  return (
    <div className="cg-stack"><style>{CSS}</style>
      <div className="cg-mail">
        <div className="cg-mail-head">
          <span><b>From:</b>{' '}
            <span className={`cg-leak ${found.includes(1) ? 'cg-leak-on' : ''}`} onClick={() => hit(1)}>
              {config.from || 'support@steann-community.net'}
            </span>
          </span>
          <span className="cg-leak-count">LEAKS: {found.length}/3</span>
        </div>
        <p className="cg-mail-body">{lang === 'ru' ? 'Вы выиграли скин! Подтвердите профиль:' : 'Сен скин ұтып алдың! Профильді раста:'}</p>
        <div className="cg-mail-cta">
          <button className={`cg-leak-btn ${found.includes(2) ? 'cg-leak-on' : ''}`} onClick={() => hit(2)}>
            {lang === 'ru' ? 'АКТИВИРОВАТЬ' : 'БЕЛСЕНДІРУ'}
          </button>
        </div>
        <p className="cg-mail-url">REDIRECT:{' '}
          <span className={`cg-leak ${found.includes(3) ? 'cg-leak-on' : ''}`} onClick={() => hit(3)}>
            {config.fake_url || 'http://192.168.99.1/login.php'}
          </span>
        </p>
      </div>
      {won && <Win lang={lang} lesson={lesson} xp={50} />}
    </div>
  );
}

// 密码 / 钓鱼游戏的补充样式
const CSS_EXTRA = `
.cg-pw-bar{display:flex;justify-content:space-between;align-items:center;background:rgba(0,0,0,.3);border:1px solid #1e293b;border-radius:8px;padding:8px 12px;font-size:10px;font-weight:800;}
.cg-pw-attack{color:#ef4444;}.cg-pw-vs{color:#475569;}.cg-pw-shield{color:#34d399;}
.cg-pw-track{height:8px;background:#0b1220;border-radius:4px;overflow:hidden;border:1px solid #1e293b;}
.cg-pw-fill{height:100%;background:linear-gradient(to right,#10b981,#22d3ee);transition:width .25s;}
.cg-pw-input{width:100%;box-sizing:border-box;background:#000;border:1px solid #1e293b;border-radius:7px;padding:11px;color:#34d399;font-family:ui-monospace,monospace;letter-spacing:.1em;outline:none;font-size:13px;}
.cg-pw-input:focus{border-color:#22d3ee;}
.cg-mail{background:rgba(15,23,42,.4);border:1px solid #1e293b;border-radius:8px;padding:14px;font-family:system-ui,sans-serif;font-size:12px;display:flex;flex-direction:column;gap:10px;}
.cg-mail-head{display:flex;justify-content:space-between;border-bottom:1px solid #1e293b;padding-bottom:8px;font-family:ui-monospace,monospace;font-size:11px;color:#94a3b8;}
.cg-leak-count{color:#22d3ee;font-weight:900;}
.cg-mail-body{color:#cbd5e1;margin:0;}
.cg-mail-cta{text-align:center;}
.cg-leak-btn{background:#f59e0b;color:#000;border:none;padding:6px 16px;border-radius:6px;font-weight:800;cursor:pointer;font-size:12px;}
.cg-mail-url{font-family:ui-monospace,monospace;font-size:10px;color:#64748b;text-align:center;border-top:1px solid #1e293b;padding-top:8px;margin:0;}
.cg-leak{cursor:pointer;padding:1px 4px;border-radius:4px;text-decoration:underline;}
.cg-leak:hover{background:#1e293b;}
.cg-leak-on{background:rgba(239,68,68,.2)!important;color:#f87171!important;font-weight:700;text-decoration:none;border:1px solid rgba(239,68,68,.3);}
.cg-leak-btn.cg-leak-on{background:rgba(239,68,68,.2);color:#f87171;border:1px solid rgba(239,68,68,.3);}
`;
// 把补充样式也注入
if (typeof document !== 'undefined' && !document.getElementById('cg-extra')) {
  const s = document.createElement('style'); s.id = 'cg-extra'; s.textContent = CSS_EXTRA; document.head.appendChild(s);
}
