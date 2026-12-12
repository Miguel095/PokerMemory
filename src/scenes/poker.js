export default class poker extends Phaser.Scene {

    constructor() {
        super({ key: 'poker' });
    }

    create() {
        const centerX = this.scale.width / 2;  //450
        const centerY = this.scale.height / 2; //350

        const hexLabels = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'A', 'B', 'C', 'D', 'E', 'F'];

        //4x4
        const cardW = 105;
        const cardH = 145;
        const pad = 16;
        const cols = 4;
        const rows = 4;

        const offsetX = -((cols - 1) * (cardW + pad)) / 2;
        const offsetY = -((rows - 1) * (cardH + pad)) / 2;

        this.conjuntoGrid = this.add.container(centerX, centerY);
        this.cartasGrid = [];

        for (let row = 0; row < rows; row++) {
            for (let col = 0; col < cols; col++) {
                const index = row * cols + col;
                const x = offsetX + col * (cardW + pad);
                const y = offsetY + row * (cardH + pad);

                const rect = this.add.rectangle(x, y, cardW, cardH, 0x1a759f).setStrokeStyle(3, 0xffffff);

                const hexText = this.add.text(x, y, hexLabels[index], {
                    fontSize: '34px',
                    fontStyle: 'bold',
                    color: '#ffffff',
                    fontFamily: 'Arial'
                }).setOrigin(0.5);

                this.conjuntoGrid.add([rect, hexText]);
                this.cartasGrid.push({ rect, hexText, hex: hexLabels[index] });
            }
        }

        //COMUNITARIAS

        const comunW = 120;
        const comunH = 165;
        const comunGap = 25;

        this.conjuntoComun = this.add.container(690, centerY);
        this.conjuntoComun.setAlpha(0);
        this.cartasComunes = [];

        const comunOffsetY = -((3 - 1) * (comunH + comunGap)) / 2;

        for (let i = 0; i < 3; i++) {
            const y = comunOffsetY + i * (comunH + comunGap);

            const rect = this.add.rectangle(0, y, comunW, comunH, 0x3b096b)
                .setStrokeStyle(3, 0xffd700);

            const label = this.add.text(0, y, `C${i + 1}`, {
                fontSize: '26px',
                fontStyle: 'bold',
                color: '#ffd700',
                fontFamily: 'Arial'
            }).setOrigin(0.5);

            this.conjuntoComun.add([rect, label]);
            this.cartasComunes.push({ rect, label });
        }

        
        this.faseSeleccion = false;
        this.input.on('pointerdown', () => this.cambiarFase());
        this.input.keyboard.on('keydown-SPACE', () => this.cambiarFase());
    }

    cambiarFase() {
        if (this.faseSeleccion) return;
        this.faseSeleccion = true;

        //Mover la 4x4 
        this.tweens.add({
            targets: this.conjuntoGrid,
            x: 280,
            duration: 500,
            ease: 'Power2'
        });

        //Hacer aparecer las cartas comunitarias 
        this.tweens.add({
            targets: this.conjuntoComun,
            alpha: 1,
            duration: 500,
            delay: 200,
            ease: 'Power2'
        });
    }
}