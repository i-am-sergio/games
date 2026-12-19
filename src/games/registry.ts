export interface GameMeta {
  id: string;
  title: string;
  icon: string;
  description: string;
  available: boolean;
  color: string;
}

export const GAMES: GameMeta[] = [
  {
    id: 'que-preferis',
    title: '¿Qué prefieres?',
    icon: '🤔',
    description: 'Elige entre dos opciones imposibles',
    available: true,
    color: '#ff8c42',
  },
  {
    id: 'impostor',
    title: 'Impostor',
    icon: '🕵️',
    description: 'Descubre quién miente',
    available: false,
    color: '#5b2e9d',
  },
  {
    id: 'charadas',
    title: 'Charadas',
    icon: '🎭',
    description: 'Actúa y adivina',
    available: true,
    color: '#ff4d8d',
  },
  {
    id: 'stop',
    title: 'Stop',
    icon: '🔤',
    description: 'El clásico de palabras',
    available: false,
    color: '#3fb950',
  },
];