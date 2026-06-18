import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { PrivacyGame, MalwareGame, SocialGame, PasswordGame, PhishingGame } from './MiniGames';

const GAMES_API = 'http://127.0.0.1:8008/api/games';

// game_type -> 对应的游戏组件
const GAME_COMPONENTS = {
  passwords: PasswordGame,
  phishing: PhishingGame,
  privacy: PrivacyGame,
  malware: MalwareGame,
  social: SocialGame,
};

/*
 * 独立游戏中心（方案 A）。
 * props: { lang, onBack, onEarnXp }
 * 自己从 /api/games/ 拉游戏列表；点一个游戏 -> 全屏玩；通关 -> 加 XP。
 */
export default function GameCenter({ lang = 'ru', onBack, onEarnXp }) {
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState(null); // 当前正在玩的游戏对象

  useEffect(() => {
    setLoading(true);
    axios.get(`${GAMES_API}/`)
      .then((res) => {
        const data = Array.isArray(res.data) ? res.data : (res.data.results || []);
        setGames(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('❌ 游戏接口连接失败:', err);
        setGames([]);
        setLoading(false);
      });
  }, []);

  const t = (ru, kk) => (lang === 'kk' ? kk : ru);

  // ===== 正在玩某个游戏 =====
  if (active) {
    const Comp = GAME_COMPONENTS[active.game_type];
    const title = lang === 'kk' && active.title_kz ? active.title_kz : active.title;
    return (
      <div className="gc-wrap">
        <style>{GC_CSS}</style>
        <button className="gc-back" onClick={() => setActive(null)}>
          ← {t('К списку игр', 'Ойындар тізіміне')}
        </button>
        <div className="gc-arena">
          <div className="gc-arena-bar">
            <span>// INTERACTIVE_LIVE_SANDBOX</span>
            <span className="gc-arena-model">GAME: {active.game_type}</span>
          </div>
          <h2 className="gc-arena-title">{active.icon_emoji} {title}</h2>
          {Comp ? (
            <Comp
              lang={lang}
              config={active.config_data || {}}
              onWin={() => onEarnXp && onEarnXp(active.points_reward || 0)}
            />
          ) : (
            <p className="gc-missing">⚠ Нет компонента для типа «{active.game_type}»</p>
          )}
        </div>
      </div>
    );
  }

  // ===== 游戏列表 =====
  return (
    <div className="gc-wrap">
      <style>{GC_CSS}</style>
      <div className="gc-header">
        <div>
          <h1 className="gc-title">{t('ИГРОВОЙ ЦЕНТР', 'ОЙЫН ОРТАЛЫҒЫ')}</h1>
          <p className="gc-sub">// SELECT_SIMULATOR</p>
        </div>
        {onBack && (
          <button className="gc-home" onClick={onBack}>
            {t('← На главную', '← Басты бетке')}
          </button>
        )}
      </div>

      {loading ? (
        <div className="gc-loading">[ SCANNING_GAMES... ]</div>
      ) : games.length === 0 ? (
        <div className="gc-loading">[ NO_GAMES_FOUND — проверь /api/games/ ]</div>
      ) : (
        <div className="gc-grid">
          {games.map((g) => {
            const title = lang === 'kk' && g.title_kz ? g.title_kz : g.title;
            const desc = lang === 'kk' && g.description_kz ? g.description_kz : g.description;
            const playable = !!GAME_COMPONENTS[g.game_type];
            return (
              <div
                key={g.id}
                className={`gc-card ${playable ? '' : 'gc-card-off'}`}
                onClick={() => playable && setActive(g)}
              >
                <div className="gc-card-top">
                  <span className="gc-card-diff">{g.difficulty}</span>
                  <span className="gc-card-emoji">{g.icon_emoji}</span>
                </div>
                <h3 className="gc-card-title">{title}</h3>
                <p className="gc-card-desc">{desc}</p>
                <div className="gc-card-foot">
                  <span className="gc-card-xp">+{g.points_reward} XP</span>
                  <span className="gc-card-play">{playable ? t('ИГРАТЬ →', 'ОЙНАУ →') : 'SOON'}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

const GC_CSS = `
.gc-wrap{max-width:880px;margin:0 auto;font-family:ui-monospace,Menlo,Consolas,monospace;color:#f1f5f9;}
.gc-header{display:flex;justify-content:space-between;align-items:flex-end;border-left:2px solid #10b981;padding-left:16px;margin-bottom:28px;}
.gc-title{font-size:22px;font-weight:900;letter-spacing:.04em;margin:0 0 4px;}
.gc-sub{font-size:10px;color:#64748b;letter-spacing:.2em;margin:0;text-transform:uppercase;}
.gc-home{background:none;border:1px solid #1e293b;color:#64748b;font-size:11px;padding:5px 12px;border-radius:6px;cursor:pointer;font-family:inherit;}
.gc-home:hover{color:#fff;border-color:#334155;}
.gc-loading{text-align:center;padding:60px 0;color:#34d399;font-size:12px;letter-spacing:.1em;animation:gcpulse 1.4s infinite;}
@keyframes gcpulse{50%{opacity:.4;}}
.gc-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:18px;}
.gc-card{background:rgba(15,23,42,.25);border:1px solid #1e293b;border-radius:12px;padding:20px;cursor:pointer;display:flex;flex-direction:column;gap:8px;transition:all .18s;}
.gc-card:hover{border-color:rgba(52,211,153,.4);transform:translateY(-2px);}
.gc-card-off{opacity:.4;cursor:not-allowed;}
.gc-card-off:hover{transform:none;border-color:#1e293b;}
.gc-card-top{display:flex;justify-content:space-between;align-items:center;}
.gc-card-diff{font-size:9px;background:#0b1220;color:#22d3ee;border:1px solid rgba(34,211,238,.15);padding:2px 7px;border-radius:5px;font-weight:700;text-transform:uppercase;letter-spacing:.05em;}
.gc-card-emoji{font-size:26px;}
.gc-card-title{font-size:15px;font-weight:800;margin:4px 0 0;}
.gc-card-desc{font-size:12px;color:#94a3b8;font-family:system-ui,sans-serif;line-height:1.5;margin:0;flex-grow:1;}
.gc-card-foot{display:flex;justify-content:space-between;align-items:center;border-top:1px solid #1e293b;padding-top:10px;margin-top:6px;}
.gc-card-xp{font-size:12px;color:#fbbf24;font-weight:800;}
.gc-card-play{font-size:11px;color:#34d399;font-weight:800;letter-spacing:.05em;}
.gc-back{background:#0f172a;border:1px solid #1e293b;color:#94a3b8;font-size:11px;font-weight:700;padding:7px 14px;border-radius:6px;cursor:pointer;margin-bottom:18px;font-family:inherit;}
.gc-back:hover{color:#fff;}
.gc-arena{background:#070d1a;border:1px solid #1e293b;border-left:2px solid #22d3ee;border-radius:14px;padding:20px;box-shadow:0 18px 50px rgba(0,0,0,.5);}
.gc-arena-bar{display:flex;justify-content:space-between;font-size:9px;color:#22d3ee;letter-spacing:.18em;text-transform:uppercase;border-bottom:1px solid #0f172a;padding-bottom:10px;margin-bottom:14px;}
.gc-arena-model{color:#64748b;font-weight:700;}
.gc-arena-title{font-size:18px;font-weight:800;margin:0 0 16px;}
.gc-missing{color:#f87171;font-size:12px;}
@media (max-width:560px){.gc-grid{grid-template-columns:1fr;}}
`;
