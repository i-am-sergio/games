import { useEffect, useRef, useState } from 'react';
import { Player } from '../types';
import { words, categories, CharadaWord } from '../games/charadas/words';

interface Props {
  players: Player[];
  onExit: () => void;
  onBackToSetup: () => void;
}

type Phase = 'ready' | 'playing' | 'turnEnd' | 'gameEnd';

const TURN_SECONDS = 60;

const categoryMap: Record<string, { name: string; icon: string }> =
  Object.fromEntries(categories.map((c) => [c.id, { name: c.name, icon: c.icon }]));

function CircularTimer({ timeLeft, total }: { timeLeft: number; total: number }) {
  const radius = 52;
  const stroke = 8;
  const normalizedRadius = radius - stroke;
  const circumference = normalizedRadius * 2 * Math.PI;
  const progress = Math.max(0, Math.min(1, timeLeft / total));
  const strokeDashoffset = circumference * (1 - progress);
  const urgent = timeLeft <= 10 && timeLeft > 0;

  return (
    <div className={`circular-timer ${urgent ? 'urgent' : ''}`} aria-label={`${Math.ceil(timeLeft)} segundos restantes`}>
      <svg height={radius * 2} width={radius * 2} viewBox={`0 0 ${radius * 2} ${radius * 2}`}>
        <circle
          stroke="rgba(255,255,255,0.15)"
          fill="transparent"
          strokeWidth={stroke}
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
        <circle
          stroke={urgent ? '#ff4d4d' : '#ffd93d'}
          fill="transparent"
          strokeWidth={stroke}
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          r={normalizedRadius}
          cx={radius}
          cy={radius}
          style={{
            transform: 'rotate(-90deg)',
            transformOrigin: '50% 50%',
            transition: 'stroke-dashoffset 1s linear, stroke 0.3s',
          }}
        />
      </svg>
      <div className="timer-text">{Math.ceil(timeLeft)}</div>
    </div>
  );
}

