import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Bell, ChevronDown, ChevronLeft, ChevronRight, Clock3, Compass, Crown, Flame, Gamepad2, Heart, HelpCircle, Home, Medal, Menu, Moon, Play, Search, Sparkles, Star, Sun, Trophy, Volume2, VolumeX, X, Zap } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import './index.css';

type Category = 'All Games' | 'Action' | 'Puzzle' | 'Racing' | 'Sports' | 'Adventure' | 'Arcade';
type Game = { id: string; title: string; category: Exclude<Category, 'All Games'>; rating: string; plays: string; cover: string; emoji: string; tag?: string; image?: string; target: string; description: string; details: string };

const games: Game[] = [
  { id: 'turbo-drift', title: 'Turbo Drift', category: 'Racing', rating: '4.9', plays: '2.4M', cover: 'sunset', emoji: '🏎️', tag: 'HOT', image: '/images/game-racer.png', target: '🏁', description: 'Race against the clock and collect every checkered flag.', details: 'Sunset highways, drifting corners and a trunk full of nitro. Chain perfect drifts to keep your multiplier alive and cross the line first.' },
  { id: 'subway-sprint', title: 'Subway Sprint', category: 'Action', rating: '4.8', plays: '1.8M', cover: 'city', emoji: '🏃', tag: 'NEW', image: '/images/game-runner.png', target: '🪙', description: 'Dash through the city and grab as many coins as you can.', details: 'The city is your track. Dodge barriers, slide under gates and grab every coin in your path before the meter runs dry.' },
  { id: 'block-blast', title: 'Block Blast', category: 'Puzzle', rating: '4.9', plays: '3.1M', cover: 'blocks', emoji: '🟪', target: '💎', description: 'Think fast and gather the sparkling gems.', details: 'Fit the falling pieces into clean rows and watch them vanish. Simple to learn, tricky to master — how deep can you go?' },
  { id: 'goal-rush', title: 'Goal Rush', category: 'Sports', rating: '4.7', plays: '980K', cover: 'soccer', emoji: '⚽', target: '⚽', description: 'Bring your best footwork and hit the balls before time runs out.', details: 'Ten seconds on the clock, a wall of moving targets and one very busy foot. Line up your shots and clear the board.' },
  { id: 'cosmic-dash', title: 'Cosmic Dash', category: 'Adventure', rating: '4.8', plays: '1.2M', cover: 'space', emoji: '🚀', tag: 'HOT', target: '⭐', description: 'Blast through the galaxy and scoop up the stars.', details: 'Warp through asteroid fields and scoop up starlight. Every star you collect pushes your ship one sector further.' },
  { id: 'candy-pop', title: 'Candy Pop', category: 'Puzzle', rating: '4.6', plays: '860K', cover: 'candy', emoji: '🍬', target: '🍬', description: 'A sweet, quick-fire candy collecting challenge.', details: 'Bright sweets, bouncing chains and satisfying pops. Clear as many candies as you can before the timer hits zero.' },
  { id: 'neon-snake', title: 'Neon Snake', category: 'Arcade', rating: '4.8', plays: '1.5M', cover: 'snake', emoji: '🐍', target: '🍎', description: 'Chase down apples in this neon arcade challenge.', details: 'Grow your neon trail, chase the apples and don\u2019t bite your own tail. Classic arcade action with a glow-up.' },
  { id: 'pixel-quest', title: 'Pixel Quest', category: 'Adventure', rating: '4.7', plays: '740K', cover: 'pixel', emoji: '🗡️', target: '💰', description: 'Embark on a bite-sized quest for hidden treasure.', details: 'A tiny hero, a big treasure chest and a map full of secrets. Dash through the ruins and claim what\u2019s yours.' },
  { id: 'bubble-burst', title: 'Bubble Burst', category: 'Arcade', rating: '4.6', plays: '630K', cover: 'bubbles', emoji: '🫧', target: '🫧', description: 'Pop bubbles and make a splash in the leaderboard.', details: 'Aim, bounce and pop your way through floating clusters. Chain pops together for a splashy high score.' },
  { id: 'sky-hopper', title: 'Sky Hopper', category: 'Action', rating: '4.8', plays: '920K', cover: 'sky', emoji: '☁️', target: '☀️', description: 'Jump into the clouds and catch a little sunshine.', details: 'Hop from cloud to cloud on a sunny day up. Keep your rhythm and grab the sunshine before it drifts away.' },
  { id: 'chess-masters', title: 'Chess Masters', category: 'Puzzle', rating: '4.7', plays: '510K', cover: 'chess', emoji: '♟️', target: '♛', description: 'A speedy royal challenge for sharp minds.', details: 'Fast chess for fast minds. Spot the winning move, take the piece and checkmate before the sand runs out.' },
  { id: 'hoop-stars', title: 'Hoop Stars', category: 'Sports', rating: '4.8', plays: '1.1M', cover: 'hoops', emoji: '🏀', target: '🏀', description: 'Shoot for the stars and rack up your score.', details: 'One hoop, endless angles. Bank your shots off the walls and keep the streak alive as the hoop moves.' },
];

