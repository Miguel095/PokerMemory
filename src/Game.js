import poker from './scenes/poker.js';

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
    scene: [poker],

    physics: {
        default: 'arcade', // elegir motor
        arcade: { // propiedades del motor
            gravity: { y: 300 },
            debug: false // true para ver info
        }
    },
};

new Phaser.Game(config);