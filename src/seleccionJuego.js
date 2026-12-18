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
        this.containers.push(this.containerHalloween)
        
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
        let ant = this.containers[(this.juegoActual + this.containers.length) % this.containers.length]
        let nue = this.containers[(this.juegoActual + dir + this.containers.length) % this.containers.length]
        nue.x = 0
        this.tweens.add({
            targets: ant,
            x: 200*dir,
            alpha: 0,
            duration: 200,
            loop: false
        })
        nue.x = -200*dir;
        this.tweens.add({
            targets: nue,
            x: 0,
            alpha: 1,
            duration: 200,
            loop: false
        })
        this.juegoActual = (this.juegoActual + this.containers.length + dir) % this.containers.length
    }
}