const categories: { name: Category; icon: LucideIcon }[] = [
  { name: 'All Games', icon: Gamepad2 }, { name: 'Action', icon: Zap }, { name: 'Puzzle', icon: Sparkles },
  { name: 'Racing', icon: Flame }, { name: 'Sports', icon: Trophy }, { name: 'Adventure', icon: Compass }, { name: 'Arcade', icon: Star },
];
const readStored = <T,>(key: string, fallback: T): T => { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) as T : fallback; } catch { return fallback; } };

type Progress = { favorites: string[]; recent: string[]; bests: Record<string, number> };
const achievements: { id: string; icon: string; title: string; desc: string; check: (p: Progress) => boolean }[] = [
  { id: 'first-play', icon: '🎮', title: 'First steps', desc: 'Play your very first game on Champions.', check: p => p.recent.length >= 1 },
  { id: 'heart-collector', icon: '💖', title: 'Heart collector', desc: 'Save 5 games to your favorites.', check: p => p.favorites.length >= 5 },
  { id: 'explorer', icon: '🧭', title: 'Explorer', desc: 'Play 5 different games.', check: p => p.recent.length >= 5 },
  { id: 'quick-fingers', icon: '⚡', title: 'Quick fingers', desc: 'Score 100+ in a single game.', check: p => Math.max(0, ...Object.values(p.bests)) >= 100 },
  { id: 'on-fire', icon: '🔥', title: 'On fire', desc: 'Score 250+ in a single game.', check: p => Math.max(0, ...Object.values(p.bests)) >= 250 },
  { id: 'true-champion', icon: '🏆', title: 'True champion', desc: 'Play every game in the catalog.', check: p => p.recent.length >= games.length },
];

const rivals: { name: string; avatar: string; game: string; score: number; you?: boolean }[] = [
  { name: 'NovaRider', avatar: '🦊', game: 'Turbo Drift', score: 340 },
  { name: 'PixelPete', avatar: '👾', game: 'Block Blast', score: 310 },
  { name: 'SkyQueen', avatar: '🦅', game: 'Sky Hopper', score: 290 },
  { name: 'CoinKid', avatar: '🐵', game: 'Subway Sprint', score: 270 },
  { name: 'GoalGhost', avatar: '👻', game: 'Goal Rush', score: 250 },
  { name: 'StarSage', avatar: '🌟', game: 'Cosmic Dash', score: 230 },
  { name: 'HoopsHana', avatar: '🐯', game: 'Hoop Stars', score: 210 },
  { name: 'SweetTooth', avatar: '🍭', game: 'Candy Pop', score: 190 },
];

function Cover({ game, className = '' }: { game: Game; className?: string }) {
  return <div className={`game-cover cover-${game.cover} ${className}`}>
    {game.image ? <img src={game.image} alt="" /> : <div className="cover-art" aria-hidden="true"><span className="art-orbit orbit-one"/><span className="art-orbit orbit-two"/><span className="art-main">{game.emoji}</span><span className="art-spark spark-one">✦</span><span className="art-spark spark-two">✧</span></div>}
    {game.tag && <span className={`cover-tag ${game.tag === 'NEW' ? 'new-tag' : ''}`}>{game.tag === 'HOT' ? '🔥 ' : '✦ '}{game.tag}</span>}
  </div>;
}

function GameCard({ game, favorite, onFavorite, onOpen }: { game: Game; favorite: boolean; onFavorite: (id: string) => void; onOpen: (game: Game) => void }) {
  return <div className="game-card" onClick={() => onOpen(game)} role="button" tabIndex={0} onKeyDown={e => { if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onOpen(game); } }} aria-label={`Open ${game.title}`}>
    <div className="card-image-wrap"><Cover game={game}/><button className={`heart-btn ${favorite ? 'is-favorite' : ''}`} aria-label={favorite ? `Remove ${game.title} from favorites` : `Add ${game.title} to favorites`} onClick={e => { e.stopPropagation(); onFavorite(game.id); }}><Heart size={17} fill={favorite ? 'currentColor' : 'none'}/></button><div className="card-play"><Play size={22} fill="currentColor"/></div></div>
    <div className="card-info"><h3>{game.title}</h3><p>{game.category}<span className="card-rating"><Star size={12} fill="currentColor"/> {game.rating}</span></p></div>
  </div>;
}