export default function CharadasGame({ players, onExit, onBackToSetup }: Props) {
  const [phase, setPhase] = useState<Phase>('ready');
  const [turnIdx, setTurnIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TURN_SECONDS);
  const [currentWord, setCurrentWord] = useState<CharadaWord | null>(null);
  const [turnGuessed, setTurnGuessed] = useState<CharadaWord[]>([]);
  const [turnSkipped, setTurnSkipped] = useState<CharadaWord[]>([]);
  const [scores, setScores] = useState<Record<string, number>>({});

  const wordQueueRef = useRef<CharadaWord[]>([]);
  const usedWordsRef = useRef<Set<string>>(new Set());

  const currentPlayer = players[turnIdx];
  const isLastPlayer = turnIdx === players.length - 1;

  // ---------- Word queue ----------
  const buildQueue = () => {
    let pool = words.filter((w) => !usedWordsRef.current.has(w.text));
    if (pool.length === 0) {
      usedWordsRef.current.clear();
      pool = words;
    }
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    wordQueueRef.current = shuffled;
  };

  const nextWord = (): CharadaWord | null => {
    if (wordQueueRef.current.length === 0) buildQueue();
    const w = wordQueueRef.current.pop();
    if (!w) return null;
    usedWordsRef.current.add(w.text);
    return w;
  };

  // ---------- Init ----------
  useEffect(() => {
    const initial: Record<string, number> = {};
    players.forEach((p) => (initial[p.id] = 0));
    setScores(initial);
    buildQueue();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------- Timer ----------
  useEffect(() => {
    if (phase !== 'playing') return;

    const start = Date.now();
    const interval = window.setInterval(() => {
      const elapsed = (Date.now() - start) / 1000;
      const remaining = Math.max(0, TURN_SECONDS - elapsed);
      setTimeLeft(remaining);
      if (remaining <= 0) {
        window.clearInterval(interval);
        setPhase('turnEnd');
      }
    }, 1000);

    return () => window.clearInterval(interval);
  }, [phase]);

  // ---------- Handlers ----------
  const startTurn = () => {
    setTurnGuessed([]);
    setTurnSkipped([]);
    setTimeLeft(TURN_SECONDS);
    setCurrentWord(nextWord());
    setPhase('playing');
  };

  const handleCorrect = () => {
    if (!currentWord || phase !== 'playing' || timeLeft <= 0) return;
    setTurnGuessed((prev) => [...prev, currentWord]);
    setScores((prev) => ({
      ...prev,
      [currentPlayer.id]: (prev[currentPlayer.id] || 0) + 1,
    }));
    setCurrentWord(nextWord());
  };

  const handleSkip = () => {
    if (!currentWord || phase !== 'playing' || timeLeft <= 0) return;
    setTurnSkipped((prev) => [...prev, currentWord]);
    setCurrentWord(nextWord());
  };

  const handleNext = () => {
    if (isLastPlayer) {
      setPhase('gameEnd');
    } else {
      setTurnIdx(turnIdx + 1);
      setPhase('ready');
    }
  };

  const handlePlayAgain = () => {
    const initial: Record<string, number> = {};
    players.forEach((p) => (initial[p.id] = 0));
    setScores(initial);
    usedWordsRef.current.clear();
    buildQueue();
    setTurnIdx(0);
    setTurnGuessed([]);
    setTurnSkipped([]);
    setCurrentWord(null);
    setTimeLeft(TURN_SECONDS);
    setPhase('ready');
  };

  const leaderboard = [...players].sort(
    (a, b) => (scores[b.id] || 0) - (scores[a.id] || 0),
  );

  // ---------- Render ----------
  return (
    <div className="screen game-screen charadas-screen">
      <div className="game-topbar">
        <button className="back-btn" onClick={onExit} aria-label="Salir">
          ← Salir
        </button>
        <span className="game-title">🎭 Charadas</span>
        <button className="back-btn" onClick={onBackToSetup} aria-label="Jugadores">
          👥
        </button>
      </div>

      {/* READY */}
      {phase === 'ready' && currentPlayer && (
        <div className="ready-view">
          <div className="ready-label">📱 Pasa el celular a</div>
          <div className="ready-player">{currentPlayer.name}</div>
          <div className="ready-hint">
            Actúa la palabra sin hablar ni hacer sonidos. ¡Que los demás la adivinen!
          </div>
          <button className="start-btn" onClick={startTurn}>
            ¡Estoy listo/a! →
          </button>
        </div>
      )}

      {/* PLAYING */}
      {phase === 'playing' && currentWord && (
        <div className="playing-view">
          <div className="playing-header">
            <div className="turn-badge">
              {currentPlayer.name}
            </div>
            <CircularTimer timeLeft={timeLeft} total={TURN_SECONDS} />
          </div>

          <div className="word-card" key={currentWord.text}>
            <div className="word-category">
              {categoryMap[currentWord.category]?.icon}{' '}
              {categoryMap[currentWord.category]?.name}
            </div>
            <div className="word-text">{currentWord.text}</div>
          </div>

          <div className="action-buttons">
            <button className="action-btn correct" onClick={handleCorrect}>
              ✓ Adivinaron
            </button>
            <button className="action-btn skip" onClick={handleSkip}>
              → Saltar
            </button>
          </div>
        </div>
      )}

      {/* TURN END */}
      {phase === 'turnEnd' && currentPlayer && (
        <div className="turn-end-view">
          <div className="turn-summary">
            <h3>
              Turno de <span className="player-name">{currentPlayer.name}</span>
            </h3>

            <div className="turn-counts">
              <span className="count good">
                ✓ {turnGuessed.length} adivinada{turnGuessed.length === 1 ? '' : 's'}
              </span>
              <span className="count bad">
                ✕ {turnSkipped.length} saltada{turnSkipped.length === 1 ? '' : 's'}
              </span>
            </div>

            {turnGuessed.length > 0 && (
              <div className="word-lists">
                <div className="word-list">
                  {turnGuessed.map((w, i) => (
                    <span key={`g-${w.text}-${i}`} className="word-chip guessed">
                      {w.text}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {turnSkipped.length > 0 && (
              <div className="word-lists">
                <div className="word-list">
                  {turnSkipped.map((w, i) => (
                    <span key={`s-${w.text}-${i}`} className="word-chip skipped">
                      {w.text}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <button className="next-btn" onClick={handleNext}>
            {isLastPlayer ? 'Ver resultados finales 🏆' : 'Siguiente jugador →'}
          </button>
        </div>
      )}

      {/* GAME END */}
      {phase === 'gameEnd' && (
        <div className="game-end-view">
          <h2 className="game-end-title">🏆 Resultados</h2>

          <div className="leaderboard">
            {leaderboard.map((p, i) => (
              <div
                key={p.id}
                className={`leaderboard-item ${i === 0 ? 'first' : ''}`}
              >
                <div className="leaderboard-rank">
                  {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}
                </div>
                <div className="leaderboard-name">{p.name}</div>
                <div className="leaderboard-score">{scores[p.id] || 0}</div>
              </div>
            ))}
          </div>

          <button className="start-btn" onClick={handlePlayAgain}>
            🔄 Jugar otra vez
          </button>
          <button className="back-btn full" onClick={onExit}>
            ← Salir al menú
          </button>
        </div>
      )}
    </div>
  );
}