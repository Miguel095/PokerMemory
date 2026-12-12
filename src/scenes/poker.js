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
        const baraja = this.crearBarajaMezclada();

        for (let row = 0; row < rows; row++) {
            for (let col = 0; col < cols; col++) {
                const index = row * cols + col;
                const x = offsetX + col * (cardW + pad);
                const y = offsetY + row * (cardH + pad);

                const datosCarta = baraja.pop();

                const cartaSlot = this.add.container(x, y);

                const cartaCara = this.createPokerCard(datosCarta.palo, datosCarta.valor, cardW, cardH);

                const reverso = this.add.container(0,0);
                const rect = this.add.rectangle(0, 0, cardW, cardH, 0x1a759f).setStrokeStyle(3, 0xffffff);
                const hexText = this.add.text(0, 0, hexLabels[index], {
                    font: 'bold 34px Arial',
                    color: '#ffffff',
                }).setOrigin(0.5);
                reverso.add([rect, hexText]);
                reverso.setVisible(false);

                cartaSlot.add([cartaCara, reverso]);
                this.conjuntoGrid.add(cartaSlot);
                this.cartasGrid.push({
                    datos: datosCarta,
                    slot: cartaSlot,
                    cartaCara,
                    reverso,
                    bocaArriba: true,
                    hex: hexLabels[index]
                });
            }
        }

        //COMUNITARIAS

        const comunW = 120;
        const comunH = 165;
        const comunGap = 25;

        this.conjuntoComun = this.add.container(690, centerY);
        this.conjuntoComun.setAlpha(0);
        this.cartasComunes = [];

        const comunOffsetY = -1 * ((3 - 1) * (comunH + comunGap)) / 2;

        for (let i = 0; i < 3; i++) {
            const y = comunOffsetY + i * (comunH + comunGap);
            const datosComun = baraja.pop();

            const cartaCara = this.createPokerCard(datosComun.palo, datosComun.valor, comunW, comunH);
            cartaCara.setVisible(false);

            const cartaSlot = this.add.container(0, y);

            const reverso = this.add.container(0, 0);
            const rect = this.add.rectangle(0, 0, comunW, comunH, 0x3b096b).setStrokeStyle(3, 0xffd700);
            const label = this.add.text(0, 0, '?', {
                font: 'bold 38px Arial',
                color: '#ffd700'
            }).setOrigin(0.5);
            reverso.add([rect, label]);

            cartaSlot.add([cartaCara, reverso]);
            this.conjuntoComun.add(cartaSlot);

            this.cartasComunes.push({
                datos: datosComun,
                slot: cartaSlot,
                cartaCara,
                reverso,
                bocaArriba: false
            });
        }
        
        this.faseActual = 0;
        this.totalFases = 3;
        this.input.on('pointerdown', () => this.Fase(this.faseActual + 1));
        this.input.keyboard.on('keydown-SPACE', () => this.Fase(this.faseActual + 1));
        this.input.keyboard.on('keydown-RIGHT', () => this.Fase(this.faseActual + 1));
        this.input.keyboard.on('keydown-LEFT', () => this.Fase(this.faseActual - 1));}
    crearBarajaMezclada() {
        const palos = ['corazones', 'diamantes', 'picas', 'treboles'];
        const valores = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
        const baraja = [];
        //Este forEach es mu chulo
        for (const palo of palos) {
            for (const valor of valores) {
                baraja.push({ palo, valor });
            }
        }
        return Phaser.Utils.Array.Shuffle(baraja);
    }
    ocultarCartasGrid() {
        this.cartasGrid.forEach(item => {
            item.cartaCara.setVisible(false);
            item.reverso.setVisible(true);
        });
    }
    voltearCarta(item, mostrarCara, delay = 0) {
        if (item.bocaArriba === mostrarCara) return;
        item.bocaArriba = mostrarCara;
    
        this.tweens.killTweensOf(item.slot);
        //solo gira la  mitad
        this.tweens.add({
            targets: item.slot,
            scaleX: 0,
            duration: 150,
            delay: delay,
            ease: 'Quad.easeIn',
            onComplete: () => {
                //Justo en el medio cambiamos qué cara se ve
                item.cartaCara.setVisible(mostrarCara);
                item.reverso.setVisible(!mostrarCara);
            
                //Segunda mitad del giro: de 0 a 1
                this.tweens.add({
                    targets: item.slot,
                    scaleX: 1,
                    duration: 150,
                    ease: 'Quad.easeOut'
                });
            }
        });
    }
    Fase(nuevaFase) {
        if (nuevaFase < 0 || nuevaFase >= this.totalFases) return;
        this.faseActual = nuevaFase;

        const centerX = this.scale.width / 2;

        switch (this.faseActual) {
            case 0:
                //Fase 0: Grid en el centro y boca arriba; comunes ocultas
                this.tweens.killTweensOf([this.conjuntoGrid, this.conjuntoComun]);
                this.tweens.add({
                    targets: this.conjuntoGrid,
                    x: centerX,
                    duration: 500,
                    ease: 'Power2'
                });
                this.tweens.add({
                    targets: this.conjuntoComun,
                    alpha: 0,
                    duration: 300,
                    ease: 'Power2'
                });

                this.cartasGrid.forEach((item, i) => this.voltearCarta(item, true, i * 15));
                this.cartasComunes.forEach(item => this.voltearCarta(item, false));
                break;

            case 1:
                //Grid boca abajo a la izquierda y comunes visibles pero de reverso
                this.tweens.killTweensOf([this.conjuntoGrid, this.conjuntoComun]);
                this.tweens.add({
                    targets: this.conjuntoGrid,
                    x: 280,
                    duration: 500,
                    ease: 'Power2',
                    onComplete: () =>{this.cartasGrid.forEach((item, i) => this.voltearCarta(item, false, i * 15));}
                });
                this.tweens.add({
                    targets: this.conjuntoComun,
                    alpha: 1,
                    duration: 500,
                    delay: 150,
                    ease: 'Power2',
                    onComplete: () =>{this.cartasComunes.forEach((item, i) => this.voltearCarta(item, false, i * 50));}
                });
                break;

            case 2:
                //Se dan la vuelta las 3 comunes
                this.cartasComunes.forEach((item, i) => this.voltearCarta(item, true, i * 100));
                break;
        }
    }

    /**
     * Crea una carta de poker centrada en (0, 0)
     */
    createPokerCard(palo, numero, cardW, cardH) {
        const container = this.add.container(0, 0);

        //Forzar el As si llega como '1' o 1 que se me pone nervioso
        const valor = String(numero).toUpperCase() === '1' ? 'A' : String(numero).toUpperCase();

        //fondo
        const fondo = this.add.rectangle(0, 0, cardW, cardH, 0xffffff).setStrokeStyle(3, 0x000000);
        container.add(fondo);

        //Color
        const esRojo = (palo === 'corazones' || palo === 'diamantes');
        const colorHex = esRojo ? 0xd90429 : 0x111111;
        const colorCss = esRojo ? '#d90429' : '#111111';

        //Indices de las esquinas 
        const marginX = cardW * 0.36;
        const marginY = cardH * 0.38;
        const cornerFontSize = Math.round(cardW * 0.17);
        const miniPipSize = cardW * 0.11;

        // Esquina NO
        const topText = this.add.text(-marginX, -marginY, valor, {
            font: `bold ${cornerFontSize}px Arial`,
            color: colorCss
        }).setOrigin(0.5);
        const topPip = this.drawSuitSymbol(palo, -marginX, -marginY + cornerFontSize * 0.95, miniPipSize, colorHex);

        // Esquina SE
        const botText = this.add.text(marginX, marginY, valor, {
            font: `bold ${cornerFontSize}px Arial`,
            color: colorCss
        }).setOrigin(0.5).setAngle(180);
        const botPip = this.drawSuitSymbol(palo, marginX, marginY - cornerFontSize * 0.95, miniPipSize, colorHex).setAngle(180);

        container.add([topText, topPip, botText, botPip]);

        // Figuras
        if (valor === 'J' || valor === 'Q' || valor === 'K') {
            const marco = this.add.rectangle(0, 0, cardW * 0.54, cardH * 0.68).setStrokeStyle(1.5, colorHex, 0.4);

            const bigLetter = this.add.text(0, -cardH * 0.06, valor, {
                fontSize: `${Math.round(cardW * 0.48)}px`,
                fontStyle: 'bold',
                color: colorCss,
                fontFamily: 'Georgia, serif'
            }).setOrigin(0.5);

            const facePip = this.drawSuitSymbol(palo, 0, cardH * 0.21, cardW * 0.20, colorHex);

            container.add([marco, bigLetter, facePip]);
        // Números
        } else {
            // Mapa de posiciones que va desde el -1 al 1 para simplificar que esto ya es mu complicao
            // el booleano es por si está invertido
            const layouts = {
                'A':  [[0, 0, false]],
                '2':  [[0, -0.75, false], [0, 0.75, true]],
                '3':  [[0, -0.75, false], [0, 0, false], [0, 0.75, true]],
                '4':  [[-0.5, -0.75, false], [0.5, -0.75, false], [-0.5, 0.75, true], [0.5, 0.75, true]],
                '5':  [[-0.5, -0.75, false], [0.5, -0.75, false], [0, 0, false], [-0.5, 0.75, true], [0.5, 0.75, true]],
                '6':  [[-0.5, -0.75, false], [0.5, -0.75, false], [-0.5, 0, false], [0.5, 0, false], [-0.5, 0.75, true], [0.5, 0.75, true]],
                '7':  [[-0.5, -0.75, false], [0.5, -0.75, false], [0, -0.38, false], [-0.5, 0, false], [0.5, 0, false], [-0.5, 0.75, true], [0.5, 0.75, true]],
                '8':  [[-0.5, -0.75, false], [0.5, -0.75, false], [0, -0.38, false], [-0.5, 0, false], [0.5, 0, false], [0, 0.38, true], [-0.5, 0.75, true], [0.5, 0.75, true]],
                '9':  [[-0.5, -0.82, false], [0.5, -0.82, false], [-0.5, -0.28, false], [0.5, -0.28, false], [0, 0, false], [-0.5, 0.28, true], [0.5, 0.28, true], [-0.5, 0.82, true], [0.5, 0.82, true]],
                '10': [[-0.5, -0.82, false], [0.5, -0.82, false], [0, -0.55, false], [-0.5, -0.28, false], [0.5, -0.28, false], [-0.5, 0.28, true], [0.5, 0.28, true], [0, 0.55, true], [-0.5, 0.82, true], [0.5, 0.82, true]]
            };

            const posiciones = layouts[valor] || [];
            const areaW = cardW * 0.42;
            const areaH = cardH * 0.34;
            // El As lleva el símbolo central más grande porque es super guay
            const pipSize = (valor === 'A') ? cardW * 0.34 : cardW * 0.16;

            posiciones.forEach(([nx, ny, invertido]) => {
                const pip = this.drawSuitSymbol(palo, nx * areaW, ny * areaH, pipSize, colorHex);
                if (invertido) pip.setAngle(180);
                container.add(pip);
            });
        }

        return container;
    }

    /**
     * Dibuja la forma de cada palo centrada en x e y.
     */
    drawSuitSymbol(palo, x, y, size, color) {
        const g = this.add.graphics({ x, y });
        g.fillStyle(color, 1);
        const r = size / 2; //radio

        switch (palo) {
            case 'diamantes':
                g.fillPoints([
                    { x: 0, y: -r * 1.15 },
                    { x: r * 0.85, y: 0 },
                    { x: 0, y: r * 1.15 },
                    { x: -r * 0.85, y: 0 }
                ], true);
                break;
            
            case 'corazones':
                g.fillCircle(-r * 0.45, -r * 0.25, r * 0.5);
                g.fillCircle(r * 0.45, -r * 0.25, r * 0.5);
                g.fillTriangle(-r * 0.92, -r * 0.1, r * 0.92, -r * 0.1, 0, r * 1.05);
                break;

            case 'picas':
                g.fillTriangle(-r * 0.92, r * 0.15, r * 0.92, r * 0.15, 0, -r * 1.05);
                g.fillCircle(-r * 0.45, r * 0.25, r * 0.48);
                g.fillCircle(r * 0.45, r * 0.25, r * 0.48);
                g.fillTriangle(-r * 0.35, r * 1.05, r * 0.35, r * 1.05, 0, r * 0.2);
                break;

            case 'treboles':
                g.fillCircle(0, -r * 0.48, r * 0.46);
                g.fillCircle(-r * 0.48, r * 0.22, r * 0.46);
                g.fillCircle(r * 0.48, r * 0.22, r * 0.46);
                g.fillCircle(0, r * 0.05, r * 0.25); // Relleno 
                g.fillTriangle(-r * 0.35, r * 1.05, r * 0.35, r * 1.05, 0, r * 0.15);
                break;
        }return g;
    }
}