export default class Halloween extends Phaser.Scene {

    constructor() {
        super({ key: 'Halloween' });
    }

    preload() {
        const nombres = [
            'Calabaza', 'Antarbol', 'Bruja', 'Dracula', 'Demonio', 'Momia',
            'Zombie', 'Alien', 'Gargola', 'Payaso', 'Oni', 'Medusa', 'Parca'
        ];
        nombres.forEach(n => {
            this.load.image(n, `./assets/monstruos/${n}.png`);
        });
        for (let i = 1; i <= 14; i++) {
            this.load.image(`perfil${i}`, `./assets/jugadores/perfil${i}.png`);
        }
    }

    create() {
        this.estado = null;

        this.txtTitulo = this.add.text(450, 22, 'MONSTRUO DE HALLOWEEN', {
            font: 'bold 22px Arial',
            color: '#ffd700'
        }).setOrigin(0.5);

        this.txtSubtitulo = this.add.text(450, 48, 'Esperando a que el Maestro forme los equipos...', {
            font: '15px Arial',
            color: '#dddddd'
        }).setOrigin(0.5);

        this.contenedorMonstruos = this.add.container(0, 0);
        this.contenedorJugadores = this.add.container(0, 0);
        this.contenedorEventos = this.add.container(450, 315);

        this.client = this.registry.get('client');
        if (this.client) {
            this.client.suscribirHalloween((estado) => this.renderizar(estado));
        }
    }

    renderizar(estado) {
        this.estado = estado;
        this.contenedorMonstruos.removeAll(true);
        this.contenedorJugadores.removeAll(true);
        this.contenedorEventos.removeAll(true);

        if (estado.fase === 'EQUIPOS') {
            this.txtSubtitulo.setText('Formando equipos...');
            this.dibujarFilaJugadores(estado.jugadores || [], false);
            return;
        }

        if (estado.fase === 'FIN') {
            this.txtTitulo.setText('¡FIN DE LA PARTIDA!');
            this.txtSubtitulo.setText('Puntuación final de los jugadores');
            const ordenados = [...(estado.jugadores || [])].sort((a, b) => b.puntos - a.puntos);
            this.dibujarFilaJugadores(ordenados, false, true);
            if (estado.eventosRonda && estado.eventosRonda.length > 0) {
                this.dibujarEventos(estado.eventosRonda);
            }
            return;
        }

        this.txtTitulo.setText(`RONDA ${estado.rondaActual}`);
        const sub = {
            REPARTO_VIDA: 'Los equipos están decidiendo cómo repartir su vida',
            ATAQUES:      'Elige tu ataque',
            RESOLUCION:   'Resultado de la ronda'
        };
        this.txtSubtitulo.setText(sub[estado.fase] || '');

        this.dibujarMonstruos(estado.slotsActivos || [], estado.colaReserva || []);
        this.dibujarFilaJugadores(estado.jugadores || [], true);

        if (estado.fase === 'RESOLUCION' && estado.eventosRonda && estado.eventosRonda.length > 0) {
            this.dibujarEventos(estado.eventosRonda);
        }
    }

    dibujarMonstruos(slotsActivos, colaReserva) {
        const cardW = 104, cardH = 148, gap = 14;
        const startX = 78;
        const y = 170;

        for (let i = 0; i < 3; i++) {
            const m = slotsActivos[i];
            const x = startX + i * (cardW + gap);
            if (m) {
                const card = this.crearTarjetaMonstruo(m, cardW, cardH, true, i + 1);
                card.setPosition(x, y);
                this.contenedorMonstruos.add(card);
            } else {
                const vacio = this.add.rectangle(x, y, cardW, cardH, 0x1a0130, 0.5)
                    .setStrokeStyle(2, 0x555555);
                this.contenedorMonstruos.add(vacio);
            }
        }
        //Separador
        const sep = this.add.rectangle(400, y, 2, 140, 0x666666);
        this.contenedorMonstruos.add(sep);

        const colaVisible = colaReserva.slice(0, 4);
        const qW = 92, qH = 132, qGap = 12;
        const qStartX = 468;

        this.add.text(qStartX + 165, 88, `COLA VISIBLE (+${Math.max(0, colaReserva.length - 4)} en reserva)`, {
            font: 'bold 12px Arial',
            color: '#bbbbbb'
        }).setOrigin(0.5);

        colaVisible.forEach((m, i) => {
            const card = this.crearTarjetaMonstruo(m, qW, qH, false, null);
            card.setPosition(qStartX + i * (qW + qGap), y + 6);
            this.contenedorMonstruos.add(card);
        });
        const txtCola = this.add.text(qStartX + 165, 88, `COLA VISIBLE (+${Math.max(0, colaReserva.length - 4)} en reserva)`, {
            font: 'bold 12px Arial',
            color: '#bbbbbb'
        }).setOrigin(0.5);
        this.contenedorMonstruos.add(txtCola);
    }

