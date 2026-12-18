import Client from './Client.js';

export default class InicioSceneHalloween extends Phaser.Scene {

    constructor() {
        super({ key: 'InicioSceneHalloween' });
    }

    create() {
        const centerX = this.scale.width / 2;
        const centerY = this.scale.height / 2;

        // La conexión Socket.IO 
        if (!this.registry.get('client')) {
            this.registry.set('client', new Client());
        }
        const client = this.registry.get('client');

        // Título
        this.add.text(centerX, 140, 'MONSTRUO DE HALLOWEEN', {
            font: 'bold 46px Arial',
            color: '#ffd700'
        }).setOrigin(0.5);

        this.add.text(centerX, 200, 'Selecciona el modo de este dispositivo:', {
            font: '22px Arial',
            color: '#ffffff'
        }).setOrigin(0.5);

        // BOTÓN ESPECTADOR
        this.crearBoton(centerX, centerY + 10, 340, 75, 0x1a759f, 'MODO ESPECTADOR', () => {
            client.registrarRol('espectador');
            this.scene.start('Halloween');
        });

        // BOTÓN MAESTRO
        this.crearBoton(centerX, centerY + 115, 340, 75, 0x3b096b, 'MODO MAESTRO', () => {
            client.registrarRol('maestro');
            this.scene.start('MaestroHalloween');
        });
        // BOTÓN REGLAS
        this.crearBoton(centerX, centerY + 220, 340, 68, 0x2a9d8f, 'REGLAS', () => {
            this.scene.start('ReglasHalloween');
        });
    }

    crearBoton(x, y, w, h, color, texto, callback) {
        const container = this.add.container(x, y);

        const fondo = this.add.rectangle(0, 0, w, h, color)
            .setStrokeStyle(3, 0xffd700)
            .setInteractive({ useHandCursor: true });

        const label = this.add.text(0, 0, texto, {
            font: 'bold 24px Arial',
            color: '#ffffff'
        }).setOrigin(0.5);

        container.add([fondo, label]);

        fondo.on('pointerover', () => fondo.setFillStyle(color, 0.8));
        fondo.on('pointerout', () => fondo.setFillStyle(color, 1));
        fondo.on('pointerdown', callback);

        return container;
    }
}