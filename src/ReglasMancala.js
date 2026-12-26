export default class ReglasMancala extends Phaser.Scene {

    constructor() {
        super({ key: 'ReglasMancala' });
    }

    create() {
        this.centerX = this.scale.width / 2;
        this.diapositivaActual = 0;

        this.slides = [
            {
                titulo: 'TABLERO',
                texto: 'Hay 14 platos en círculo:\n1 BLANCO arriba y 1 NEGRO abajo.\nA los lados, ROJOS, AZULES y VERDES.',
                visual: () => this.visualTablero()
            },
            {
                titulo: 'COLOCACIÓN INICIAL',
                texto: 'Cada jugador tiene 2 fichas.\nPor orden de turno, todos van colocando \nuna ficha en un plato hasta que haya 2 fichas en cada uno.',
                visual: () => this.visualColocacion()
            },
            {
                titulo: '¿QUÉ SE HACE EN TU TURNO?',
                texto: 'Eliges un plato donde haya al menos UNA ficha tuya.\nCoges TODAS las fichas de ese plato y las repartes una a una,\nen el orden que quieras, en los siguientes platos en sentido horario.',
                visual: () => this.visualMovimiento()
            },
            {
                titulo: 'PUNTOS',
                texto: 'La ÚLTIMA ficha que coloques es la que puntúa.\nSu propietario gana puntos del color del plato igual al total de fichas\nque haya en ese plato INCLUYENDO la última que acabas de poner.',
                visual: () => this.visualPuntuacion()
            },
            {
                titulo: '5. PLATOS DEL ÁNGEL Y DEL DEMONIO',
                texto: 'Si la última ficha cae en el plato NEGRO:\n  ganas puntos del color en el que tengas MÁS puntos.\nSi cae en el plato BLANCO:\n  ganas puntos del color en el que tengas MENOS puntos.',
                visual: () => this.visualEspeciales()
            },
            {
                titulo: '6. FIN DE PARTIDA Y PUNTUACIÓN',
                texto: 'Termina cuando alguien llegue a 30 puntos en cualquier color.\nPuntuación: Mínimo − (Máximo − Mínimo). Ej: 17, 20, 22 → 17−5 = 12.\n\nPREMIO: +3 al ganador, +2 si >15, +1 si ≤5, −2 si <0.',
                visual: () => this.visualFinal()
            }
        ];

        this.add.rectangle(this.centerX, 325, 800, 460, 0x160229, 0.95)
            .setStrokeStyle(3, 0xffd700);

        this.txtTitulo = this.add.text(this.centerX, 130, '', {
            font: 'bold 28px Arial',
            color: '#ffd700'
        }).setOrigin(0.5);

        this.contenedorVisual = this.add.container(this.centerX, 290);

        this.txtCuerpo = this.add.text(this.centerX, 460, '', {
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
        this.crearBoton(this.centerX, 620, 190, 56, 0x1a759f, 'VOLVER', () => this.scene.start('InicioSceneMancala'));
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
    visualTablero() {
        const colores = [
            0xffffff, // 0: Blanco arriba
            0xe63946, 0x457b9d, 0x2a9d8f, 0xe63946, 0x457b9d, 0x2a9d8f, // (R, A, V)
            0x111111, // 7: Negro abajo
            0xe63946, 0x457b9d, 0x2a9d8f, 0xe63946, 0x457b9d, 0x2a9d8f  
        ];

        const radio = 96;
        for (let i = 0; i < 14; i++) {
            const angulo = -Math.PI / 2 + (i * 2 * Math.PI) / 14;
            const x = Math.cos(angulo) * radio;
            const y = Math.sin(angulo) * radio;
            const borde = (i === 0 || i === 7) ? 0xffd700 : 0xffffff;
            this.contenedorVisual.add(
                this.add.circle(x, y, 16, colores[i]).setStrokeStyle(2.5, borde)
            );
        }
        this.contenedorVisual.add(
            this.add.text(0, 0, '14\nplatos', { font: 'bold 16px Arial', color: '#ffd700', align: 'center' }).setOrigin(0.5)
        );
    }

    visualColocacion() {
        const platos = [
            { x: -160, color: 0xe63946 },
            { x: 0,    color: 0x457b9d },
            { x: 160,  color: 0x2a9d8f }
        ];
        platos.forEach(p => {
            this.contenedorVisual.add(this.add.circle(p.x, 0, 44, p.color).setStrokeStyle(3, 0xffffff));
            this.contenedorVisual.add(this.add.circle(p.x - 14, 0, 11, 0xffd700).setStrokeStyle(1.5, 0x000000));
            this.contenedorVisual.add(this.add.circle(p.x + 14, 0, 11, 0xaaffaa).setStrokeStyle(1.5, 0x000000));
        });
        this.contenedorVisual.add(
            this.add.text(0, 72, '2 fichas por plato para empezar', { font: 'bold 16px Arial', color: '#ffd700' }).setOrigin(0.5)
        );
    }

    visualMovimiento() {
        const xs = [-190, -65, 65, 190];
        const cols = [0xe63946, 0x457b9d, 0x2a9d8f, 0xe63946];
        xs.forEach((x, i) => {
            this.contenedorVisual.add(this.add.circle(x, 0, 38, cols[i]).setStrokeStyle(3, 0xffffff));
            if (i === 0) {
                this.contenedorVisual.add(this.add.text(x, 0, '0', { font: 'bold 20px Arial', color: '#ffffff' }).setOrigin(0.5));
            } else {
                this.contenedorVisual.add(this.add.text(x, 0, '+1', { font: 'bold 18px Arial', color: '#ffd700' }).setOrigin(0.5));
            }
            if (i < xs.length - 1) {
                this.contenedorVisual.add(this.add.text(x + 62, 0, '➜', { font: 'bold 26px Arial', color: '#ffd700' }).setOrigin(0.5));
            }
        });
    }

    visualPuntuacion() {
        this.contenedorVisual.add(this.add.circle(-110, 0, 52, 0x2a9d8f).setStrokeStyle(3, 0xffd700));
        this.contenedorVisual.add(this.add.circle(-130, -14, 10, 0xffffff));
        this.contenedorVisual.add(this.add.circle(-90, -14, 10, 0xffffff));
        this.contenedorVisual.add(this.add.circle(-130, 18, 10, 0xffffff));
        this.contenedorVisual.add(this.add.circle(-90, 18, 11, 0xffd700).setStrokeStyle(2, 0x000000));

        this.contenedorVisual.add(this.add.text(10, 0, '➜', { font: 'bold 34px Arial', color: '#ffd700' }).setOrigin(0.5));
        this.contenedorVisual.add(
            this.add.text(155, 0, 'Dueño de la\núltima ficha:\n+4 pts verdes', {
                font: 'bold 20px Arial', color: '#aaffaa', align: 'center'
            }).setOrigin(0.5)
        );
    }

    visualEspeciales() {
        // Plato Negro
        this.contenedorVisual.add(this.add.circle(-145, -10, 48, 0x111111).setStrokeStyle(3, 0xffd700));
        this.contenedorVisual.add(this.add.text(-145, -10, 'NEGRO', { font: 'bold 15px Arial', color: '#ffffff' }).setOrigin(0.5));
        this.contenedorVisual.add(this.add.text(-145, 62, 'Puntos del color\ncon MÁS puntos', { font: 'bold 15px Arial', color: '#ffd700', align: 'center' }).setOrigin(0.5));

        // Plato Blanco
        this.contenedorVisual.add(this.add.circle(145, -10, 48, 0xffffff).setStrokeStyle(3, 0xffd700));
        this.contenedorVisual.add(this.add.text(145, -10, 'BLANCO', { font: 'bold 15px Arial', color: '#111111' }).setOrigin(0.5));
        this.contenedorVisual.add(this.add.text(145, 62, 'Puntos del color\ncon MENOS puntos', { font: 'bold 15px Arial', color: '#ffd700', align: 'center' }).setOrigin(0.5));
    }

    visualFinal() {
        const pills = [
            { x: -165, col: 0x457b9d, txt: 'Azul\n17' },
            { x: -75,  col: 0x2a9d8f, txt: 'Verde\n20' },
            { x: 15,   col: 0xe63946, txt: 'Rojo\n22' }
        ];
        pills.forEach(p => {
            this.contenedorVisual.add(this.add.rectangle(p.x, 0, 74, 74, p.col).setStrokeStyle(2, 0xffffff));
            this.contenedorVisual.add(this.add.text(p.x, 0, p.txt, { font: 'bold 17px Arial', color: '#fff', align: 'center' }).setOrigin(0.5));
        });
        this.contenedorVisual.add(this.add.text(85, 0, '➜', { font: 'bold 30px Arial', color: '#ffd700' }).setOrigin(0.5));
        this.contenedorVisual.add(this.add.text(185, 0, '17 − (22−17)\n= 12 pts', { font: 'bold 20px Arial', color: '#ffd700', align: 'center' }).setOrigin(0.5));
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