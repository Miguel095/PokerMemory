import seleccionJuego from './seleccionJuego.js';
import InicioScenePoker from './InicioScenePoker.js';
import poker from './poker.js';
import MaestroPoker from './MaestroPoker.js';
import InicioSceneHalloween from './InicioSceneHalloween.js';
import Halloween from './Halloween.js';
import MaestroHalloween from './MaestroHalloween.js';
import ReglasHalloween from './ReglasHalloween.js';
import ReglasPoker from './ReglasPoker.js';

let config = {
    parent: 'Juego',
    type: Phaser.AUTO,
    width: 900,
    height: 700,
    scale: {
        autoCenter: Phaser.Scale.CENTER_HORIZONTALLY
    },
    pixelArt: false,
    backgroundColor: '#240243',
    scene: [
        seleccionJuego,
        InicioScenePoker,
        poker,
        MaestroPoker,
        InicioSceneHalloween,
        Halloween,
        MaestroHalloween,
        ReglasHalloween,
        ReglasPoker
    ]
};

new Phaser.Game(config);