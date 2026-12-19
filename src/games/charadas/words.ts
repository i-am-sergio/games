export interface CharadaWord {
  text: string;
  category: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
}

export const categories: Category[] = [
  { id: 'peliculas',   name: 'Películas',   icon: '🎬' },
  { id: 'acciones',    name: 'Acciones',    icon: '🏃' },
  { id: 'animales',    name: 'Animales',    icon: '🦁' },
  { id: 'personajes',  name: 'Personajes',  icon: '🦸' },
  { id: 'objetos',     name: 'Objetos',     icon: '📦' },
  { id: 'profesiones', name: 'Profesiones', icon: '👷' },
];

export const words: CharadaWord[] = [
  // Películas
  { text: 'Titanic', category: 'peliculas' },
  { text: 'El Rey León', category: 'peliculas' },
  { text: 'Harry Potter', category: 'peliculas' },
  { text: 'Jurassic Park', category: 'peliculas' },
  { text: 'Star Wars', category: 'peliculas' },
  { text: 'Avatar', category: 'peliculas' },
  { text: 'El Padrino', category: 'peliculas' },
  { text: 'Spider-Man', category: 'peliculas' },
  { text: 'Matrix', category: 'peliculas' },
  { text: 'Barbie', category: 'peliculas' },
  { text: 'Frozen', category: 'peliculas' },
  { text: 'Toy Story', category: 'peliculas' },
  { text: 'Los Increíbles', category: 'peliculas' },
  { text: 'Piratas del Caribe', category: 'peliculas' },
  { text: 'Coco', category: 'peliculas' },

  // Acciones
  { text: 'Cepillarse los dientes', category: 'acciones' },
  { text: 'Manejar un auto', category: 'acciones' },
  { text: 'Boxear', category: 'acciones' },
  { text: 'Cocinar', category: 'acciones' },
  { text: 'Bailar salsa', category: 'acciones' },
  { text: 'Dormir', category: 'acciones' },
  { text: 'Nadar', category: 'acciones' },
  { text: 'Correr', category: 'acciones' },
  { text: 'Saltar la cuerda', category: 'acciones' },
  { text: 'Hacer yoga', category: 'acciones' },
  { text: 'Esquiar', category: 'acciones' },
  { text: 'Volar un avión', category: 'acciones' },
  { text: 'Lavar la ropa', category: 'acciones' },
  { text: 'Jugar fútbol', category: 'acciones' },
  { text: 'Tomar café', category: 'acciones' },

  // Animales
  { text: 'Elefante', category: 'animales' },
  { text: 'Pingüino', category: 'animales' },
  { text: 'Serpiente', category: 'animales' },
  { text: 'Mono', category: 'animales' },
  { text: 'León', category: 'animales' },
  { text: 'Canguro', category: 'animales' },
  { text: 'Flamenco', category: 'animales' },
  { text: 'Cocodrilo', category: 'animales' },
  { text: 'Avestruz', category: 'animales' },
  { text: 'Murciélago', category: 'animales' },
  { text: 'Pulpo', category: 'animales' },
  { text: 'Araña', category: 'animales' },
  { text: 'Caballo', category: 'animales' },
  { text: 'Tortuga', category: 'animales' },
  { text: 'Gato', category: 'animales' },

  // Personajes
  { text: 'Superman', category: 'personajes' },
  { text: 'Batman', category: 'personajes' },
  { text: 'Mario Bros', category: 'personajes' },
  { text: 'Sherlock Holmes', category: 'personajes' },
  { text: 'Drácula', category: 'personajes' },
  { text: 'Santa Claus', category: 'personajes' },
  { text: 'Iron Man', category: 'personajes' },
  { text: 'Hulk', category: 'personajes' },
  { text: 'Mickey Mouse', category: 'personajes' },
  { text: 'Pikachu', category: 'personajes' },
  { text: 'Bob Esponja', category: 'personajes' },
  { text: 'El Hombre Araña', category: 'personajes' },
  { text: 'Shrek', category: 'personajes' },
  { text: 'Darth Vader', category: 'personajes' },
  { text: 'Jack Sparrow', category: 'personajes' },

  // Objetos
  { text: 'Cepillo de dientes', category: 'objetos' },
  { text: 'Microondas', category: 'objetos' },
  { text: 'Paraguas', category: 'objetos' },
  { text: 'Guitarra', category: 'objetos' },
  { text: 'Bicicleta', category: 'objetos' },
  { text: 'Reloj de arena', category: 'objetos' },
  { text: 'Escoba', category: 'objetos' },
  { text: 'Teléfono', category: 'objetos' },
  { text: 'Computadora', category: 'objetos' },
  { text: 'Lámpara', category: 'objetos' },
  { text: 'Tijeras', category: 'objetos' },
  { text: 'Martillo', category: 'objetos' },
  { text: 'Cámara de fotos', category: 'objetos' },
  { text: 'Ventilador', category: 'objetos' },
  { text: 'Aspiradora', category: 'objetos' },

  // Profesiones
  { text: 'Bombero', category: 'profesiones' },
  { text: 'Doctor', category: 'profesiones' },
  { text: 'Policía', category: 'profesiones' },
  { text: 'Cocinero', category: 'profesiones' },
  { text: 'Peluquero', category: 'profesiones' },
  { text: 'Profesor', category: 'profesiones' },
  { text: 'Cantante', category: 'profesiones' },
  { text: 'Piloto', category: 'profesiones' },
  { text: 'Cartero', category: 'profesiones' },
  { text: 'Astronauta', category: 'profesiones' },
  { text: 'Mago', category: 'profesiones' },
  { text: 'Payaso', category: 'profesiones' },
  { text: 'Detective', category: 'profesiones' },
  { text: 'Fotógrafo', category: 'profesiones' },
  { text: 'Músico', category: 'profesiones' },
];