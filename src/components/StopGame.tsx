import { useEffect, useRef, useState } from 'react';
import { Player } from '../types';
import { LETTERS, CATEGORIES, TOTAL_ROUNDS, WRITING_TIME } from '../games/stop/data';

interface Props {
  players: Player[];
  onExit: () => void;
  onBackToSetup: () => void;
}

type Phase = 'writing' | 'reveal' | 'gameEnd';

interface AnswerEntry {
  playerId: string;
  answer: string;
  points: number;
  valid: boolean;
}

export default function StopGame({ players, onExit, onBackToSetup }: Props) {
  const [phase, setPhase] = useState<Phase>('writing');
  const [round, setRound] = useState(1);
  const [letter, setLetter] = useState('A');
  const [playerIdx, setPlayerIdx] = useState(0);
  const [currentAnswers, setCurrentAnswers] = useState<Record<string, string>>({});
  const [allAnswers, setAllAnswers] = useState<Record<string, Record<string, string>>>({});
  const [categoryScores, setCategoryScores] = useState<Record<string, AnswerEntry[]>>({});
  const [roundScores, setRoundScores] = useState<Record<string, number>>({});
  const [scores, setScores] = useState<Record<string, number>>({});
  const [timeLeft, setTimeLeft] = useState(WRITING_TIME);
  const [turnKey, setTurnKey] = useState(0);
  const [usedLetters, setUsedLetters] = useState<Set<string>>(new Set());
  const startedRef = useRef(false);

  const currentPlayer = players[playerIdx];

  // ---------- Helpers ----------
  const pickLetter = (used: Set<string>): { letter: string; used: Set<string> } => {
    let available = LETTERS.filter((l) => !used.has(l));
    const nextUsed = new Set(used);
    if (available.length === 0) {
      available = [...LETTERS];
      nextUsed.clear();
    }
    const picked = available[Math.floor(Math.random() * available.length)];
    nextUsed.add(picked);
    return { letter: picked, used: nextUsed };
  };

  // ---------- Init ----------
  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    const initial: Record<string, number> = {};
    players.forEach((p) => (initial[p.id] = 0));
    setScores(initial);

    const { letter: l, used } = pickLetter(new Set());
    setLetter(l);
    setUsedLetters(used);
    setPlayerIdx(0);
    setCurrentAnswers({});
    setAllAnswers({});
    setTimeLeft(WRITING_TIME);
    setTurnKey(0);
    setPhase('writing');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------- Timer por jugador ----------
  useEffect(() => {
    if (phase !== 'writing') return;
    const start = Date.now();
    const interval = window.setInterval(() => {
      const remaining = Math.max(0, WRITING_TIME - (Date.now() - start) / 1000);
      setTimeLeft(remaining);
      if (remaining <= 0) {
        window.clearInterval(interval);
        submitTurn();
      }
    }, 100);
    return () => window.clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, turnKey]);

  const handleAnswerChange = (cat: string, value: string) => {
    setCurrentAnswers((prev) => ({ ...prev, [cat]: value }));
  };

  const submitTurn = () => {
    const newAll = { ...allAnswers, [currentPlayer.id]: currentAnswers };
    setAllAnswers(newAll);

    if (playerIdx + 1 < players.length) {
      setPlayerIdx(playerIdx + 1);
      setCurrentAnswers({});
      setTimeLeft(WRITING_TIME);
      setTurnKey((k) => k + 1);
    } else {
      scoreRound(newAll);
      setPhase('reveal');
    }
  };

  // ---------- Scoring ----------
  const scoreRound = (answers: Record<string, Record<string, string>>) => {
    const letterLower = letter.toLowerCase();
    const result: Record<string, AnswerEntry[]> = {};
    const roundPoints: Record<string, number> = {};
    players.forEach((p) => (roundPoints[p.id] = 0));

    for (const category of CATEGORIES) {
      const entries = players.map((p) => ({
        playerId: p.id,
        answer: (answers[p.id]?.[category] || '').trim(),
      }));

      const counts: Record<string, number> = {};
      entries.forEach((e) => {
        const key = e.answer.toLowerCase();
        if (e.answer.length > 0 && e.answer.toLowerCase().startsWith(letterLower)) {
          counts[key] = (counts[key] || 0) + 1;
        }
      });

      result[category] = entries.map((e) => {
        const key = e.answer.toLowerCase();
        const isValid =
          e.answer.length > 0 && e.answer.toLowerCase().startsWith(letterLower);
        const count = counts[key] || 0;
        const points = isValid ? (count === 1 ? 10 : 5) : 0;
        roundPoints[e.playerId] += points;
        return { playerId: e.playerId, answer: e.answer, points, valid: isValid };
      });
    }

    setCategoryScores(result);
    setRoundScores(roundPoints);
    setScores((prev) => {
      const updated = { ...prev };
      players.forEach((p) => {
        updated[p.id] = (updated[p.id] || 0) + roundPoints[p.id];
      });
      return updated;
    });
  };

  const nextRound = () => {
    if (round >= TOTAL_ROUNDS) {
      setPhase('gameEnd');
      return;
    }
    const { letter: l, used } = pickLetter(usedLetters);
    setLetter(l);
    setUsedLetters(used);
    setRound(round + 1);
    setPlayerIdx(0);
    setCurrentAnswers({});
    setAllAnswers({});
    setCategoryScores({});
    setRoundScores({});
    setTimeLeft(WRITING_TIME);
    setTurnKey((k) => k + 1);
    setPhase('writing');
  };

  const playAgain = () => {
    const initial: Record<string, number> = {};
    players.forEach((p) => (initial[p.id] = 0));
    setScores(initial);
    setRound(1);
    const { letter: l, used } = pickLetter(new Set());
    setLetter(l);
    setUsedLetters(used);
    setPlayerIdx(0);
    setCurrentAnswers({});
    setAllAnswers({});
    setCategoryScores({});
    setRoundScores({});
    setTimeLeft(WRITING_TIME);
    setTurnKey((k) => k + 1);
    setPhase('writing');
  };

  const playerName = (id: string) => players.find((p) => p.id === id)?.name ?? '?';
  const leaderboard = [...players].sort(
    (a, b) => (scores[b.id] || 0) - (scores[a.id] || 0),
  );

  // ---------- Render ----------
  return (
    <div className="screen game-screen stop-screen">
      <div className="game-topbar">
        <button className="back-btn" onClick={onExit}>← Salir</button>
        <span className="game-title">🔤 STOP</span>
        <button className="back-btn" onClick={onBackToSetup}>👥</button>
      </div>

      {/* WRITING */}
      {phase === 'writing' && currentPlayer && (
        <div className="stop-writing">
          <div className="stop-header">
            <div className="stop-letter-badge">
              Letra <strong>{letter}</strong>
            </div>
            <div className="stop-round">
              Ronda {round}/{TOTAL_ROUNDS}
            </div>
          </div>

          <div className="stop-turn">Turno de <strong>{currentPlayer.name}</strong></div>

          <div className="stop-timer-bar">
            <div
              className={`stop-timer-fill ${timeLeft <= 10 ? 'urgent' : ''}`}
              style={{ width: `${(timeLeft / WRITING_TIME) * 100}%` }}
            />
          </div>
          <div className="stop-time-text">{Math.ceil(timeLeft)}s</div>

          <div className="stop-inputs">
            {CATEGORIES.map((cat) => (
              <label key={cat} className="stop-input-row">
                <span className="stop-input-label">{cat}</span>
                <input
                  type="text"
                  className="stop-input"
                  value={currentAnswers[cat] || ''}
                  onChange={(e) => handleAnswerChange(cat, e.target.value)}
                  placeholder={`${cat} con ${letter}…`}
                  autoComplete="off"
                  autoCapitalize="off"
                  spellCheck={false}
                />
              </label>
            ))}
          </div>

          <button className="start-btn stop-submit" onClick={submitTurn}>
            ✓ Terminé
          </button>
        </div>
      )}

      {/* REVEAL */}
      {phase === 'reveal' && (
        <div className="stop-reveal">
          <h2 className="stop-reveal-title">
            Ronda {round} · Letra <span className="stop-letter-highlight">{letter}</span>
          </h2>

          <div className="stop-reveal-scroll">
            {CATEGORIES.map((cat) => (
              <div key={cat} className="stop-reveal-category">
                <div className="stop-reveal-cat-name">{cat}</div>
                <div className="stop-reveal-answers">
                  {categoryScores[cat]?.map((entry) => (
                    <div
                      key={entry.playerId}
                      className={`stop-reveal-answer ${entry.valid ? 'valid' : 'invalid'}`}
                    >
                      <span className="stop-reveal-player">{playerName(entry.playerId)}</span>
                      <span className="stop-reveal-text">
                        {entry.answer || '—'}
                      </span>
                      <span className="stop-reveal-pts">+{entry.points}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="stop-round-scores">
            {[...players]
              .sort((a, b) => (roundScores[b.id] || 0) - (roundScores[a.id] || 0))
              .map((p) => (
                <div key={p.id} className="stop-round-score-chip">
                  <span>{p.name}</span>
                  <span className="pts">+{roundScores[p.id] || 0}</span>
                </div>
              ))}
          </div>

          <button className="start-btn" onClick={nextRound}>
            {round < TOTAL_ROUNDS ? 'Siguiente ronda →' : 'Ver resultados finales 🏆'}
          </button>
        </div>
      )}

      {/* GAME END */}
      {phase === 'gameEnd' && (
        <div className="game-end-view">
          <h2 className="game-end-title">🏆 Resultados finales</h2>
          <div className="leaderboard">
            {leaderboard.map((p, i) => (
              <div key={p.id} className={`leaderboard-item ${i === 0 ? 'first' : ''}`}>
                <div className="leaderboard-rank">
                  {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}
                </div>
                <div className="leaderboard-name">{p.name}</div>
                <div className="leaderboard-score">{scores[p.id] || 0}</div>
              </div>
            ))}
          </div>
          <button className="start-btn" onClick={playAgain}>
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