function PlayModal({ game, onClose, onPlayed, best, onBest }: { game: Game; onClose: () => void; onPlayed: (id: string) => void; best: number; onBest: (id: string, score: number) => void }) {
  const [status, setStatus] = useState<'ready' | 'playing' | 'finished'>('ready');
  const [time, setTime] = useState(20);
  const [score, setScore] = useState(0);
  const [targetPos, setTargetPos] = useState({ x: 50, y: 48 });
  const [sound, setSound] = useState(true);
  const [feedback, setFeedback] = useState('');
  const scoreRef = useRef(0);
  const audioRef = useRef<AudioContext | null>(null);
  useEffect(() => { const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); }; window.addEventListener('keydown', handler); return () => window.removeEventListener('keydown', handler); }, [onClose]);
  useEffect(() => { if (status !== 'playing') return; const timer = window.setInterval(() => setTime(t => { if (t <= 1) { window.clearInterval(timer); setStatus('finished'); onBest(game.id, scoreRef.current); return 0; } return t - 1; }), 1000); return () => window.clearInterval(timer); }, [status, game.id, onBest]);
  const start = () => { setScore(0); scoreRef.current = 0; setTime(20); setTargetPos({ x: 50, y: 48 }); setFeedback(''); setStatus('playing'); onPlayed(game.id); };
  const hit = () => { const next = scoreRef.current + 10; scoreRef.current = next; setScore(next); setTargetPos({ x: 12 + Math.random() * 76, y: 17 + Math.random() * 65 }); setFeedback('+10'); window.setTimeout(() => setFeedback(''), 360); if (sound) { try { const context = audioRef.current || new AudioContext(); audioRef.current = context; const oscillator = context.createOscillator(); const gain = context.createGain(); oscillator.connect(gain); gain.connect(context.destination); oscillator.type = 'sine'; oscillator.frequency.setValueAtTime(560, context.currentTime); oscillator.frequency.exponentialRampToValueAtTime(880, context.currentTime + .09); gain.gain.setValueAtTime(.06, context.currentTime); gain.gain.exponentialRampToValueAtTime(.001, context.currentTime + .12); oscillator.start(); oscillator.stop(context.currentTime + .12); } catch { /* audio is optional */ } } };
  return <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}><div className="game-modal" role="dialog" aria-modal="true" aria-label={`Play ${game.title}`}>
    <div className="modal-top"><div className="modal-identity"><div className="modal-icon"><Cover game={game}/></div><div><h2>{game.title}</h2><span>{game.category} <span className="modal-dot">•</span> Quick play</span></div></div><div className="modal-actions"><button onClick={() => setSound(v => !v)} aria-label={sound ? 'Mute sounds' : 'Unmute sounds'}>{sound ? <Volume2 size={19}/> : <VolumeX size={19}/>}</button><button onClick={onClose} aria-label="Close game"><X size={21}/></button></div></div>
    <div className={`play-field field-${game.cover}`}>
      {status === 'playing' ? <><div className="game-hud"><div><Clock3 size={16}/> {time}s</div><div><Trophy size={16}/> {score}</div></div><button className="tap-target" style={{ left: `${targetPos.x}%`, top: `${targetPos.y}%` }} onClick={hit} aria-label={`Collect ${game.target}`}>{game.target}<span className={`hit-feedback ${feedback ? 'visible' : ''}`}>{feedback}</span></button><div className="play-hint">Tap the {game.target} as fast as you can!</div></> : <div className="play-overlay"><div className="play-overlay-emoji">{status === 'finished' ? '🏆' : game.emoji}</div><h3>{status === 'finished' ? 'Nice playing!' : 'Ready to play?'}</h3><p>{status === 'finished' ? `You scored ${score} points! ${score >= best && score > 0 ? 'A new personal best!' : 'Can you beat your best?'}` : game.description}</p><button className="primary-btn" onClick={start}><Play size={18} fill="currentColor"/> {status === 'finished' ? 'Play again' : 'Start playing'}</button></div>}
    </div>
    <div className="modal-bottom"><span><Star size={15} fill="currentColor"/> {game.rating} rating <span className="modal-dot">•</span> {game.plays} plays</span><span>Personal best: <strong>{Math.max(best, status === 'finished' ? score : 0)}</strong></span></div>
  </div></div>;
}

