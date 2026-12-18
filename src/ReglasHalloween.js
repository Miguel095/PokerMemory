import { MONSTRUOS_HALLOWEEN } from './data/monstruos.js';

export default class ReglasHalloween extends Phaser.Scene {

    constructor() {
        super({ key: 'ReglasHalloween' });
    }

    preload() {
        const nombres = ['Calabaza', 'Antarbol', 'Bruja', 'Dracula', 'Demonio', 'Momia'];
        nombres.forEach(n => {
            this.load.image(n, `./assets/monstruos/${n}.png`);
        });
    }

    create() {
        this.centerX = this.scale.width / 2;
        this.diapositivaActual = 0;

        this.slides = [
            {
                titulo: 'EQUIPOS Y OBJETIVO',
                texto: 'Os dividis en equipos de 1, 2 o 3 personas.\nObjetivo? Derrotar a toda la pila de monstruos.',
                visual: () => this.visualEquipos()
            },
            {
                titulo: 'MONSTRUOS Y OBJETIVOS',
                texto: 'Podreis atacar a un objetivo por turno\nLos objetivos llevan una doble linea para indicar que se pueden atacar.\n Detrás se ven 4 en cola y el resto espera en reserva hasta que vayan entrando.',
                visual: () => this.visualMonstruos()
            },
            {
                titulo: 'ORDEN DE TURNO',
                texto: 'Se juega de MAYOR a MENOR vida.\nEn caso de empate, va antes quien tenga más puntos.\nEn caso de empate incluso con eso se decidira aleatoriamente',
                visual: () => this.visualOrden()
            },
            {
                titulo: 'FASE 1: REPARTIR LA VIDA',
                texto: 'Al inicio de cada ronda, un equipo puede repartir\nla SUMA de su vida como quiera para influir en el orden.',
                visual: () => this.visualRepartoVida()
            },
            {
                titulo: 'FASE 2: ARMAS Y ATAQUE',
                texto: 'En tu turno atacas a un objetivo valido con un arma que seleccionas.\nDaga (3), Granada (6), Espada doble (4+4),\nVeneno (1 + 1/turno), Hielo (3 + inmune), Dinamita (10 al sig. turno).',
                visual: () => this.visualArmas()
            },
            {
                titulo: 'RECOMPENSAS Y MISTERIO',
                texto: 'Sabreis quien ha dado el golpe de gracia, pero no el estado de los monstruos.\nQuien dé el golpe final se lleva sus armas de abajo y suma a su vida la vida del monstruo.\nPuedes gastar 1 punto para ver la vida actual de los monstruos.',
                visual: () => this.visualRecompensa()
            },
            {
                titulo: '7. PUNTUACIÓN FINAL',
                texto: 'Al caer el último monstruo, se terminará el juego y la vida del equipo se divide a partes iguales.\nQuien tenga más vida se ganará 6 puntos que se dividirán entre los ganadores.',
                visual: () => this.visualFinal()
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
        this.crearBoton(this.centerX, 620, 190, 56, 0x1a759f, 'VOLVER', () => this.scene.start('InicioSceneHalloween'));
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
    visualEquipos() {
        const ejemplos = [
            { nombre: 'Ana',   color: '#e63946', vida: 10, x: -170 },
            { nombre: 'Luis',  color: '#e63946', vida: 10, x: -85  },
            { nombre: 'Marta', color: '#2a9d8f', vida: 10, x: 45   },
            { nombre: 'Pau',   color: '#2a9d8f', vida: 10, x: 130  }
        ];
        ejemplos.forEach(j => {
            const c = this.crearTarjetaJugador(j, 70, 128, false);
            c.setPosition(j.x, 0);
            this.contenedorVisual.add(c);
        });
    }

    visualMonstruos() {
        const m1 = this.crearTarjetaMonstruo(MONSTRUOS_HALLOWEEN[0], 92, 134, true, 1);
        const m2 = this.crearTarjetaMonstruo(MONSTRUOS_HALLOWEEN[1], 92, 134, true, 2);
        const sep = this.add.rectangle(0, 0, 2, 120, 0x666666);
        const q1 = this.crearTarjetaMonstruo(MONSTRUOS_HALLOWEEN[2], 78, 114, false, null);
        const q2 = this.crearTarjetaMonstruo(MONSTRUOS_HALLOWEEN[3], 78, 114, false, null);

        m1.setPosition(-175, 0);
        m2.setPosition(-65, 0);
        q1.setPosition(70, 8);
        q2.setPosition(165, 8);

        this.contenedorVisual.add([m1, m2, sep, q1, q2]);
    }

    visualOrden() {
        const fila = [
            { nombre: '1º', color: '#e63946', vida: 15, x: -150 },
            { nombre: '2º', color: '#2a9d8f', vida: 12, x: -50  },
            { nombre: '3º', color: '#457b9d', vida: 8,  x: 50   },
            { nombre: '4º', color: '#e9c46a', vida: 5,  x: 150  }
        ];
        fila.forEach(j => {
            const c = this.crearTarjetaJugador(j, 72, 130, false);
            c.setPosition(j.x, 0);
            this.contenedorVisual.add(c);
        });
    }

    visualRepartoVida() {
        const antes1 = this.crearTarjetaJugador({ nombre: 'Ana',  color: '#e63946', vida: 10 }, 66, 118, false);
        const antes2 = this.crearTarjetaJugador({ nombre: 'Luis', color: '#e63946', vida: 10 }, 66, 118, false);
        const flecha = this.add.text(0, 0, '➜', { font: 'bold 34px Arial', color: '#ffd700' }).setOrigin(0.5);
        const desp1  = this.crearTarjetaJugador({ nombre: 'Ana',  color: '#e63946', vida: 19 }, 66, 118, false);
        const desp2  = this.crearTarjetaJugador({ nombre: 'Luis', color: '#e63946', vida: 1  }, 66, 118, false);

        antes1.setPosition(-175, 0);
        antes2.setPosition(-95, 0);
        desp1.setPosition(95, 0);
        desp2.setPosition(175, 0);

        this.contenedorVisual.add([antes1, antes2, flecha, desp1, desp2]);
    }

    visualArmas() {
        const armas = [
            { icono: '🗡', nombre: 'Daga\n3 (∞)',    x: -250 },
            { icono: '💣', nombre: 'Granada\n6',     x: -150 },
            { icono: '⚔',  nombre: 'Espada\n4 + 4',  x: -50  },
            { icono: '☠',  nombre: 'Veneno\n1 +1/t', x: 50   },
            { icono: '❄',  nombre: 'Hielo\n3 + inm', x: 150  },
            { icono: '🧨', nombre: 'Dinamita\n10',   x: 250  }
        ];
        armas.forEach(a => {
            const box = this.add.rectangle(a.x, 0, 86, 118, 0x2b074d).setStrokeStyle(2, 0xffd700);
            const ico = this.add.text(a.x, -22, a.icono, { font: '30px Arial' }).setOrigin(0.5);
            const txt = this.add.text(a.x, 26, a.nombre, { font: 'bold 13px Arial', color: '#fff', align: 'center' }).setOrigin(0.5);
            this.contenedorVisual.add([box, ico, txt]);
        });
    }

    visualRecompensa() {
        const monstruo = this.crearTarjetaMonstruo(MONSTRUOS_HALLOWEEN[1], 102, 144, true, 1);
        monstruo.setPosition(-120, 0);
        const flecha = this.add.text(0, 0, '➜', { font: 'bold 34px Arial', color: '#ffd700' }).setOrigin(0.5);
        const txt = this.add.text(145, 0, '+8 ♥ vida\n+ 💣 ⚔\n(recompensa)', {
            font: 'bold 20px Arial',
            color: '#aaffaa',
            align: 'center'
        }).setOrigin(0.5);

        this.contenedorVisual.add([monstruo, flecha, txt]);
    }

    visualFinal() {
        const j1 = this.crearTarjetaJugador({ nombre: 'Ana',  color: '#e63946', vida: 19 }, 66, 118, false);
        const j2 = this.crearTarjetaJugador({ nombre: 'Luis', color: '#e63946', vida: 1  }, 66, 118, false);
        const flecha = this.add.text(0, 0, '➜', { font: 'bold 34px Arial', color: '#ffd700' }).setOrigin(0.5);
        const r1 = this.crearTarjetaJugador({ nombre: 'Ana',  color: '#e63946', vida: 10 }, 66, 118, false);
        const r2 = this.crearTarjetaJugador({ nombre: 'Luis', color: '#e63946', vida: 10 }, 66, 118, false);

        j1.setPosition(-175, 0);
        j2.setPosition(-95, 0);
        r1.setPosition(95, 0);
        r2.setPosition(175, 0);

        this.contenedorVisual.add([j1, j2, flecha, r1, r2]);
    }
    crearTarjetaMonstruo(m, w, h, conDobleLinea, numSlot) {
        const c = this.add.container(0, 0);
        c.add(this.add.rectangle(0, 0, w, h, 0xaaaaaa).setStrokeStyle(2, 0xcccccc));
        if (conDobleLinea) {
            c.add(this.add.rectangle(0, 0, w + 8, h + 8).setStrokeStyle(2, 0xcccccc));
        }
        c.add(this.add.rectangle(0, -h * 0.37, w - 4, h * 0.22, 0x555555));
        c.add(this.add.text(0, -h * 0.37, `♥ ${m.vida}`, { font: `bold ${Math.round(w * 0.16)}px Arial`, color: '#fff' }).setOrigin(0.5));
        if (this.textures.exists(m.imagen)) {
            c.add(this.add.image(0, -2, m.imagen).setDisplaySize(w * 0.72, h * 0.48));
        } else {
            c.add(this.add.rectangle(0, -2, w * 0.72, h * 0.48, 0x444444));
            c.add(this.add.text(0, -2, m.id, { font: 'bold 12px Arial', color: '#fff' }).setOrigin(0.5));
        }
        c.add(this.add.text(0, h * 0.36, (m.iconos || []).join(' '), { font: `${Math.round(w * 0.2)}px Arial`, color: '#ffd700' }).setOrigin(0.5));
        if (numSlot) {
            c.add(this.add.text(-w / 2 + 12, -h / 2 + 12, `${numSlot}`, {
                font: 'bold 12px Arial', color: '#ffd700', backgroundColor: '#120124', padding: { x: 4, y: 2 }
            }).setOrigin(0.5));
        }
        return c;
    }

    crearTarjetaJugador(j, w, h, conDobleLinea) {
        const c = this.add.container(0, 0);
        const colorEquipo = Phaser.Display.Color.HexStringToColor(j.color || '#888888').color;
        c.add(this.add.rectangle(0, 0, w, h, 0x160229).setStrokeStyle(2, 0xffffff));
        if (conDobleLinea) {
            c.add(this.add.rectangle(0, 0, w + 6, h + 6).setStrokeStyle(2, 0xffd700));
        }
        c.add(this.add.rectangle(0, -h * 0.36, w - 4, h * 0.24, colorEquipo));
        c.add(this.add.text(0, -h * 0.36, `♥${j.vida}`, { font: 'bold 13px Arial', color: '#fff' }).setOrigin(0.5));
        c.add(this.add.rectangle(0, 2, w - 12, w - 12, 0x3b096b));
        c.add(this.add.text(0, h * 0.37, j.nombre, { font: 'bold 12px Arial', color: '#fff' }).setOrigin(0.5));
        return c;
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