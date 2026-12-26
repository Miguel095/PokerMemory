import seleccionJuego from './seleccionJuego.js';
import InicioScenePoker from './InicioScenePoker.js';
import poker from './poker.js';
import MaestroPoker from './MaestroPoker.js';
import InicioSceneHalloween from './InicioSceneHalloween.js';
import Halloween from './Halloween.js';
import MaestroHalloween from './MaestroHalloween.js';
import ReglasHalloween from './ReglasHalloween.js';
import ReglasPoker from './ReglasPoker.js';
import Mancala from './Mancala.js';
import MaestroMancala from './MaestroMancala.js';
import InicioSceneMancala from './InicioSceneMancala.js';
import ReglasMancala from './ReglasMancala.js';

let config = {
    parent: 'Juego',
    type: Phaser.AUTO,
    width: 900,
    height: 700,
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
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
        ReglasPoker,
        Mancala,
        MaestroMancala,
        InicioSceneMancala,
        ReglasMancala
    ]
};
const game = new Phaser.Game(config);

window.addEventListener('keydown', (e) => {
    if (e.key === 'q' || e.key === 'Q') {
        if (game.scale.isFullscreen) {
            game.scale.stopFullscreen();
        } else {
            game.scale.startFullscreen();
        }
    }
});