export default function App() {
  const [activeCategory, setActiveCategory] = useState<Category>('All Games');
  const [view, setView] = useState<'discover' | 'favorites' | 'recent' | 'achievements'>('discover');
  const [search, setSearch] = useState('');
  const [favorites, setFavorites] = useState<string[]>(() => readStored('champions-favorites', []));
  const [recent, setRecent] = useState<string[]>(() => readStored('champions-recent', []));
  const [bests, setBests] = useState<Record<string, number>>(() => readStored('champions-bests', {}));
  const [selected, setSelected] = useState<Game | null>(null);
  const [detail, setDetail] = useState<Game | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showNotice, setShowNotice] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [sort, setSort] = useState<'featured' | 'rating' | 'az'>('featured');
  const [sortOpen, setSortOpen] = useState(false);
  const [slide, setSlide] = useState(0);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => readStored<'light' | 'dark'>('champions-theme', 'light'));
  const [toast, setToast] = useState<{ icon: string; title: string } | null>(null);
  const [achUnlocked, setAchUnlocked] = useState<string[]>(() => {
    const stored = readStored<string[]>('champions-ach', []);
    const snapshot: Progress = {
      favorites: readStored<string[]>('champions-favorites', []),
      recent: readStored<string[]>('champions-recent', []),
      bests: readStored<Record<string, number>>('champions-bests', {}),
    };
    const already = achievements.filter(a => a.check(snapshot)).map(a => a.id);
    return Array.from(new Set([...stored, ...already]));
  });
  const searchRef = useRef<HTMLInputElement>(null);
  const trendRef = useRef<HTMLDivElement | null>(null);
  const selectedRef = useRef<Game | null>(null);
  useEffect(() => { selectedRef.current = selected; }, [selected]);
  useEffect(() => { const focusSearch = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); searchRef.current?.focus(); } }; window.addEventListener('keydown', focusSearch); return () => window.removeEventListener('keydown', focusSearch); }, []);
  useEffect(() => {
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      if (!event.target.closest('.sort-wrap')) setSortOpen(false);
      if (!event.target.closest('.notice-wrap')) setShowNotice(false);
      if (!event.target.closest('.profile-wrap')) setShowProfile(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setSortOpen(false); setShowNotice(false); setShowProfile(false); setShowHelp(false); setSidebarOpen(false); if (!selectedRef.current) setDetail(null); }
    };
    document.addEventListener('mousedown', closeOnOutsideClick);
    window.addEventListener('keydown', closeOnEscape);
    return () => { document.removeEventListener('mousedown', closeOnOutsideClick); window.removeEventListener('keydown', closeOnEscape); };
  }, []);
  useEffect(() => { localStorage.setItem('champions-favorites', JSON.stringify(favorites)); }, [favorites]);
  useEffect(() => { localStorage.setItem('champions-recent', JSON.stringify(recent)); }, [recent]);
  useEffect(() => { localStorage.setItem('champions-bests', JSON.stringify(bests)); }, [bests]);
  useEffect(() => { document.documentElement.dataset.theme = theme; localStorage.setItem('champions-theme', JSON.stringify(theme)); }, [theme]);
  useEffect(() => { localStorage.setItem('champions-ach', JSON.stringify(achUnlocked)); }, [achUnlocked]);
  useEffect(() => {
    const fresh = achievements.filter(a => a.check({ favorites, recent, bests }) && !achUnlocked.includes(a.id));
    if (!fresh.length) return;
    setAchUnlocked(prev => Array.from(new Set([...prev, ...fresh.map(f => f.id)])));
    setToast({ icon: fresh[0].icon, title: fresh[0].title });
    const timer = window.setTimeout(() => setToast(null), 3400);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [favorites, recent, bests]);
  const toggleFavorite = (id: string) => setFavorites(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  const markPlayed = (id: string) => setRecent(prev => [id, ...prev.filter(x => x !== id)].slice(0, 12));
  const updateBest = (id: string, score: number) => setBests(prev => ({ ...prev, [id]: Math.max(prev[id] || 0, score) }));
  const selectCategory = (cat: Category) => { setActiveCategory(cat); setView('discover'); setSidebarOpen(false); setDetail(null); };
  const openDetail = (game: Game) => { setDetail(game); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const closeDetail = () => { setDetail(null); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const filtered = useMemo(() => games.filter(g => {
    if (view === 'favorites' && !favorites.includes(g.id)) return false;
    if (view === 'recent' && !recent.includes(g.id)) return false;
    if (view === 'discover' && activeCategory !== 'All Games' && g.category !== activeCategory) return false;
    return `${g.title} ${g.category}`.toLowerCase().includes(search.trim().toLowerCase());
  }).sort((a, b) => {
    if (sort === 'rating') return Number(b.rating) - Number(a.rating) || a.title.localeCompare(b.title);
    if (sort === 'az') return a.title.localeCompare(b.title);
    return view === 'recent' ? recent.indexOf(a.id) - recent.indexOf(b.id) : 0;
  }), [view, favorites, recent, activeCategory, search, sort]);
  const trending = useMemo(() => [...games].sort((a, b) => Number(b.rating) - Number(a.rating)).slice(0, 8), []);
  const leaderboard = useMemo(() => {
    const you = Object.entries(bests).map(([id, score]) => ({ name: 'You', avatar: '🎮', game: games.find(g => g.id === id)?.title ?? id, score, you: true }));
    return [...rivals, ...you].sort((a, b) => b.score - a.score).slice(0, 10);
  }, [bests]);
  const unlockedCount = achievements.filter(a => a.check({ favorites, recent, bests })).length;
  const related = useMemo(() => {
    if (!detail) return [];
    const same = games.filter(g => g.category === detail.category && g.id !== detail.id);
    const rest = games.filter(g => g.category !== detail.category && g.id !== detail.id).sort((a, b) => Number(b.rating) - Number(a.rating));
    return [...same, ...rest].slice(0, 5);
  }, [detail]);
  const inDiscoverHome = view === 'discover' && activeCategory === 'All Games' && !search.trim();
  const heading = view === 'favorites' ? 'Your favorites' : view === 'recent' ? 'Recently played' : view === 'achievements' ? 'Achievements' : search ? 'Search results' : activeCategory === 'All Games' ? 'Popular right now' : `${activeCategory} games`;
  const navTo = (next: 'discover' | 'favorites' | 'recent' | 'achievements') => { setView(next); setActiveCategory('All Games'); setSearch(''); setSidebarOpen(false); setDetail(null); };
  const scrollTrend = (dir: number) => trendRef.current?.scrollBy({ left: dir * 460, behavior: 'smooth' });
  const breadcrumbLabel = detail ? detail.title : view === 'discover' ? activeCategory : view === 'favorites' ? 'Favorites' : view === 'achievements' ? 'Achievements' : 'Recently played';
  return <div className="app-shell">
    {sidebarOpen && <div className="mobile-scrim" onClick={() => setSidebarOpen(false)}/>}
    <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
      <button className="brand" onClick={() => navTo('discover')} aria-label="Champions home"><span className="brand-mark"><Crown size={23} strokeWidth={3}/></span><span>champions<span className="brand-period">.</span></span></button>
      <div className="sidebar-scroll"><div className="nav-label">MENU</div><nav className="side-nav"><button className={view === 'discover' && activeCategory === 'All Games' && !detail ? 'active' : ''} onClick={() => navTo('discover')}><Home size={19}/> Discover <span className="nav-active-dot"/></button><button className={view === 'favorites' ? 'active' : ''} onClick={() => navTo('favorites')}><Heart size={19}/> Favorites {favorites.length > 0 && <span className="nav-count">{favorites.length}</span>}</button><button className={view === 'recent' ? 'active' : ''} onClick={() => navTo('recent')}><Clock3 size={19}/> Recently played</button><button className={view === 'achievements' ? 'active' : ''} onClick={() => navTo('achievements')}><Medal size={19}/> Achievements {unlockedCount > 0 && <span className="nav-count">{unlockedCount}</span>}</button></nav>
      <div className="nav-label category-label">CATEGORIES</div><nav className="side-nav category-nav">{categories.slice(1).map(({ name, icon: Icon }) => <button className={view === 'discover' && activeCategory === name && !detail ? 'active' : ''} key={name} onClick={() => selectCategory(name)}><Icon size={19}/> {name}</button>)}</nav></div>
      <div className="sidebar-bottom"><div className="challenge-card"><span className="challenge-icon">⚡</span><div className="challenge-art">✦</div><strong>Take a quick break?</strong><p>Your next high score is waiting for you.</p><button onClick={() => { setSelected(games[1]); setSidebarOpen(false); }}>Play a game <ArrowRight size={15}/></button></div><button className="help-link" onClick={() => setShowHelp(true)}><HelpCircle size={18}/> Help & about</button></div>
    </aside>
    <main className="main-area"><header className="topbar"><div className="topbar-left"><button className="menu-toggle" aria-label="Open menu" onClick={() => setSidebarOpen(true)}><Menu size={23}/></button><span className="breadcrumb">Explore <ChevronRight size={15}/> <strong>{breadcrumbLabel}</strong></span></div><div className="search-box"><Search size={20}/><input ref={searchRef} placeholder="Search for games..." aria-label="Search games" value={search} onChange={e => { setSearch(e.target.value); if (detail) setDetail(null); }}/>{search ? <button className="search-clear" onClick={() => setSearch('')} aria-label="Clear search"><X size={16}/></button> : <span className="search-shortcut">⌘ K</span>}</div><div className="top-actions"><button className="icon-button theme-toggle" aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'} onClick={() => setTheme(t => t === 'light' ? 'dark' : 'light')}>{theme === 'light' ? <Moon size={20}/> : <Sun size={20}/>}</button><div className="notice-wrap"><button className="icon-button notification" aria-label="Notifications" onClick={() => { setShowNotice(v => !v); setShowProfile(false); }}><Bell size={20}/><i/></button>{showNotice && <div className="notice-popover"><span className="notice-top"><strong>Notifications</strong><button onClick={() => setShowNotice(false)}><X size={16}/></button></span><div className="notice-content"><span>✨</span><div><strong>Welcome to Champions!</strong><p>Pick a game and start your winning streak.</p></div></div></div>}</div><div className="profile-wrap"><button className="profile" onClick={() => { setShowProfile(v => !v); setShowNotice(false); }} aria-label="Open player menu" aria-expanded={showProfile}><span>🎮</span><div><strong>Player One</strong><small>Free player</small></div><ChevronDown size={15}/></button>{showProfile && <div className="profile-popover"><div className="profile-popover-head"><span>🎮</span><div><strong>Player One</strong><small>Your local playground</small></div></div><div className="profile-stats"><div><strong>{recent.length}</strong><span>Played</span></div><div><strong>{favorites.length}</strong><span>Favorites</span></div><div><strong>{Math.max(0, ...Object.values(bests))}</strong><span>Best score</span></div></div><button onClick={() => { navTo('favorites'); setShowProfile(false); }}><Heart size={16}/> My favorites <ArrowRight size={15}/></button><button onClick={() => { navTo('recent'); setShowProfile(false); }}><Clock3 size={16}/> Recently played <ArrowRight size={15}/></button><button onClick={() => { navTo('achievements'); setShowProfile(false); }}><Medal size={16}/> Achievements <ArrowRight size={15}/></button><button onClick={() => { setShowHelp(true); setShowProfile(false); }}><HelpCircle size={16}/> About Champions <ArrowRight size={15}/></button></div>}</div></div></header>
      <div className="page-content">
        {detail ? (
          <div className="detail-view">
            <button className="detail-back" onClick={closeDetail}><ArrowLeft size={17}/> Back to games</button>
            <div className="detail-hero">
              <div className="detail-cover"><Cover game={detail}/></div>
              <div className="detail-info">
                <div className="detail-chips"><span className="detail-cat">{detail.category}</span>{detail.tag && <span className={`detail-tag ${detail.tag === 'NEW' ? 'is-new' : ''}`}>{detail.tag === 'HOT' ? '🔥 HOT' : '✦ NEW'}</span>}</div>
                <h1>{detail.title}<span className="purple-period">.</span></h1>
                <p className="detail-desc">{detail.details}</p>
                <div className="detail-stats">
                  <div><Star size={15} fill="currentColor"/><strong>{detail.rating}</strong><span>Rating</span></div>
                  <div><Trophy size={15}/><strong>{detail.plays}</strong><span>Plays</span></div>
                  <div><Flame size={15}/><strong>{bests[detail.id] || 0}</strong><span>Your best</span></div>
                  <div><Clock3 size={15}/><strong>{recent.includes(detail.id) ? 'Played' : 'New'}</strong><span>Status</span></div>
                </div>
                <div className="detail-actions">
                  <button className="detail-play" onClick={() => setSelected(detail)}><Play size={18} fill="currentColor"/> Play now</button>
                  <button className={`detail-fav ${favorites.includes(detail.id) ? 'on' : ''}`} onClick={() => toggleFavorite(detail.id)}><Heart size={17} fill={favorites.includes(detail.id) ? 'currentColor' : 'none'}/> {favorites.includes(detail.id) ? 'Favorited' : 'Add to favorites'}</button>
                </div>
              </div>
            </div>
            <div className="detail-howto"><Gamepad2 size={21}/><div><strong>How to play</strong><p>{detail.description} Every hit scores 10 points — tap as fast as you can before the 20-second clock runs out.</p></div></div>
            <section className="related-section"><div className="section-header"><div><span className="section-kicker">KEEP PLAYING</span><h2>More like this <span className="tiny-spark">✦</span></h2></div></div><div className="games-grid">{related.map(g => <GameCard key={g.id} game={g} favorite={favorites.includes(g.id)} onFavorite={toggleFavorite} onOpen={openDetail}/>)}</div></section>
          </div>
        ) : view === 'achievements' && !search.trim() ? (
          <>
            <div className="subpage-heading"><p className="eyebrow"><span className="eyebrow-spark">✦</span> YOUR TROPHY CASE</p><h1>Achievements<span className="purple-period">.</span></h1><p>Small trophies, big bragging rights.</p></div>
            <section className="ach-section">
              <div className="ach-summary"><div className="ach-summary-text"><strong>Your trophy case</strong><span>Keep playing to unlock them all</span></div><div className="ach-bar"><i style={{ width: `${(unlockedCount / achievements.length) * 100}%` }}/></div><span className="ach-count">{unlockedCount} / {achievements.length}</span></div>
              <div className="ach-grid">{achievements.map(a => {
                const got = achUnlocked.includes(a.id);
                return <div className={`ach-card ${got ? '' : 'locked'}`} key={a.id}><span className="ach-state">{got ? 'Unlocked' : 'Locked'}</span><div className="ach-icon">{a.icon}</div><h3>{a.title}</h3><p>{a.desc}</p></div>;
              })}</div>
            </section>
            <section className="leaderboard-panel">
              <div className="lb-head"><div className="lb-crown"><Trophy size={21}/></div><div><h2>Champions League</h2><p>{Object.keys(bests).length ? 'Your personal bests against the house roster' : 'Play a game to enter the board'}</p></div></div>
              <div className="lb-table">{leaderboard.map((row, i) => <div className={`lb-row ${row.you ? 'is-you' : ''}`} key={`${row.name}-${row.game}-${i}`}><span className="lb-rank">{i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}</span><span className="lb-avatar">{row.avatar}</span><span className="lb-name">{row.name}{row.you && <span className="lb-you-tag">YOU</span>}</span><span className="lb-game">{row.game}</span><span className="lb-score">{row.score}</span></div>)}</div>
            </section>
          </>
        ) : (
          <>
        {inDiscoverHome && <><div className="greeting"><div><p className="eyebrow"><span className="eyebrow-spark">✦</span> YOUR PLAYGROUND STARTS HERE</p><h1>Find your next <span>favorite game.</span></h1><p className="greeting-sub">Jump in, have fun, and let the good times roll.</p></div><div className="online-pill"><span className="online-dot"/> Always free to play</div></div>
        <section className="hero-banner" style={{ backgroundImage: 'linear-gradient(90deg, #11143f 0%, #11143f 32%, rgba(17,20,63,.88) 46%, rgba(17,20,63,.12) 100%), url(/images/hero-arcade.png)' }}><div className="hero-content"><span className="hero-kicker"><Zap size={14} fill="currentColor"/> FEATURED GAME</span><h2>{slide === 0 ? <>Big fun.<br/><em>Zero downloads.</em></> : <>Ready, set,<br/><em>game on.</em></>}</h2><p>{slide === 0 ? 'A world of games is just one click away.' : 'Collect coins and race for a new high score.'}</p><button onClick={() => setSelected(slide === 0 ? games[0] : games[1])}>Play {slide === 0 ? 'Turbo Drift' : 'Subway Sprint'} <ArrowRight size={17}/></button></div><div className="hero-bottom"><div className="hero-dots"><button aria-label="Show first featured game" className={slide === 0 ? 'active' : ''} onClick={() => setSlide(0)}/><button aria-label="Show second featured game" className={slide === 1 ? 'active' : ''} onClick={() => setSlide(1)}/></div><div className="hero-arrows"><button aria-label="Previous feature" onClick={() => setSlide(s => 1 - s)}><ChevronLeft size={18}/></button><button aria-label="Next feature" onClick={() => setSlide(s => 1 - s)}><ChevronRight size={18}/></button></div></div></section>
        <section className="category-section"><div className="section-header"><div><span className="section-kicker">WHAT'S YOUR MOOD?</span><h2>Explore categories <span className="tiny-spark">✦</span></h2></div><button className="text-link" onClick={() => selectCategory('All Games')}>View all games <ArrowRight size={17}/></button></div><div className="category-chips">{categories.map(({ name, icon: Icon }) => <button key={name} className={`category-chip ${activeCategory === name ? 'selected' : ''}`} onClick={() => selectCategory(name)}><Icon size={18} strokeWidth={2.2}/>{name}</button>)}</div></section>
        <section className="trending-section"><div className="section-header"><div><span className="section-kicker">HEATING UP</span><h2>Trending now <span className="fire-emoji">🔥</span></h2></div><div className="trend-arrows"><button aria-label="Scroll trending left" onClick={() => scrollTrend(-1)}><ChevronLeft size={17}/></button><button aria-label="Scroll trending right" onClick={() => scrollTrend(1)}><ChevronRight size={17}/></button></div></div><div className="trending-scroll" ref={trendRef}>{trending.map(g => <GameCard key={g.id} game={g} favorite={favorites.includes(g.id)} onFavorite={toggleFavorite} onOpen={openDetail}/>)}</div></section></>}
        {!inDiscoverHome && <div className="subpage-heading"><p className="eyebrow"><span className="eyebrow-spark">✦</span> THE FUN STARTS HERE</p><h1>{heading}<span className="purple-period">.</span></h1><p>{view === 'favorites' ? 'All the games you love, in one place.' : view === 'recent' ? 'Jump right back into the action.' : search ? `Games matching “${search}”` : 'Pick your next adventure and jump right in.'}</p></div>}
        <section className="games-section"><div className="section-header games-header"><div>{inDiscoverHome && <span className="section-kicker">HANDPICKED FOR YOU</span>}<h2>{heading} {inDiscoverHome && <span className="fire-emoji">🔥</span>}</h2><p>{inDiscoverHome ? 'The games everyone is loving this week' : `${filtered.length} ${filtered.length === 1 ? 'game' : 'games'} to explore`}</p></div><div className="sort-wrap"><button className="game-count" onClick={() => setSortOpen(v => !v)} aria-label="Sort games" aria-expanded={sortOpen}>{sort === 'featured' ? `${filtered.length} games` : sort === 'rating' ? 'Top rated' : 'A–Z'} <ChevronDown size={15}/></button>{sortOpen && <div className="sort-menu"><span>Sort games</span>{([['featured', 'Featured'], ['rating', 'Top rated'], ['az', 'Name A–Z']] as const).map(([value, label]) => <button key={value} className={sort === value ? 'selected' : ''} onClick={() => { setSort(value); setSortOpen(false); }}>{label} {sort === value && <span aria-hidden="true">✓</span>}</button>)}</div>}</div></div>
          {filtered.length ? <div className="games-grid">{filtered.map(g => <GameCard key={g.id} game={g} favorite={favorites.includes(g.id)} onFavorite={toggleFavorite} onOpen={openDetail}/>)}</div> : <div className="empty-state"><div>{view === 'favorites' ? '💜' : view === 'recent' ? '🎮' : '🔎'}</div><h3>{view === 'favorites' ? 'No favorites yet' : view === 'recent' ? 'Nothing played yet' : 'No games found'}</h3><p>{view === 'favorites' ? 'Tap the heart on any game to save it here.' : view === 'recent' ? 'Your recently played games will appear here.' : 'Try a different search or category.'}</p><button onClick={() => { navTo('discover'); }}>Explore games <ArrowRight size={16}/></button></div>}
        </section>
        {inDiscoverHome && <section className="bottom-promo"><div className="promo-icon"><Crown size={24} fill="currentColor"/></div><div><h3>Every game is a new adventure.</h3><p>No downloads. No waiting. Just press play and have fun.</p></div><button onClick={() => setSelected(games[Math.floor(Math.random() * games.length)])}>Surprise me <ArrowRight size={17}/></button></section>}
          </>
        )}
        <footer>© 2026 Champions. Made for play. <span>Good games, good vibes. ✦</span></footer>
      </div>
    </main>
    {selected && <PlayModal key={selected.id} game={selected} onClose={() => setSelected(null)} onPlayed={markPlayed} best={bests[selected.id] || 0} onBest={updateBest}/>}
    {showHelp && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setShowHelp(false); }}><div className="help-modal" role="dialog" aria-modal="true" aria-label="About Champions"><button className="help-close" onClick={() => setShowHelp(false)} aria-label="Close"><X size={21}/></button><div className="help-crown"><Crown size={32}/></div><h2>Welcome to Champions<span>.</span></h2><p>A little corner of the internet made for big fun. Browse games, save your favorites, and challenge yourself to beat your personal best.</p><div className="help-features"><div><Gamepad2 size={20}/> Play instantly</div><div><Heart size={20}/> Save favorites</div><div><Trophy size={20}/> Beat your best</div></div><button className="primary-btn" onClick={() => setShowHelp(false)}>Let's play <ArrowRight size={17}/></button></div></div>}
    {toast && <div className="ach-toast" role="status"><span>{toast.icon}</span><div><small>ACHIEVEMENT UNLOCKED</small><strong>{toast.title}</strong></div></div>}
  </div>;
}
