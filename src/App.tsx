import { useState } from 'react';
import MainMenu from './components/MainMenu';
import PlayerSetup from './components/PlayerSetup';
import QuePreferisGame from './components/QuePreferisGame';
import CharadasGame from './components/CharadasGame';
import MasProbableGame from './components/MasProbableGame';
import StopGame from './components/StopGame';
import { GAMES } from './games/registry';
import { Player } from './types';

type Screen =
  | { name: 'menu' }
  | { name: 'setup'; gameId: string }
  | { name: 'game'; gameId: string; players: Player[] };

export default function App() {
  const [screen, setScreen] = useState<Screen>({ name: 'menu' });

  if (screen.name === 'menu') {
    return <MainMenu onSelect={(gameId) => setScreen({ name: 'setup', gameId })} />;
  }

  const gameMeta = GAMES.find((g) => g.id === screen.gameId);

  if (screen.name === 'setup') {
    return (
      <PlayerSetup
        gameTitle={gameMeta?.title ?? ''}
        gameIcon={gameMeta?.icon ?? '🎮'}
        onBack={() => setScreen({ name: 'menu' })}
        onStart={(players) =>
          setScreen({ name: 'game', gameId: screen.gameId, players })
        }
      />
    );
  }

  const exit = () => setScreen({ name: 'menu' });
  const backToSetup = () => setScreen({ name: 'setup', gameId: screen.gameId });

  switch (screen.gameId) {
    case 'que-preferis':
      return (
        <QuePreferisGame
          players={screen.players}
          onExit={exit}
          onBackToSetup={backToSetup}
        />
      );
    case 'charadas':
      return (
        <CharadasGame
          players={screen.players}
          onExit={exit}
          onBackToSetup={backToSetup}
        />
      );
    case 'mas-probable':
      return (
        <MasProbableGame
          players={screen.players}
          onExit={exit}
          onBackToSetup={backToSetup}
        />
      );
    case 'stop':
      return (
        <StopGame
          players={screen.players}
          onExit={exit}
          onBackToSetup={backToSetup}
        />
      );
    default:
      return (
        <div className="screen">
          <h2>Juego no disponible</h2>
          <button className="back-btn" onClick={exit}>← Volver</button>
        </div>
      );
  }
}