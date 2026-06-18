import React, { useState, useEffect } from 'react';
import axios from 'axios';

const USERS_API = 'http://127.0.0.1:8008/api/users';

/*
 * 排行榜页面。props: { lang, onBack }
 * 接口返回: [{rank, username, total_points, completed_courses}, ...]
 */
export default function Leaderboard({ lang = 'ru', onBack }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const t = (ru, kk) => (lang === 'kk' ? kk : ru);

  useEffect(() => {
    setLoading(true);
    axios.get(`${USERS_API}/leaderboard/`)
      .then((res) => {
        const data = Array.isArray(res.data) ? res.data : (res.data.results || []);
        setRows(data);
        setLoading(false);
      })
      .catch((err) => { console.error('❌ 排行榜接口失败:', err); setRows([]); setLoading(false); });
  }, []);

  const medal = (rank) => (rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `#${rank}`);

  return (
    <div className="lb-wrap">
      <style>{LB_CSS}</style>
      <div className="lb-header">
        <div>
          <h1 className="lb-title">{t('ТАБЛИЦА ЛИДЕРОВ', 'КӨШБАСШЫЛАР КЕСТЕСІ')}</h1>
          <p className="lb-sub">// TOP_AGENTS</p>
        </div>
        {onBack && <button className="lb-home" onClick={onBack}>{t('← На главную', '← Басты бетке')}</button>}
      </div>

      {loading ? (
        <div className="lb-loading">[ LOADING_RANKS... ]</div>
      ) : rows.length === 0 ? (
        <div className="lb-loading">[ NO_DATA ]</div>
      ) : (
        <div className="lb-list">
          <div className="lb-row lb-head">
            <span className="lb-rank">{t('Место', 'Орын')}</span>
            <span className="lb-name">{t('Агент', 'Агент')}</span>
            <span className="lb-courses">{t('Курсы', 'Курстар')}</span>
            <span className="lb-pts">XP</span>
          </div>
          {rows.map((r) => (
            <div key={r.rank} className={`lb-row ${r.rank <= 3 ? 'lb-top' : ''}`}>
              <span className="lb-rank">{medal(r.rank)}</span>
              <span className="lb-name">{r.username}</span>
              <span className="lb-courses">{r.completed_courses}</span>
              <span className="lb-pts">{r.total_points}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const LB_CSS = `
.lb-wrap{max-width:720px;margin:0 auto;font-family:ui-monospace,Menlo,Consolas,monospace;color:#f1f5f9;}
.lb-header{display:flex;justify-content:space-between;align-items:flex-end;border-left:2px solid #fbbf24;padding-left:16px;margin-bottom:28px;}
.lb-title{font-size:22px;font-weight:900;letter-spacing:.04em;margin:0 0 4px;}
.lb-sub{font-size:10px;color:#64748b;letter-spacing:.2em;margin:0;text-transform:uppercase;}
.lb-home{background:none;border:1px solid #1e293b;color:#64748b;font-size:11px;padding:5px 12px;border-radius:6px;cursor:pointer;font-family:inherit;}
.lb-home:hover{color:#fff;border-color:#334155;}
.lb-loading{text-align:center;padding:60px 0;color:#34d399;font-size:12px;letter-spacing:.1em;}
.lb-list{display:flex;flex-direction:column;gap:6px;}
.lb-row{display:grid;grid-template-columns:80px 1fr 90px 80px;align-items:center;background:rgba(15,23,42,.25);border:1px solid #1e293b;border-radius:9px;padding:13px 16px;}
.lb-head{background:none;border:none;padding:4px 16px;font-size:9px;color:#64748b;letter-spacing:.1em;text-transform:uppercase;}
.lb-top{border-color:rgba(251,191,36,.3);background:rgba(251,191,36,.04);}
.lb-rank{font-size:15px;font-weight:800;}
.lb-name{font-size:14px;color:#e2e8f0;font-weight:700;}
.lb-courses{font-size:13px;color:#22d3ee;text-align:center;}
.lb-pts{font-size:15px;color:#fbbf24;font-weight:900;text-align:right;}
@media (max-width:480px){.lb-row{grid-template-columns:50px 1fr 60px 60px;padding:11px;}}
`;
