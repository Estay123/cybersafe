import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield, Award, Clock, BookOpen, ArrowLeft, Terminal, CheckCircle, Cpu, Radio, ChevronRight, Gamepad2, ArrowRight, Trophy, LogIn, LogOut, User
} from 'lucide-react';
import GameCenter from './GameCenter';
import AuthPanel from './AuthPanel';
import Leaderboard from './Leaderboard';

const API_BASE = 'http://127.0.0.1:8008/api/courses';

function App() {
  const [viewMode, setViewMode] = useState('home'); // 'home' | 'games' | 'dashboard' | 'leaderboard'

  const [courses, setCourses] = useState([]);
  const [currentCourse, setCurrentCourse] = useState(null);
  const [currentLesson, setCurrentLesson] = useState(null);
  const [lessonLoading, setLessonLoading] = useState(false);
  const [lang, setLang] = useState('ru');
  const [loading, setLoading] = useState(true);
  const [userPoints, setUserPoints] = useState(() => parseInt(localStorage.getItem('cyber_xp') || '0', 10));

  // ✅ 登录用户状态（从 localStorage 恢复）
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('cyber_user') || 'null'); } catch { return null; }
  });
  const [showAuth, setShowAuth] = useState(false);

  const [activeTab, setActiveTab] = useState('theory');
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizPassed, setQuizPassed] = useState(false);
  const [displayedText, setDisplayedText] = useState('');

  useEffect(() => {
    const fullText = lang === 'ru' ? 'Стань щитом в цифровом мире' : 'Цифрлық әлемнің қалқанына айнал';
    setDisplayedText('');
    let i = 0;
    const timer = setInterval(() => {
      if (i <= fullText.length) { setDisplayedText(fullText.slice(0, i)); i++; }
      else clearInterval(timer);
    }, 45);
    return () => clearInterval(timer);
  }, [lang]);

  useEffect(() => { localStorage.setItem('cyber_xp', userPoints); }, [userPoints]);

  useEffect(() => {
    if (viewMode === 'dashboard' && !currentCourse) {
      setLoading(true);
      axios.get(`${API_BASE}/`)
        .then(res => {
          if (Array.isArray(res.data)) setCourses(res.data);
          else if (res.data && Array.isArray(res.data.results)) setCourses(res.data.results);
          else if (res.data && Array.isArray(res.data.data)) setCourses(res.data.data);
          else setCourses([]);
          setLoading(false);
        })
        .catch(err => { console.error('❌ Django 接口连接失败:', err); setLoading(false); setCourses([]); });
    }
  }, [viewMode, currentCourse]);

  const handleLogout = () => {
    localStorage.removeItem('cyber_token');
    localStorage.removeItem('cyber_user');
    setUser(null);
  };

  const handleSelectCourse = (slug) => {
    setLoading(true);
    axios.get(`${API_BASE}/${slug}/`)
      .then(res => {
        setCurrentCourse(res.data);
        setLoading(false);
        if (res.data.lessons && res.data.lessons.length > 0) handleSelectLesson(slug, res.data.lessons[0].slug);
      })
      .catch(() => setLoading(false));
  };

  const handleSelectLesson = (courseSlug, lessonSlug) => {
    setLessonLoading(true);
    setActiveTab('theory');
    setSelectedAnswers({});
    setQuizSubmitted(false);
    setQuizPassed(false);
    axios.get(`${API_BASE}/${courseSlug}/lessons/${lessonSlug}/`)
      .then(res => { setCurrentLesson(res.data); setLessonLoading(false); })
      .catch(() => setLessonLoading(false));
  };

  const handleSelectOption = (questionId, answerId) => {
    if (quizSubmitted) return;
    setSelectedAnswers(prev => ({ ...prev, [questionId]: answerId }));
  };

  const checkQuizResults = async () => {
  if (!currentLesson.quiz || !currentLesson.quiz.questions) return;
 
  const token = localStorage.getItem('cyber_token');
 
  // 未登录：提示先登录（因为后端 submit 接口需要登录才能加分）
  if (!token) {
    alert(lang === 'ru'
      ? 'Войдите в аккаунт, чтобы результат засчитался в рейтинг.'
      : 'Нәтиже рейтингке енуі үшін аккаунтқа кіріңіз.');
    setShowAuth(true);
    return;
  }
 
  // 组装后端要的格式：answers = [{question_id, answer_ids:[...]}]
  const answers = currentLesson.quiz.questions.map(q => ({
    question_id: q.id,
    answer_ids: selectedAnswers[q.id] ? [selectedAnswers[q.id]] : [],
  }));
 
  try {
    const res = await axios.post(
      `http://127.0.0.1:8008/api/quizzes/${currentLesson.quiz.id}/submit/`,
      { answers },
      { headers: { Authorization: `Token ${token}` } }
    );
 
    setQuizSubmitted(true);
    if (res.data.passed) {
      setQuizPassed(true);
      // 后端已经给用户加分了；这里同步前端显示的 XP
      const earned = res.data.attempt?.score || currentLesson.points_reward || 0;
      setUserPoints(prev => prev + earned);
    } else {
      setQuizPassed(false);
      alert(lang === 'ru' ? '❌ Тест не пройден. Попробуйте снова!' : '❌ Тест өтпеді. Қайтадан байқаңыз!');
    }
  } catch (err) {
    console.error('提交测验失败:', err.response?.data || err);
    alert(lang === 'ru' ? 'Ошибка отправки теста.' : 'Тест жіберу қатесі.');
  }
};
 

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 p-6 font-mono selection:bg-emerald-500 selection:text-black overflow-x-hidden relative">

      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none opacity-30"></div>

      {showAuth && (
        <AuthPanel lang={lang} onClose={() => setShowAuth(false)} onAuth={(u) => { setUser(u); }} />
      )}

      <header className="max-w-7xl mx-auto flex justify-between items-center border-b border-emerald-500/10 pb-6 mb-10 relative z-10">
        <div className="flex items-center space-x-3 cursor-pointer" onClick={() => { setViewMode('home'); setCurrentCourse(null); setCurrentLesson(null); }}>
          <div className="relative">
            <Shield className="w-8 h-8 text-emerald-400 animate-pulse" />
            <div className="absolute inset-0 bg-emerald-400/10 blur-sm rounded-full"></div>
          </div>
          <div>
            <span className="text-lg font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">CYBER_EDX // PRO</span>
            <p className="text-[9px] text-emerald-500/40 tracking-tighter">SECURE NODE: AST_STREAM_ACTIVE</p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          {/* 排行榜入口 */}
          <button onClick={() => setViewMode('leaderboard')} className="flex items-center space-x-1.5 bg-amber-500/5 border border-amber-500/20 px-3 py-1.5 rounded text-amber-400 text-xs tracking-wider hover:border-amber-400/50 transition-colors">
            <Trophy className="w-3.5 h-3.5" /><span className="hidden sm:inline">{lang === 'ru' ? 'Рейтинг' : 'Рейтинг'}</span>
          </button>
          {/* XP */}
          <div className="flex items-center space-x-2 bg-emerald-500/5 border border-emerald-500/20 px-3 py-1.5 rounded text-emerald-400 text-xs tracking-wider">
            <Award className="w-3.5 h-3.5" /><span>{userPoints} XP</span>
          </div>
          {/* 登录状态 */}
          {user ? (
            <div className="flex items-center space-x-2">
              <span className="flex items-center gap-1 text-cyan-400 text-xs"><User className="w-3.5 h-3.5" />{user.username}</span>
              <button onClick={handleLogout} className="text-slate-500 hover:text-red-400 transition-colors" title="Logout"><LogOut className="w-3.5 h-3.5" /></button>
            </div>
          ) : (
            <button onClick={() => setShowAuth(true)} className="flex items-center space-x-1.5 bg-cyan-500/10 border border-cyan-500/30 px-3 py-1.5 rounded text-cyan-400 text-xs tracking-wider hover:border-cyan-400 transition-colors">
              <LogIn className="w-3.5 h-3.5" /><span>{lang === 'ru' ? 'Вход' : 'Кіру'}</span>
            </button>
          )}
          {/* 语言 */}
          <div className="flex items-center bg-slate-900 border border-slate-800 rounded p-0.5 text-[11px]">
            <button onClick={() => setLang('ru')} className={`px-2.5 py-0.5 font-bold rounded transition-all ${lang === 'ru' ? 'bg-emerald-500 text-black' : 'text-slate-400'}`}>RU</button>
            <button onClick={() => setLang('kk')} className={`px-2.5 py-0.5 font-bold rounded transition-all ${lang === 'kk' ? 'bg-emerald-500 text-black' : 'text-slate-400'}`}>KK</button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto relative z-10">
        <AnimatePresence mode="wait">

          {viewMode === 'home' && (
            <motion.div key="landing-page" initial={{ opacity: 0, scale: 0.99 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, y: -15 }} transition={{ duration: 0.3 }} className="flex flex-col items-center justify-center text-center py-12 max-w-4xl mx-auto">
              <div className="flex items-center space-x-2 bg-red-500/10 border border-red-500/20 text-red-400 px-3 py-1 rounded-full text-[11px] mb-8 animate-pulse">
                <Radio className="w-3.5 h-3.5 text-red-500" />
                <span>{lang === 'ru' ? 'ВНИМАНИЕ: СИСТЕМА ОБНАРУЖИЛА АТАКУ' : 'НАЗАР АУДАРЫҢЫЗ: ЖҮЙЕДЕН ҚАУІПТІ СИГНАЛ БАЙҚАЛДЫ'}</span>
              </div>
              <h1 className="text-4xl md:text-6xl font-black tracking-tight leading-none mb-6 uppercase min-h-[4rem] md:min-h-[6rem]">
                <span className="text-slate-100">{displayedText}</span>
                <motion.span animate={{ opacity: [1, 0, 1] }} transition={{ repeat: Infinity, duration: 0.8 }} className="inline-block w-3 h-8 md:h-12 bg-emerald-400 ml-1.5 translate-y-1 md:translate-y-2" />
              </h1>
              <p className="text-slate-400 font-sans max-w-2xl text-base md:text-lg mb-12 leading-relaxed">
                {lang === 'ru' ? 'Интерактивная кибер-лаборатория нового поколения. Пройдите симуляцию реальных угроз: от криптоанализа паролей до выявления фишинговых атак.' : 'Жаңа буынның интерактивті кибер-зертханасы. Шынайы қауіптерді симуляциядан өтіңіз.'}
              </p>
              <div className="flex flex-col sm:flex-row gap-4 w-full justify-center max-w-lg">
                <button onClick={() => setViewMode('dashboard')} className="flex-1 flex items-center justify-center space-x-2 bg-slate-900 text-emerald-400 border border-emerald-500/30 hover:border-emerald-400 px-6 py-4 rounded-lg font-black tracking-widest text-xs transition-all duration-200">
                  <BookOpen className="w-4 h-4" /><span>{lang === 'ru' ? 'ИЗУЧАТЬ ТЕОРИЮ' : 'ТЕОРИЯНЫ ОҚУ'}</span>
                </button>
                <button onClick={() => setViewMode('games')} className="flex-1 flex items-center justify-center space-x-2 bg-gradient-to-r from-emerald-500 to-cyan-500 text-black px-6 py-4 rounded-lg font-black tracking-widest text-xs shadow-[0_0_20px_rgba(52,211,153,0.15)] hover:opacity-90 transition-all duration-200">
                  <Gamepad2 className="w-4 h-4 stroke-[2.5]" /><span>{lang === 'ru' ? 'НАЧАТЬ ИГРУ' : 'ОЙЫНДЫ БАСТАУ'}</span>
                </button>
              </div>
              <div className="grid grid-cols-3 gap-8 mt-24 border-t border-slate-800/60 pt-8 w-full max-w-2xl text-left text-xs text-slate-500">
                <div><p className="tracking-widest">// DEPLOYED_CORE</p><p className="text-lg font-bold text-cyan-400 mt-1">5 LAB MODULES</p></div>
                <div><p className="tracking-widest">// POOL_CAPACITY</p><p className="text-lg font-bold text-amber-400 mt-1">250+ XP AVAILABLE</p></div>
                <div><p className="tracking-widest">// ENCRYPTION_GATE</p><p className="text-lg font-bold text-emerald-400 mt-1">TLS_1.3 SECURE</p></div>
              </div>
            </motion.div>
          )}

          {viewMode === 'games' && (
            <motion.div key="game-center" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }}>
              <GameCenter lang={lang} onBack={() => setViewMode('home')} onEarnXp={(pts) => setUserPoints(prev => prev + pts)} />
            </motion.div>
          )}

          {viewMode === 'leaderboard' && (
            <motion.div key="leaderboard" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }}>
              <Leaderboard lang={lang} onBack={() => setViewMode('home')} />
            </motion.div>
          )}

          {viewMode === 'dashboard' && !currentCourse && (
            <motion.div key="dashboard-grid" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }}>
              <div className="mb-10 border-l-2 border-emerald-500 pl-4 py-1 flex justify-between items-end">
                <div>
                  <h1 className="text-2xl font-black tracking-tight mb-1">{lang === 'ru' ? 'ТЕОРЕТИЧЕСКИЕ МОДУЛИ' : 'ТЕОРИЯЛЫҚ МОДУЛЬДЕР'}</h1>
                  <p className="text-[10px] text-slate-500 uppercase tracking-widest">[ FLOW_MODE: ACADEMIC_STUDY ]</p>
                </div>
                <button onClick={() => setViewMode('home')} className="text-[11px] text-slate-500 hover:text-white border border-slate-800 px-3 py-1 rounded hover:border-slate-700 transition-colors">{lang === 'ru' ? '← На главную' : '← Басты бетке'}</button>
              </div>
              {loading ? (
                <div className="text-center py-20 text-emerald-400 animate-pulse text-xs">[ SCANNING_DATA_STREAM... ]</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl">
                  {courses.map(course => {
                    const title = lang === 'kk' && course.title_kz ? course.title_kz : course.title;
                    const desc = lang === 'kk' && course.description_kz ? course.description_kz : course.description;
                    return (
                      <div key={course.id} onClick={() => handleSelectCourse(course.slug)} className="bg-slate-900/20 border border-slate-800 rounded-lg p-6 cursor-pointer relative overflow-hidden flex flex-col justify-between group hover:border-emerald-500/30 transition-colors shadow-xl shadow-black/20">
                        <div>
                          <div className="flex justify-between items-center mb-4">
                            <span className="text-[10px] bg-slate-800 text-cyan-400 px-2 py-0.5 rounded font-bold uppercase tracking-wider border border-cyan-500/10">{course.difficulty}</span>
                            <span className="text-2xl group-hover:scale-110 transition-transform duration-200">{course.icon_emoji}</span>
                          </div>
                          <h2 className="text-lg font-bold mb-2 group-hover:text-emerald-400 transition-colors">{title}</h2>
                          <p className="text-xs text-slate-400 leading-relaxed font-sans line-clamp-3 mb-6">{desc}</p>
                        </div>
                        <div className="border-t border-slate-800/60 pt-4 flex justify-between text-[11px] text-slate-500">
                          <span className="flex items-center gap-1"><BookOpen className="w-3.5 h-3.5 text-emerald-500" /> {course.lessons_count} mod</span>
                          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-cyan-500" /> {course.estimated_minutes}m</span>
                          <span className="text-amber-400 font-bold">+{course.points_reward} XP</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          )}

          {viewMode === 'dashboard' && currentCourse && currentLesson && (
            <motion.div key="workspace" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              <div className="lg:col-span-1 bg-slate-900/40 border border-slate-800 rounded-lg p-4 h-fit">
                <button onClick={() => { setCurrentCourse(null); setCurrentLesson(null); }} className="flex items-center space-x-2 text-xs text-slate-500 hover:text-emerald-400 mb-6 font-bold tracking-wider transition-colors block">
                  <ArrowLeft className="w-4 h-4" /><span>[ ВЕРНУТЬСЯ В ХАБ ]</span>
                </button>
                <div className="text-[10px] text-slate-500 uppercase tracking-widest mb-3 px-2 flex items-center gap-1"><Cpu className="w-3 h-3 text-cyan-400" /> // СЕКТОРЫ_ДАННЫХ</div>
                <div className="space-y-1">
                  {currentCourse.lessons?.map((les, i) => (
                    <button key={les.id} onClick={() => handleSelectLesson(currentCourse.slug, les.slug)} className={`w-full text-left px-3 py-2.5 rounded text-xs border transition-all truncate block ${currentLesson?.slug === les.slug ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-transparent border-transparent text-slate-400 hover:text-slate-200'}`}>
                      {i + 1}. {lang === 'kk' && les.title_kz ? les.title_kz : les.title}
                    </button>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-3">
                {lessonLoading ? (
                  <div className="text-center py-20 bg-slate-900/10 border border-slate-800 rounded-lg text-emerald-400 animate-pulse text-xs">[ DECRYPTING_SECURE_STREAM... ]</div>
                ) : (
                  <AnimatePresence mode="wait">
                    {activeTab === 'theory' && (
                      <motion.div key="theory-arena" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }} className="bg-slate-900/10 border border-slate-800 rounded-lg p-6 backdrop-blur-md min-h-[420px] flex flex-col justify-between">
                        <div>
                          <div className="border-b border-slate-800 pb-4 mb-6">
                            <span className="text-[10px] bg-cyan-500/10 text-cyan-400 px-2 py-0.5 rounded border border-cyan-500/20 uppercase font-bold tracking-widest">STAGE: LECTURE_DECK</span>
                            <h2 className="text-xl font-black mt-3 text-slate-100">{lang === 'kk' && currentLesson.title_kz ? currentLesson.title_kz : currentLesson.title}</h2>
                          </div>
                          <div className="bg-black/40 p-5 rounded border border-slate-800/80 shadow-inner">
                            <p className="whitespace-pre-line text-xs font-mono text-slate-300 tracking-wide leading-relaxed">{lang === 'kk' && currentLesson.content_kz ? currentLesson.content_kz : currentLesson.content}</p>
                          </div>
                        </div>
                        <div className="mt-8 pt-4 border-t border-slate-800/60 flex justify-between items-center text-xs">
                          <span className="text-[10px] text-slate-500">// READ_STREAM_COMPLETE</span>
                          <button onClick={() => setActiveTab('quiz')} className="bg-gradient-to-r from-emerald-500 to-cyan-500 text-black px-5 py-2.5 rounded font-black text-xs tracking-wider flex items-center gap-1.5 shadow-lg shadow-emerald-500/10">
                            <CheckCircle className="w-4 h-4 stroke-[2.5]" /><span>{lang === 'ru' ? 'ПЕРЕЙТИ К ТЕСТУ' : 'ТЕСТКЕ ӨТУ'}</span><ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </motion.div>
                    )}

                    {activeTab === 'quiz' && (
                      <motion.div key="quiz-arena" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="space-y-6">
                        <button onClick={() => setActiveTab('theory')} className="text-[10px] bg-slate-900 border border-slate-800 text-slate-400 font-bold px-3 py-1.5 rounded hover:text-white transition-all">← {lang === 'ru' ? '[ К ТЕОРИИ ]' : '[ ТЕОРИЯҒА ]'}</button>
                        {currentLesson.quiz ? (
                          <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 border-t-2 border-t-emerald-500 shadow-2xl">
                            <div className="text-[9px] font-black text-emerald-400 mb-4 tracking-widest font-mono uppercase flex justify-between">
                              <span>// AUTOMATED_TEST_SUITE (QUIZ)</span><span className="text-slate-500 font-bold">MODEL: Quiz</span>
                            </div>
                            <div className="space-y-4">
                              {currentLesson.quiz.questions?.map((q, idx) => (
                                <div key={q.id} className="bg-black/20 p-3 border border-slate-900 rounded">
                                  <p className="text-xs font-bold mb-2 text-slate-300">{idx + 1}. {lang === 'kk' && q.text_kz ? q.text_kz : q.text}</p>
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                    {q.answers?.map(ans => {
                                      const isSelected = selectedAnswers[q.id] === ans.id;
                                      let optStyle = "border-slate-800 text-slate-500 hover:bg-slate-900/40";
                                      if (isSelected) optStyle = "border-emerald-500/40 bg-emerald-950/10 text-emerald-400";
                                      if (quizSubmitted) {
                                        if (ans.is_correct) optStyle = "border-emerald-500 bg-emerald-950/20 text-emerald-400 font-bold";
                                        else if (isSelected) optStyle = "border-red-500 bg-red-950/20 text-red-400 line-through";
                                      }
                                      return (
                                        <button key={ans.id} disabled={quizSubmitted} onClick={() => handleSelectOption(q.id, ans.id)} className={`text-left px-3 py-2 rounded text-xs border transition-all ${optStyle}`}>
                                          {lang === 'kk' && ans.text_kz ? ans.text_kz : ans.text}
                                        </button>
                                      );
                                    })}
                                  </div>
                                </div>
                              ))}
                            </div>
                            {!quizSubmitted && (
                              <div className="mt-4 flex justify-end">
                                <button onClick={checkQuizResults} className="bg-emerald-500 text-black hover:bg-emerald-400 px-4 py-1.5 rounded font-black text-[10px] tracking-wide">[ VERIFY_CHALLENGE_CODE ]</button>
                              </div>
                            )}
                            {quizSubmitted && quizPassed && (
                              <div className="mt-4 text-center text-emerald-400 text-xs font-bold">✓ {lang === 'ru' ? 'ТЕСТ ПРОЙДЕН!' : 'ТЕСТ ӨТТІ!'} +{currentLesson.points_reward} XP</div>
                            )}
                          </div>
                        ) : (
                          <div className="text-center py-10 text-slate-500 text-xs">{lang === 'ru' ? 'Для этого урока нет теста.' : 'Бұл сабаққа тест жоқ.'}</div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                )}
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </main>
    </div>
  );
}

export default App;
