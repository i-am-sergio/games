import { useEffect, useRef, useState } from 'react';
import { Player } from '../types';
import { statements, TOTAL_ROUNDS } from '../games/masProbable/statements';

interface Props {
  players: Player[];
  onExit: () => void;
  onBackToSetup: () => void;
}

type Phase = 'voting' | 'results' | 'gameEnd';

export default function MasProbableGame({ players, onExit, onBackToSetup }: Props) {
  const [phase, setPhase] = useState<Phase>('voting');
  const [round, setRound] = useState(1);
  const [statement, setStatement] = useState('');
  const [voterIdx, setVoterIdx] = useState(0);
  const [isVoting, setIsVoting] = useState(false);
  const [votes, setVotes] = useState<Record<string, string>>({});
  const [roundCounts, setRoundCounts] = useState<Record<string, number>>({});
  const [scores, setScores] = useState<Record<string, number>>({});
  const [usedStatements, setUsedStatements] = useState<Set<number>>(new Set());
  const startedRef = useRef(false);

  const currentVoter = players[voterIdx];

  // ---------- Helpers ----------
  const pickStatement = (used: Set<number>): { text: string; used: Set<number> } => {
    let available = statements
      .map((_, i) => i)
      .filter((i) => !used.has(i));
    const nextUsed = new Set(used);
    if (available.length === 0) {
      available = statements.map((_, i) => i);
      nextUsed.clear();
    }
    const idx = available[Math.floor(Math.random() * available.length)];
    nextUsed.add(idx);
    return { text: statements[idx], used: nextUsed };
  };

  // ---------- Init ----------
  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    const initial: Record<string, number> = {};
    players.forEach((p) => (initial[p.id] = 0));
    setScores(initial);

    const { text, used } = pickStatement(new Set());
    setStatement(text);
    setUsedStatements(used);
    setVoterIdx(0);
    setIsVoting(false);
    setVotes({});
    setRoundCounts({});
    setPhase('voting');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------- Handlers ----------
  const handleVote = (votedForId: string) => {
    const newVotes = { ...votes, [currentVoter.id]: votedForId };
    setVotes(newVotes);

    if (voterIdx + 1 < players.length) {
      setVoterIdx(voterIdx + 1);
      setIsVoting(false);
    } else {
      // Todos votaron → calcular resultados
      const counts: Record<string, number> = {};
      players.forEach((p) => (counts[p.id] = 0));
      Object.values(newVotes).forEach((id) => {
        counts[id] = (counts[id] || 0) + 1;
      });
      setRoundCounts(counts);
      setScores((prev) => {
        const updated = { ...prev };
        players.forEach((p) => {
          updated[p.id] = (updated[p.id] || 0) + (counts[p.id] || 0);
        });
        return updated;
      });
      setPhase('results');
    }
  };

  const nextRound = () => {
    if (round >= TOTAL_ROUNDS) {
      setPhase('gameEnd');
      return;
    }
    const { text, used } = pickStatement(usedStatements);
    setStatement(text);
    setUsedStatements(used);
    setRound(round + 1);
    setVoterIdx(0);
    setIsVoting(false);
    setVotes({});
    setRoundCounts({});
    setPhase('voting');
  };

  const playAgain = () => {
    const initial: Record<string, number> = {};
    players.forEach((p) => (initial[p.id] = 0));
    setScores(initial);
    setRound(1);
    const { text, used } = pickStatement(new Set());
    setStatement(text);
    setUsedStatements(used);
    setVoterIdx(0);
    setIsVoting(false);
    setVotes({});
    setRoundCounts({});
    setPhase('voting');
  };

  const leaderboard = [...players].sort(
    (a, b) => (scores[b.id] || 0) - (scores[a.id] || 0),
  );

  // ---------- Render ----------
  return (
    <div className="screen game-screen mp-screen">
      <div className="game-topbar">
        <button className="back-btn" onClick={onExit}>← Salir</button>
        <span className="game-title">🎯 Quién es más probable</span>
        <button className="back-btn" onClick={onBackToSetup}>👥</button>
      </div>

      {/* VOTING - PASS SCREEN */}
      {phase === 'voting' && !isVoting && currentVoter && (
        <div className="ready-view">
          <div className="mp-round-chip">Ronda {round}/{TOTAL_ROUNDS}</div>
          <div className="ready-label">📱 Pasa el celular a</div>
          <div className="ready-player">{currentVoter.name}</div>
          <div className="ready-hint">
            Vota en secreto. Los demás no deben ver tu elección.
          </div>
          <button className="start-btn" onClick={() => setIsVoting(true)}>
            Soy {currentVoter.name} →
          </button>
        </div>
      )}

      {/* VOTING - VOTE SCREEN */}
      {phase === 'voting' && isVoting && currentVoter && (
        <div className="mp-vote-view">
          <div className="mp-statement">{statement}</div>
          <div className="mp-prompt">
            Tu voto, <strong>{currentVoter.name}</strong>:
          </div>
          <div className="mp-options">
            {players
              .filter((p) => p.id !== currentVoter.id)
              .map((p) => (
                <button
                  key={p.id}
                  className="mp-option-btn"
                  onClick={() => handleVote(p.id)}
                >
                  {p.name}
                </button>
              ))}
          </div>
        </div>
      )}

      {/* RESULTS */}
      {phase === 'results' && (
        <div className="mp-results-view">
          <div className="mp-round-chip">Ronda {round}/{TOTAL_ROUNDS}</div>
          <div className="mp-results-statement">{statement}</div>

          <div className="mp-vote-bars">
            {[...players]
              .sort((a, b) => (roundCounts[b.id] || 0) - (roundCounts[a.id] || 0))
              .map((p) => {
                const count = roundCounts[p.id] || 0;
                const pct = players.length > 1
                  ? (count / Math.max(1, players.length - 1)) * 100
                  : 0;
                const isWinner =
                  count > 0 &&
                  count === Math.max(...players.map((x) => roundCounts[x.id] || 0));
                return (
                  <div
                    key={p.id}
                    className={`mp-vote-row ${isWinner ? 'winner' : ''}`}
                  >
                    <div className="mp-vote-name">
                      {isWinner && '👑 '}
                      {p.name}
                    </div>
                    <div className="mp-vote-bar">
                      <div
                        className="mp-vote-fill"
                        style={{ width: `${Math.min(100, pct)}%` }}
                      />
                    </div>
                    <div className="mp-vote-count">{count}</div>
                  </div>
                );
              })}
          </div>

          <button className="start-btn" onClick={nextRound}>
            {round < TOTAL_ROUNDS ? 'Siguiente ronda →' : 'Ver resultados 🏆'}
          </button>
        </div>
      )}

      {/* GAME END */}
      {phase === 'gameEnd' && (
        <div className="game-end-view">
          <h2 className="game-end-title">🏆 Más votados</h2>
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