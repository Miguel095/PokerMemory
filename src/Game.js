import InicioScene from './InicioScenePoker.js';
import poker from './poker.js';
import MaestroScene from './MaestroScene.js';
import seleccionJuego from './seleccionJuego.js';
import InicioScenePoker from './InicioScenePoker.js';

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
    scene: [seleccionJuego, InicioScenePoker, poker, MaestroScene]
};

new Phaser.Game(config);