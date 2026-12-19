import { GAMES } from '../games/registry';

interface Props {
  onSelect: (gameId: string) => void;
}

export default function MainMenu({ onSelect }: Props) {
  return (
    <div className="screen menu-screen">
      <header className="menu-header">
        <h1>🎉 Juegos de Fiesta</h1>
        <p>Juega con tus amigos desde el mismo dispositivo</p>
      </header>

      <div className="games-grid">
        {GAMES.map((g) => (
          <button
            key={g.id}
            className={`game-card ${!g.available ? 'disabled' : ''}`}
            disabled={!g.available}
            onClick={() => g.available && onSelect(g.id)}
            style={{ ['--card-accent' as string]: g.color }}
          >
            <span className="game-icon">{g.icon}</span>
            <h2>{g.title}</h2>
            <p>{g.description}</p>
            {!g.available && <span className="badge">Próximamente</span>}
          </button>
        ))}
      </div>
    </div>
  );
}