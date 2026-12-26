export const MONSTRUOS_HALLOWEEN = [
    { id: 'Calabaza', imagen: 'Calabaza', vida: 5, recompensa: '1 veneno', iconos: ['☠'] },
    { id: 'Antarbol', imagen: 'Antarbol', vida: 8, recompensa: '1 granada, 1 espada doble', iconos: ['💣', '⚔'] },
    { id: 'Bruja', imagen: 'Bruja', vida: 15, recompensa: '1 dinamita, 1 punto', iconos: ['🧨', '★'] },
    { id: 'Dracula', imagen: 'Dracula', vida: 10, recompensa: '1 hielo, 1 espada doble', iconos: ['❄', '⚔'] },
    { id: 'Demonio', imagen: 'Demonio', vida: 5, recompensa: '1 granada', iconos: ['💣'] },
    { id: 'Momia', imagen: 'Momia', vida: 7, recompensa: '1 granada, 1 veneno', iconos: ['💣', '☠'] },
    { id: 'Zombie', imagen: 'Zombie', vida: 9, recompensa: '1 dinamita, 1 espada doble', iconos: ['🧨', '⚔'] },
    { id: 'Alien', imagen: 'Alien', vida: 13, recompensa: '1 hielo, 1 granada', iconos: ['❄', '💣'] },
    { id: 'Gargola', imagen: 'Gargola', vida: 9, recompensa: '1 granada', iconos: ['💣'] },
    { id: 'Payaso', imagen: 'Payaso', vida: 12, recompensa: '2 granadas', iconos: ['💣', '💣'] },
    { id: 'Oni', imagen: 'Oni', vida: 18, recompensa: '1 granada, 1 punto', iconos: ['💣', '★'] },
    { id: 'Medusa', imagen: 'Medusa', vida: 15, recompensa: '1 punto', iconos: ['★'] },
    { id: 'Parca', imagen: 'Parca', vida: 20, recompensa: '2 puntos', iconos: ['★', '★'] }
];
//Es mi codigo y si quiero poner "dano" lo pongo
export const ARMAS_HALLOWEEN = {
    daga: { nombre: 'Daga (infinita)', dano: 3, objetivos: 1 }, 
    granada: { nombre: 'Granada', dano: 6, objetivos: 1 },
    espada_doble: { nombre: 'Espada doble', dano: 4, objetivos: 1 },     
    veneno: { nombre: 'Veneno', dano: 1, objetivos: 1 }, 
    hielo: { nombre: 'Hielo', dano: 3, objetivos: 1 }, 
    dinamita: { nombre: 'Dinamita', dano: 10, objetivos: 1 } 
};