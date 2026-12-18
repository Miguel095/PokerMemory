import Client from './Client.js';

export default class InicioScenePoker extends Phaser.Scene {

    constructor() {
        super({ key: 'InicioScenePoker' });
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
        this.add.text(centerX, 140, 'POKER DE MEMORIA', {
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
            this.scene.start('poker');
        });

        // BOTÓN MAESTRO
        this.crearBoton(centerX, centerY + 115, 340, 75, 0x3b096b, 'MODO MAESTRO', () => {
            client.registrarRol('maestro');
            this.scene.start('MaestroPoker');
        });
        // BOTÓN REGLAS
        this.crearBoton(centerX, centerY + 220, 340, 68, 0x2a9d8f, 'REGLAS', () => {
            this.scene.start('ReglasPoker');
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