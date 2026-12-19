import { useEffect, useRef, useState } from 'react';
import { Player } from '../types';

interface Props {
  gameTitle: string;
  gameIcon: string;
  onBack: () => void;
  onStart: (players: Player[]) => void;
}

const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

export default function PlayerSetup({ gameTitle, gameIcon, onBack, onStart }: Props) {
  const [name, setName] = useState('');
  const [players, setPlayers] = useState<Player[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const addPlayer = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    if (players.length >= 12) return;
    setPlayers([...players, { id: uid(), name: trimmed }]);
    setName('');
    inputRef.current?.focus();
  };

  const removePlayer = (id: string) => {
    setPlayers(players.filter((p) => p.id !== id));
  };

  const canStart = players.length >= 2;

  return (
    <div className="screen setup-screen">
      <div className="setup-header">
        <button className="back-btn" onClick={onBack}>← Menú</button>
        <h2>{gameIcon} {gameTitle}</h2>
      </div>

      <div className="setup-card">
        <div className="add-row">
          <input
            ref={inputRef}
            className="text-input"
            placeholder="Nombre del jugador…"
            value={name}
            maxLength={16}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') addPlayer();
            }}
          />
          <button
            className="add-btn"
            onClick={addPlayer}
            disabled={!name.trim() || players.length >= 12}
          >
            Añadir
          </button>
        </div>

        {players.length === 0 ? (
          <div className="empty-hint">
            Añade al menos 2 jugadores para empezar
          </div>
        ) : (
          <ul className="players-list">
            {players.map((p, i) => (
              <li key={p.id} className="player-row">
                <span className="num">{i + 1}</span>
                <span className="name">{p.name}</span>
                <button
                  className="remove"
                  onClick={() => removePlayer(p.id)}
                  aria-label="Eliminar"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}

        <button
          className="start-btn"
          disabled={!canStart}
          onClick={() => onStart(players)}
        >
          ¡Empezar juego!
        </button>
        <div className="count-hint">
          {players.length} / 12 jugadores
        </div>
      </div>
    </div>
  );
}