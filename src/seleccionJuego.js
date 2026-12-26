export default class seleccionJuego extends Phaser.Scene {

    constructor() {
        super({ key: 'seleccionJuego' });
    }

    create() {
        this.centerX = this.scale.width / 2;
        this.centerY = this.scale.height / 2;
        this.juegoActual = 0;

        // Título
        this.add.text(this.centerX, 140, 'CLOSET', {
            font: 'bold 46px Arial',
            color: '#ffd700'
        }).setOrigin(0.5);

        this.add.text(this.centerX, 200, 'Selecciona el juego de hoy', {
            font: '22px Arial',
            color: '#ffffff'
        }).setOrigin(0.5);
        this.containers = []
        // BOTÓN POKER
        this.containerPoker = this.add.container(0,0)
        const botonPoker = this.crearBoton(this.centerX, this.centerY + 10, 340, 75, 0x1a759f, 'POKER DE MEMORIA', () => {
            this.scene.start('InicioScenePoker');
        });
        this.containerPoker.add(botonPoker);
        this.containers.push(this.containerPoker)

        // BOTÓN HALLOWEEN 
        this.containerHalloween = this.add.container(0,0)
        const botonHalloween = this.crearBoton(this.centerX, this.centerY + 10, 340, 75, 0x3b096b, 'MONSTRUO DE HALLOWEEN', () => {
            this.scene.start('InicioSceneHalloween');
        });
        this.containerHalloween.add(botonHalloween)
        this.containerHalloween.setAlpha(0).setVisible(false);
        this.containers.push(this.containerHalloween)
        
        // BOTÓN MANCALA
        this.containerMancala = this.add.container(0, 0);
        const botonMancala = this.crearBoton(this.centerX, this.centerY + 10, 340, 75, 0x2a9d8f, 'MANCALA', () => {
            this.scene.start('InicioSceneMancala');
        });
        this.containerMancala.add(botonMancala);
        this.containerMancala.setAlpha(0).setVisible(false);
        this.containers.push(this.containerMancala);
        // CONTROLES
        this.input.keyboard.on('keydown-RIGHT', () => this.pass(1))
        this.input.keyboard.on('keydown-LEFT', () => this.pass(-1))
    }

    crearBoton(x, y, w, h, color, texto, callback) {
        const container = this.add.container(x, y);

        const fondo = this.add.rectangle(0, 0, w, h, color)
            .setStrokeStyle(3, 0xffd700)
            .setInteractive({ useHandCursor: true });

        const label = this.add.text(0, 0, texto, {
            font: 'bold 22px Arial',
            color: '#ffffff'
        }).setOrigin(0.5);

        container.add([fondo, label]);

        fondo.on('pointerover', () => fondo.setFillStyle(color, 0.8));
        fondo.on('pointerout', () => fondo.setFillStyle(color, 1));
        fondo.on('pointerdown', callback);

        return container;
    }
    pass(dir){
        const total = this.containers.length;
        const ant = this.containers[this.juegoActual];
        const nextIdx = (this.juegoActual + dir + total) % total;
        const nue = this.containers[nextIdx];

        this.tweens.killTweensOf([ant, nue]);

        this.tweens.add({
            targets: ant,
            x: 200 * dir,
            alpha: 0,
            duration: 200,
            onComplete: () => {
                ant.setVisible(false);
                ant.x = 0;
            }
        });

        nue.x = -200 * dir;
        nue.setAlpha(0).setVisible(true);
        this.tweens.add({
            targets: nue,
            x: 0,
            alpha: 1,
            duration: 200
        });

        this.juegoActual = nextIdx;
    }
}