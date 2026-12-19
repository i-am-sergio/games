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
    id: 'mas-probable',
    title: 'Quién es más probable',
    icon: '🎯',
    description: 'Vota quién es más probable que…',
    available: true,
    color: '#3fb950',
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
    title: 'STOP',
    icon: '🔤',
    description: 'Palabras por letra, el clásico',
    available: true,
    color: '#5b8cff',
  },
];