    crearTarjetaMonstruo(m, w, h, conDobleLinea, numSlot) {
        const c = this.add.container(0, 0);
        const fondo = this.add.rectangle(0, 0, w, h, 0xaaaaaa).setStrokeStyle(2, 0xcccccc);
        c.add(fondo);
        if (conDobleLinea) {
            const bordeExterno = this.add.rectangle(0, 0, w + 8, h + 8).setStrokeStyle(2, 0xcccccc);
            c.add(bordeExterno);
        }
        const header = this.add.rectangle(0, -h * 0.37, w - 4, h * 0.22, 0x555555);
        const txtVida = this.add.text(0, -h * 0.37, `♥ ${m.vidaMax}`, {
            font: `bold ${Math.round(w * 0.16)}px Arial`,
            color: '#ffffff'
        }).setOrigin(0.5);
        c.add([header, txtVida]);
        if (this.textures.exists(m.imagen)) {
            const img = this.add.image(0, -2, m.imagen).setDisplaySize(w * 0.72, h * 0.48);
            c.add(img);
        } else {
            const placeholder = this.add.rectangle(0, -2, w * 0.72, h * 0.48, 0x444444);
            const txtNombre = this.add.text(0, -2, m.id, {
                font: 'bold 12px Arial',
                color: '#ffffff'
            }).setOrigin(0.5);
            c.add([placeholder, txtNombre]);
        }

        // Recompensa abajo (en lugar del nombre)
        const txtRec = this.add.text(0, h * 0.36, (m.iconos || []).join(' '), {
            font: `${Math.round(w * 0.20)}px Arial`,
            color: '#ffd700'
        }).setOrigin(0.5);
        c.add(txtRec);

        if (numSlot) {
            const badge = this.add.text(-w / 2 + 12, -h / 2 + 12, `${numSlot}`, {
                font: 'bold 12px Arial',
                color: '#ffd700',
                backgroundColor: '#120124',
                padding: { x: 4, y: 2 }
            }).setOrigin(0.5);
            c.add(badge);
        }

        return c;
    }

    dibujarFilaJugadores(jugadores, marcarUltimos) {
        const total = jugadores.length;
        if (total === 0) return;

        // 14 tarjetas en una sola fila
        const w = 56;
        const h = 112;
        const gap = 6;
        const totalW = total * w + (total - 1) * gap;
        const startX = (900 - totalW) / 2 + w / 2;
        const y = 575;

        jugadores.forEach((j, idx) => {
            const esObjetivo = marcarUltimos && idx >= total - 2;
            const card = this.crearTarjetaJugador(j, w, h, esObjetivo);
            card.setPosition(startX + idx * (w + gap), y);
            this.contenedorJugadores.add(card);
        });
    }

    crearTarjetaJugador(j, w, h, conDobleLinea) {
        const c = this.add.container(0, 0);
        const colorEquipo = Phaser.Display.Color.HexStringToColor(j.color || '#888888').color;
        const fondo = this.add.rectangle(0, 0, w, h, 0x160229).setStrokeStyle(2, 0xffffff);
        c.add(fondo);
        if (conDobleLinea) {
            const bordeExterno = this.add.rectangle(0, 0, w + 6, h + 6).setStrokeStyle(2, 0xffd700);
            c.add(bordeExterno);
        }
        const header = this.add.rectangle(0, -h * 0.36, w - 4, h * 0.24, colorEquipo);
        const txtVida = this.add.text(0, -h * 0.36, `♥${j.vida}`, {
            font: 'bold 12px Arial',
            color: '#ffffff'
        }).setOrigin(0.5);
        c.add([header, txtVida]);
        if (this.textures.exists(j.imagen)) {
            const img = this.add.image(0, 2, j.imagen).setDisplaySize(w - 8, w - 8);
            c.add(img);
        } else {
            const box = this.add.rectangle(0, 2, w - 10, w - 10, 0x3b096b);
            c.add(box);
        }
        const txtNombre = this.add.text(0, h * 0.37, j.nombre.slice(0, 7), {
            font: 'bold 10px Arial',
            color: '#ffffff'
        }).setOrigin(0.5);
        c.add(txtNombre);

        return c;
    }

    dibujarEventos(eventos) {
        const bg = this.add.rectangle(0, 0, 780, 120, 0x120124, 0.92)
            .setStrokeStyle(2, 0xffd700);
        this.contenedorEventos.add(bg);

        eventos.slice(0, 4).forEach((ev, i) => {
            const txt = this.add.text(0, -36 + i * 24, ev.texto, {
                font: 'bold 14px Arial',
                color: '#ffffff'
            }).setOrigin(0.5);
            this.contenedorEventos.add(txt);
        });
    }
}