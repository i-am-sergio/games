import { useEffect, useRef, useState } from 'react';
import { Player } from '../types';
import { questions, Question } from '../games/quePreferis/questions';

interface Props {
  players: Player[];
  onExit: () => void;
  onBackToSetup: () => void;
}

type Phase = 'roll' | 'choose' | 'reveal';

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

const REACTIONS = [
  '¡Vaya elección! 😅',
  '¡Sin duda alguna! 🔥',
  '¡Eso es muy tú! 😂',
  '¿En serio? 🤔',
  '¡Respetable! 👏',
  '¡Qué valiente! 🦁',
  '¡Interesante! 🧐',
  '¡No lo esperaba! 😲',
];

export default function QuePreferisGame({ players, onExit, onBackToSetup }: Props) {
  const [phase, setPhase] = useState<Phase>('roll');
  const [displayName, setDisplayName] = useState('');
  const [currentPlayer, setCurrentPlayer] = useState<Player | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [chosen, setChosen] = useState<'a' | 'b' | null>(null);
  const [reaction, setReaction] = useState('');
  const [playedIds, setPlayedIds] = useState<Set<string>>(new Set());
  const [usedQuestionIds, setUsedQuestionIds] = useState<Set<number>>(new Set());

  const startedRef = useRef(false);

  const startTurn = () => {
    // Elegir jugador que no haya participado en esta ronda
    let pool = players.filter((p) => !playedIds.has(p.id));
    let nextPlayed: Set<string>;
    if (pool.length === 0) {
      pool = players;
      nextPlayed = new Set();
    } else {
      nextPlayed = new Set(playedIds);
    }
    const player = pickRandom(pool);
    nextPlayed.add(player.id);

    // Elegir pregunta no usada todavía
    let qPool = questions.filter((q) => !usedQuestionIds.has(q.id));
    let nextUsed: Set<number>;
    if (qPool.length === 0) {
      qPool = questions;
      nextUsed = new Set();
    } else {
      nextUsed = new Set(usedQuestionIds);
    }
    const question = pickRandom(qPool);
    nextUsed.add(question.id);

    setPlayedIds(nextPlayed);
    setUsedQuestionIds(nextUsed);
    setCurrentPlayer(player);
    setCurrentQuestion(question);
    setChosen(null);
    setPhase('roll');
  };

  // Arranque inicial (guard para StrictMode)
  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    startTurn();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Animación de "sorteo" de jugador
  useEffect(() => {
    if (phase !== 'roll' || !currentPlayer) return;

    let count = 0;
    let timeoutId: number | undefined;

    const id = window.setInterval(() => {
      const random = pickRandom(players);
      setDisplayName(random.name);
      count++;
      if (count >= 12) {
        window.clearInterval(id);
        setDisplayName(currentPlayer.name);
        timeoutId = window.setTimeout(() => setPhase('choose'), 300);
      }
    }, 75);

    return () => {
      window.clearInterval(id);
      if (timeoutId) window.clearTimeout(timeoutId);
    };
  }, [phase, currentPlayer, players]);

  const choose = (opt: 'a' | 'b') => {
    setChosen(opt);
    setReaction(pickRandom(REACTIONS));
    setPhase('reveal');
  };

  return (
    <div className="screen game-screen">
      <div className="game-topbar">
        <button className="back-btn" onClick={onExit}>← Salir</button>
        <span className="game-title">🤔 ¿Qué prefieres?</span>
        <button className="back-btn" onClick={onBackToSetup}>👥</button>
      </div>

      {phase === 'roll' && (
        <div className="roll-view">
          <span className="roll-label">🎲 Sorteando turno…</span>
          <div className="roll-name">{displayName || '…'}</div>
          <span className="roll-hint">La suerte decide quién responde</span>
        </div>
      )}

      {phase === 'choose' && currentPlayer && currentQuestion && (
        <div className="choose-view">
          <div className="turn-badge">Le toca a {currentPlayer.name}</div>

          <div className="question-card">
            <div className="prompt">¿Qué prefieres?</div>
            <h3>Elige una de las dos opciones</h3>
          </div>

          <div className="options-grid">
            <button className="option-btn a" onClick={() => choose('a')}>
              <span className="letter-tag">Opción A</span>
              <span className="text">{currentQuestion.a}</span>
            </button>
            <button className="option-btn b" onClick={() => choose('b')}>
              <span className="letter-tag">Opción B</span>
              <span className="text">{currentQuestion.b}</span>
            </button>
          </div>
        </div>
      )}

      {phase === 'reveal' && currentPlayer && currentQuestion && chosen && (
        <div className="reveal-view">
          <div className="reveal-card">
            <div className="who">
              <strong>{currentPlayer.name}</strong> eligió:
            </div>
            <div className="chosen-tag">
              {chosen === 'a' ? 'Opción A' : 'Opción B'}
            </div>
            <div className="choice">
              {chosen === 'a' ? currentQuestion.a : currentQuestion.b}
            </div>
            <div className="reaction">{reaction}</div>
          </div>

          <button className="next-btn" onClick={startTurn}>
            Siguiente jugador →
          </button>
        </div>
      )}
    </div>
  );
}