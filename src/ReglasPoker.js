export default class ReglasPoker extends Phaser.Scene {

    constructor() {
        super({ key: 'ReglasPoker' });
    }

    create() {
        this.centerX = this.scale.width / 2;
        this.diapositivaActual = 0;

        this.slides = [
            {
                titulo: '¿A QUE SE JUEGA?',
                texto: 'Se juegan 10 rondas rápidas de póker.\nEn cada ronda tendréis 3 cartas comunitarias como en el póker convencional\ny vuestra mano tendréis que elegirla cada uno para formar la mejor mano posible',
                visual: () => this.visualObjetivo()
            },
            {
                titulo: 'FASE 1: MEMORIZAR (30 SEGUNDOS)',
                texto: 'Aparecen 16 cartas boca arriba en un tablero 4×4.\nVuestra mano individual se seleccionará de este tablero.\n¡Pero tenéis 30 segundos para recordar dónde está cada carta!',
                visual: () => this.visualGrid()
            },
            {
                titulo: 'FASE 2: SE OCULTAN (5 SEGUNDOS)',
                texto: 'Las 16 cartas se darán la vuelta y solo veréis sus códigos (0–F).\nA la derecha se mostrarán las 3 cartas comunitarias todavía boca abajo.',
                visual: () => this.visualOcultas()
            },
            {
                titulo: 'FASE 3: ¡ELIGE TUS 2 CARTAS! (15 SEGUNDOS)',
                texto: 'Se destapan las 3 comunitarias. Tenéis 15 segundos para\nelegir de vuestro mazo de tarjetas qué dos cartas usaréis para jugar\njunto a las 3 comunitarias, las separáis del resto y se ponen boca abajo delante vuestro.',
                visual: () => this.visualComunitarias()
            },
            {
                titulo: 'PUNTUACIÓN Y EMPATES',
                texto: 'Se muestran todas las cartas a la vez. Gana quien tenga la mejor jugada de 5 cartas\nEl ganador de la ronda suma +1 punto (si hay empate, todos suman +1).',
                visual: () => this.visualManoGanadora()
            },
            {
                titulo: 'ORDEN DE JUGADAS (DE MAYOR A MENOR)',
                texto: 'En caso de empate en la misma jugada, gana la carta más alta.',
                visual: () => this.visualJerarquia()
            }
        ];
        this.add.rectangle(this.centerX, 325, 800, 460, 0x160229, 0.95)
            .setStrokeStyle(3, 0xffd700);

        this.txtTitulo = this.add.text(this.centerX, 130, '', {
            font: 'bold 28px Arial',
            color: '#ffd700'
        }).setOrigin(0.5);

        this.contenedorVisual = this.add.container(this.centerX, 295);

        this.txtCuerpo = this.add.text(this.centerX, 455, '', {
            font: '19px Arial',
            color: '#ffffff',
            align: 'center',
            lineSpacing: 8
        }).setOrigin(0.5);

        this.txtContador = this.add.text(this.centerX, 535, '', {
            font: 'bold 15px Arial',
            color: '#bbbbbb'
        }).setOrigin(0.5);
        this.btnAnt = this.crearBoton(170, 620, 190, 56, 0x3b096b, '◀ ANTERIOR', () => this.cambiar(-1));
        this.crearBoton(this.centerX, 620, 190, 56, 0x1a759f, 'VOLVER', () => this.scene.start('InicioScenePoker'));
        this.btnSig = this.crearBoton(730, 620, 190, 56, 0x2a9d8f, 'SIGUIENTE ▶', () => this.cambiar(1));

        this.input.keyboard.on('keydown-RIGHT', () => this.cambiar(1));
        this.input.keyboard.on('keydown-LEFT', () => this.cambiar(-1));

        this.mostrarDiapositiva();
    }

    cambiar(dir) {
        const nueva = this.diapositivaActual + dir;
        if (nueva < 0 || nueva >= this.slides.length) return;
        this.diapositivaActual = nueva;
        this.mostrarDiapositiva();
    }

    mostrarDiapositiva() {
        const s = this.slides[this.diapositivaActual];
        this.txtTitulo.setText(s.titulo);
        this.txtCuerpo.setText(s.texto);
        this.txtContador.setText(`${this.diapositivaActual + 1} / ${this.slides.length}`);

        this.contenedorVisual.removeAll(true);
        if (s.visual) s.visual();

        this.btnAnt.setAlpha(this.diapositivaActual === 0 ? 0.4 : 1);
        this.btnSig.setAlpha(this.diapositivaActual === this.slides.length - 1 ? 0.4 : 1);
    }

    visualObjetivo() {
        const c1 = this.createPokerCard('corazones', 'A', 76, 108);
        const c2 = this.createPokerCard('picas', 'K', 76, 108);
        const mas = this.add.text(0, 0, '+', { font: 'bold 40px Arial', color: '#ffd700' }).setOrigin(0.5);
        const r1 = this.createCardBack(76, 108, '?', 0x3b096b, 0xffd700);
        const r2 = this.createCardBack(76, 108, '?', 0x3b096b, 0xffd700);
        const r3 = this.createCardBack(76, 108, '?', 0x3b096b, 0xffd700);

        c1.setPosition(-190, 0);
        c2.setPosition(-105, 0);
        r1.setPosition(90, 0);
        r2.setPosition(175, 0);
        r3.setPosition(260, 0);

        this.contenedorVisual.add([c1, c2, mas, r1, r2, r3]);
    }

    visualGrid() {
        const cartas = [
            ['corazones', 'A'], ['picas', '10'], ['diamantes', '7'], ['treboles', 'K'],
            ['diamantes', '3'], ['corazones', 'Q'], ['picas', '2'], ['corazones', '9']
        ];
        const w = 64, h = 90, gap = 10;
        cartas.forEach(([palo, val], i) => {
            const col = i % 4;
            const row = Math.floor(i / 4);
            const c = this.createPokerCard(palo, val, w, h);
            c.setPosition((col - 1.5) * (w + gap), (row - 0.5) * (h + gap));
            this.contenedorVisual.add(c);
        });
    }

    visualOcultas() {
        const labels = ['0', '1', '2', '3', '4', '5', '6', '7'];
        const w = 62, h = 88, gap = 8;
        labels.forEach((lbl, i) => {
            const col = i % 4;
            const row = Math.floor(i / 4);
            const b = this.createCardBack(w, h, lbl, 0x1a759f, 0xffffff);
            b.setPosition(-140 + (col - 1.5) * (w + gap), (row - 0.5) * (h + gap));
            this.contenedorVisual.add(b);
        });
        const flecha = this.add.text(45, 0, '➜', { font: 'bold 34px Arial', color: '#ffd700' }).setOrigin(0.5);
        const m1 = this.createCardBack(70, 98, '?', 0x3b096b, 0xffd700);
        const m2 = this.createCardBack(70, 98, '?', 0x3b096b, 0xffd700);
        const m3 = this.createCardBack(70, 98, '?', 0x3b096b, 0xffd700);
        m1.setPosition(130, 0);
        m2.setPosition(210, 0);
        m3.setPosition(290, 0);
        this.contenedorVisual.add([flecha, m1, m2, m3]);
    }

    visualComunitarias() {
        const b1 = this.createCardBack(72, 102, '3', 0x1a759f, 0xffffff);
        const b2 = this.createCardBack(72, 102, 'A', 0x1a759f, 0xffffff);
        const txt = this.add.text(-135, 70, 'Ej: "3A"', { font: 'bold 18px Arial', color: '#00ff88' }).setOrigin(0.5);
        const mas = this.add.text(-5, 0, '+', { font: 'bold 38px Arial', color: '#ffd700' }).setOrigin(0.5);

        const c1 = this.createPokerCard('corazones', 'J', 76, 108);
        const c2 = this.createPokerCard('corazones', '10', 76, 108);
        const c3 = this.createPokerCard('picas', 'K', 76, 108);

        b1.setPosition(-180, -8);
        b2.setPosition(-95, -8);
        c1.setPosition(75, 0);
        c2.setPosition(160, 0);
        c3.setPosition(245, 0);

        this.contenedorVisual.add([b1, b2, txt, mas, c1, c2, c3]);
    }

    visualManoGanadora() {
        const mano = [
            ['corazones', '10'], ['corazones', 'J'], ['corazones', 'Q'],
            ['corazones', 'K'],  ['corazones', 'A']
        ];
        const w = 78, h = 110, gap = 12;
        mano.forEach(([palo, val], i) => {
            const c = this.createPokerCard(palo, val, w, h);
            c.setPosition((i - 2) * (w + gap), -10);
            this.contenedorVisual.add(c);
        });
        const badge = this.add.text(0, 72, '★ ESCALERA DE COLOR (+1 punto)', {
            font: 'bold 20px Arial',
            color: '#ffd700'
        }).setOrigin(0.5);
        this.contenedorVisual.add(badge);
    }
    visualJerarquia() {
        const jugadas = [
            { pos: '1º', nombre: 'Escalera de Color', ej: '10♥ J♥ Q♥ K♥ A♥' },
            { pos: '2º', nombre: 'Póker',             ej: 'K♠ K♥ K♦ K♣ 3♠' },
            { pos: '3º', nombre: 'Full House',        ej: 'Q♠ Q♥ Q♦ 7♣ 7♠' },
            { pos: '4º', nombre: 'Color',             ej: '2♦ 6♦ 9♦ J♦ K♦' },
            { pos: '5º', nombre: 'Escalera',          ej: '5♠ 6♥ 7♦ 8♣ 9♠' },
            { pos: '6º', nombre: 'Trío',              ej: '8♠ 8♥ 8♦ 4♣ K♠' },
            { pos: '7º', nombre: 'Doble Pareja',      ej: 'J♠ J♥ 4♦ 4♣ 9♠' },
            { pos: '8º', nombre: 'Pareja',            ej: '10♠ 10♥ 3♦ 7♣ Q♠' },
            { pos: '9º', nombre: 'Carta Alta',        ej: 'A♠ 9♥ 7♦ 4♣ 2♠' }
        ];

        const colW = 350;
        const rowH = 40;
        const startY = -88;

        jugadas.forEach((j, i) => {
            const col = i < 5 ? 0 : 1;
            const row = i < 5 ? i : i - 5;
            const x = col === 0 ? -185 : 185;
            const y = startY + row * (rowH + 6);

            const bg = this.add.rectangle(x, y, colW, rowH, 0x2b074d, 0.95)
                .setStrokeStyle(1.5, i === 0 ? 0xffd700 : 0x6a1b9a);

            const txtNombre = this.add.text(x - colW / 2 + 12, y, `${j.pos} ${j.nombre}`, {
                font: 'bold 15px Arial',
                color: i === 0 ? '#ffd700' : '#ffffff'
            }).setOrigin(0, 0.5);

            const txtEj = this.add.text(x + colW / 2 - 12, y, j.ej, {
                font: 'bold 13px Arial',
                color: '#aaffaa'
            }).setOrigin(1, 0.5);

            this.contenedorVisual.add([bg, txtNombre, txtEj]);
        });
    }

    createCardBack(w, h, texto, fillColor, strokeColor) {
        const c = this.add.container(0, 0);
        c.add(this.add.rectangle(0, 0, w, h, fillColor).setStrokeStyle(2.5, strokeColor));
        c.add(this.add.text(0, 0, texto, {
            font: `bold ${Math.round(w * 0.36)}px Arial`,
            color: strokeColor === 0xffd700 ? '#ffd700' : '#ffffff'
        }).setOrigin(0.5));
        return c;
    }

    createPokerCard(palo, numero, cardW, cardH) {
        const container = this.add.container(0, 0);
        const valor = String(numero).toUpperCase() === '1' ? 'A' : String(numero).toUpperCase();

        const fondo = this.add.rectangle(0, 0, cardW, cardH, 0xffffff).setStrokeStyle(3, 0x000000);
        container.add(fondo);

        const esRojo = (palo === 'corazones' || palo === 'diamantes');
        const colorHex = esRojo ? 0xd90429 : 0x111111;
        const colorCss = esRojo ? '#d90429' : '#111111';

        const marginX = cardW * 0.36;
        const marginY = cardH * 0.38;
        const cornerFontSize = Math.round(cardW * 0.17);
        const miniPipSize = cardW * 0.11;

        const topText = this.add.text(-marginX, -marginY, valor, {
            font: `bold ${cornerFontSize}px Arial`,
            color: colorCss
        }).setOrigin(0.5);
        const topPip = this.drawSuitSymbol(palo, -marginX, -marginY + cornerFontSize * 0.95, miniPipSize, colorHex);

        const botText = this.add.text(marginX, marginY, valor, {
            font: `bold ${cornerFontSize}px Arial`,
            color: colorCss
        }).setOrigin(0.5).setAngle(180);
        const botPip = this.drawSuitSymbol(palo, marginX, marginY - cornerFontSize * 0.95, miniPipSize, colorHex).setAngle(180);

        container.add([topText, topPip, botText, botPip]);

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
        } else {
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
            const pipSize = (valor === 'A') ? cardW * 0.34 : cardW * 0.16;

            posiciones.forEach(([nx, ny, invertido]) => {
                const pip = this.drawSuitSymbol(palo, nx * areaW, ny * areaH, pipSize, colorHex);
                if (invertido) pip.setAngle(180);
                container.add(pip);
            });
        }

        return container;
    }

    drawSuitSymbol(palo, x, y, size, color) {
        const g = this.add.graphics({ x, y });
        g.fillStyle(color, 1);
        const r = size / 2;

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
                g.fillCircle(0, r * 0.05, r * 0.25);
                g.fillTriangle(-r * 0.35, r * 1.05, r * 0.35, r * 1.05, 0, r * 0.15);
                break;
        }
        return g;
    }

    crearBoton(x, y, w, h, color, texto, callback) {
        const container = this.add.container(x, y);
        const fondo = this.add.rectangle(0, 0, w, h, color)
            .setStrokeStyle(2, 0xffd700)
            .setInteractive({ useHandCursor: true });
        const label = this.add.text(0, 0, texto, { font: 'bold 18px Arial', color: '#fff' }).setOrigin(0.5);
        container.add([fondo, label]);
        fondo.on('pointerover', () => fondo.setFillStyle(color, 0.8));
        fondo.on('pointerout', () => fondo.setFillStyle(color, 1));
        fondo.on('pointerdown', callback);
        return container;
    }
}