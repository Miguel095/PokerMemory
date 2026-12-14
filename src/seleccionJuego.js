export default class seleccionJuego extends Phaser.Scene {

    constructor() {
        super({ key: 'seleccionJuego' });
    }

    create() {
        const centerX = this.scale.width / 2;
        const centerY = this.scale.height / 2;

        // Título
        this.add.text(centerX, 140, 'DEIREPISTECRÉJ GAMES', {
            font: 'bold 46px Arial',
            color: '#ffd700'
        }).setOrigin(0.5);

        this.add.text(centerX, 200, 'Selecciona el juego de hoy', {
            font: '22px Arial',
            color: '#ffffff'
        }).setOrigin(0.5);

        // BOTÓN ESPECTADOR
        this.botonPoker = this.crearBoton(centerX, centerY + 10, 340, 75, 0x1a759f, 'POKER DE MEMORIA', () => {
            this.scene.start('InicioScenePoker');
        });

        // BOTÓN MAESTRO
        this.botonHalloween = this.crearBoton(centerX, centerY + 10, 340, 75, 0x3b096b, 'MONSTRUO DE HALLOWEEN', () => {
            this.scene.start('maestro');
        });
        this.botonHalloween.setVisible(false);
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