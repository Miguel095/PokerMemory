export default class Mancala extends Phaser.Scene {

    constructor() {
        super({ key: 'Mancala' });
    }

    preload() {
        for (let i = 1; i <= 14; i++) {
            this.load.image(`perfil${i}`, `./assets/jugadores/perfil${i}.png`);
        }
    }

    create() {
        this.txtTitulo = this.add.text(450, 32, 'MANCALA', {
            font: 'bold 28px Arial',
            color: '#ffd700'
        }).setOrigin(0.5);

        this.txtSubtitulo = this.add.text(450, 66, 'Puntos por colores', {
            font: '16px Arial',
            color: '#dddddd'
        }).setOrigin(0.5);

        this.contenedorRanking = this.add.container(0, 0);

        this.client = this.registry.get('client');
        if (this.client) {
            this.client.suscribirMancala((estado) => this.renderizar(estado));
        }
    }

    renderizar(estado) {
        this.contenedorRanking.removeAll(true);
        const jugadores = [...(estado.jugadores || [])];

        if (estado.fase === 'JUGANDO') {
            this.txtTitulo.setText('PUNTUACION MANCALA');
            this.txtSubtitulo.setText('');
            jugadores.sort((a, b) => b.puntosPrevios - a.puntosPrevios || a.id - b.id);
        } else if (estado.fase === 'FIN_MANCALA') {
            this.txtTitulo.setText('FIN DEL MANCALA');
            this.txtSubtitulo.setText('Puntuación: Mínimo − (Máximo − Mínimo)');
            jugadores.sort((a, b) => b.scoreMancala - a.scoreMancala || b.puntosPrevios - a.puntosPrevios);
        } else if (estado.fase === 'FINAL_COMPETICION') {
            this.txtTitulo.setText('¡CLASIFICACIÓN FINAL (3 JUEGOS)!');
            this.txtSubtitulo.setText('Puntos previos + ajustes del Mancala');
            jugadores.sort((a, b) => b.puntosTotales - a.puntosTotales || b.scoreMancala - a.scoreMancala);
        }

        const colW = 415;
        const rowH = 68;
        const gapY = 12;
        const startY = 135;

        jugadores.forEach((j, idx) => {
            const col = idx < 6 ? 0 : 1;
            const row = idx < 6 ? idx : idx - 6;
            const x = col === 0 ? 230 : 670;
            const y = startY + row * (rowH + gapY);

            const fila = this.crearFilaJugador(j, idx + 1, colW, rowH, estado.fase);
            fila.setPosition(x, y);
            this.contenedorRanking.add(fila);
        });
    }

    crearFilaJugador(j, pos, w, h, fase) {
        const c = this.add.container(0, 0);
        const colorBorde = pos === 1 ? 0xffd700 : (pos === 2 ? 0xc0c0c0 : (pos === 3 ? 0xcd7f32 : 0x6a1b9a));

        c.add(this.add.rectangle(0, 0, w, h, 0x160229, 0.95).setStrokeStyle(2, colorBorde));

        // Posición
        c.add(this.add.text(-w / 2 + 22, 0, `${pos}º`, {
            font: 'bold 18px Arial',
            color: pos <= 3 ? '#ffd700' : '#ffffff'
        }).setOrigin(0.5));

        // Perfil
        if (this.textures.exists(j.imagen)) {
            c.add(this.add.image(-w / 2 + 64, 0, j.imagen).setDisplaySize(44, 44));
        } else {
            c.add(this.add.rectangle(-w / 2 + 64, 0, 44, 44, 0x3b096b).setStrokeStyle(1, colorBorde));
        }

        // Nombre
        c.add(this.add.text(-w / 2 + 96, -12, j.nombre, {
            font: 'bold 16px Arial',
            color: '#ffffff'
        }).setOrigin(0, 0.5));

        // Puntos previos
        c.add(this.add.text(-w / 2 + 96, 12, `Prev: ${j.puntosPrevios} pts`, {
            font: '12px Arial',
            color: '#bbbbbb'
        }).setOrigin(0, 0.5));

        // Zona derecha
        if (fase === 'JUGANDO') {
            this.dibujarPill(c, 55,  0, '#e63946', j.rojo);
            this.dibujarPill(c, 115, 0, '#2a9d8f', j.verde);
            this.dibujarPill(c, 175, 0, '#457b9d', j.azul);
        } else if (fase === 'FIN_MANCALA') {
            c.add(this.add.text(90, -14, `R:${j.rojo} V:${j.verde} A:${j.azul}`, {
                font: '11px Arial',
                color: '#cccccc'
            }).setOrigin(0.5));
            c.add(this.add.text(90, 12, `Score: ${j.scoreMancala}`, {
                font: 'bold 20px Arial',
                color: j.scoreMancala < 0 ? '#ff6b6b' : '#ffd700'
            }).setOrigin(0.5));
        } else if (fase === 'FINAL_COMPETICION') {
            const signo = j.bonusFinal >= 0 ? `+${j.bonusFinal}` : `${j.bonusFinal}`;
            c.add(this.add.text(105, -14, `J3: ${j.scoreMancala} (${signo})`, {
                font: '12px Arial',
                color: j.bonusFinal < 0 ? '#ff6b6b' : '#aaffaa'
            }).setOrigin(0.5));
            c.add(this.add.text(105, 12, `TOTAL: ${j.puntosTotales}`, {
                font: 'bold 20px Arial',
                color: '#ffd700'
            }).setOrigin(0.5));
        }

        return c;
    }

    dibujarPill(container, x, y, hexColor, valor) {
        const col = Phaser.Display.Color.HexStringToColor(hexColor).color;
        container.add(this.add.rectangle(x, y, 50, 34, col).setStrokeStyle(1.5, 0xffffff));
        container.add(this.add.text(x, y, `${valor}`, {
            font: 'bold 16px Arial',
            color: '#ffffff'
        }).setOrigin(0.5));
    }
}