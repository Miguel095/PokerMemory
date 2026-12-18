import Minigametimer from './GameObjects/MinigameTimer.js';

export default class poker extends Phaser.Scene {

    constructor() {
        super({ key: 'poker' });
    }
    preload() {
        for (let i = 1; i <= 14; i++) {
            this.load.image(`perfil${i}`, `./assets/jugadores/perfil${i}.png`);
        }
    }

    create() {
        const centerX = this.scale.width / 2;       // 450
        const centerY = this.scale.height / 2 + 15; // 365

        this.hexLabels = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'A', 'B', 'C', 'D', 'E', 'F'];

        this.rondaActual = 1;
        this.totalRondas = 10;
        this.jugadores = [];
        this.faseActual = -1;
        this.estadoServidor = '';
        this.rondaSincronizada = -1;

        this.crearBarraRondas();

        // 4x4
        this.cardW = 105;
        this.cardH = 145;
        const pad = 16;
        const cols = 4;
        const rows = 4;

        const offsetX = -((cols - 1) * (this.cardW + pad)) / 2;
        const offsetY = -((rows - 1) * (this.cardH + pad)) / 2;

        this.conjuntoGrid = this.add.container(centerX, centerY);
        this.cartasGrid = [];

        for (let row = 0; row < rows; row++) {
            for (let col = 0; col < cols; col++) {
                const index = row * cols + col;
                const x = offsetX + col * (this.cardW + pad);
                const y = offsetY + row * (this.cardH + pad);

                const cartaSlot = this.add.container(x, y);

                const reverso = this.add.container(0, 0);
                const rect = this.add.rectangle(0, 0, this.cardW, this.cardH, 0x1a759f).setStrokeStyle(3, 0xffffff);
                const hexText = this.add.text(0, 0, this.hexLabels[index], {
                    font: 'bold 34px Arial',
                    color: '#ffffff',
                }).setOrigin(0.5);
                reverso.add([rect, hexText]);
                reverso.setVisible(false);

                cartaSlot.add(reverso);
                this.conjuntoGrid.add(cartaSlot);
                this.cartasGrid.push({
                    datos: null,
                    slot: cartaSlot,
                    cartaCara: null,
                    reverso,
                    bocaArriba: true,
                    hex: this.hexLabels[index]
                });
            }
        }

        // COMUNITARIAS
        this.comunW = 120;
        this.comunH = 165;
        const comunGap = 25;

        this.conjuntoComun = this.add.container(690, centerY);
        this.conjuntoComun.setAlpha(0);
        this.cartasComunes = [];

        const comunOffsetY = -1 * ((3 - 1) * (this.comunH + comunGap)) / 2;

        for (let i = 0; i < 3; i++) {
            const y = comunOffsetY + i * (this.comunH + comunGap);
            const cartaSlot = this.add.container(0, y);

            const reverso = this.add.container(0, 0);
            const rect = this.add.rectangle(0, 0, this.comunW, this.comunH, 0x3b096b).setStrokeStyle(3, 0xffd700);
            const label = this.add.text(0, 0, '?', {
                font: 'bold 38px Arial',
                color: '#ffd700'
            }).setOrigin(0.5);
            reverso.add([rect, label]);

            cartaSlot.add(reverso);
            this.conjuntoComun.add(cartaSlot);

            this.cartasComunes.push({
                datos: null,
                slot: cartaSlot,
                cartaCara: null,
                reverso,
                bocaArriba: false
            });
        }

        // RANKING ENTRE RONDAS
        this.conjuntoRanking = this.add.container(centerX, centerY);
        this.conjuntoRanking.setAlpha(0);
        this.conjuntoRanking.setVisible(false);

        // Cartel de espera cuando acaba el tiempo de selección
        this.textoEspera = this.add.text(690, 655, 'Esperando al Maestro...', {
            font: 'bold 18px Arial',
            color: '#ffd700',
            backgroundColor: '#120124',
            padding: { x: 12, y: 6 }
        }).setOrigin(0.5).setVisible(false);

        // Conectamos con la instancia de Client guardada en InicioScene
        this.client = this.registry.get('client');
        if (this.client) {
            this.client.suscribirEstado((estado) => this.sincronizarConServidor(estado));
        }
    }

    /**
     * Reacciona a cada estado enviado por el servidor desde el Maestro
     */
    sincronizarConServidor(data) {
        this.rondaActual = data.rondaActual;
        this.totalRondas = data.totalRondas;
        this.jugadores = data.jugadores || [];
        this.actualizarBarraRondas();

        // Si ha cambiado de ronda o es la primera vez que recibimos cartas, actualizamos los dibujos
        if (
            data.cartasGrid && data.cartasGrid.length === 16 &&
            (this.rondaSincronizada !== data.rondaActual || this.cartasGrid[0].datos === null)
        ) {
            this.rondaSincronizada = data.rondaActual;
            this.aplicarCartasRecibidas(data.cartasGrid, data.cartasComunes);
        }

        if (this.estadoServidor === data.estado) return;
        this.estadoServidor = data.estado;

        switch (data.estado) {
            case 'ESPERANDO':
                this.timerActivo = false;
                this.timer.updateBar(0);
                this.textoEspera.setVisible(false);
                this.Fase(3, true); // Ranking inicial sin empezar
                break;

            case 'FASE_0':
                this.textoEspera.setVisible(false);
                this.Fase(0);
                break;

            case 'FASE_3':
                this.timerActivo = false;
                this.timer.updateBar(0);
                this.textoEspera.setVisible(false);
                this.Fase(3, false);
                break;

            case 'FIN_PARTIDA':
                this.timerActivo = false;
                this.textoRonda.setText('¡FIN!');
                this.textoRonda.setColor('#00ff88');
                this.Fase(3, false);
                break;
        }
    }

    /**
     * Pinta las 19 cartas exactas enviadas por el Maestro
     */
    aplicarCartasRecibidas(datosGrid, datosComunes) {
        this.cartasGrid.forEach((item, i) => {
            const datosCarta = datosGrid[i];
            item.datos = datosCarta;

            if (item.cartaCara) item.cartaCara.destroy();

            const nuevaCara = this.createPokerCard(datosCarta.palo, datosCarta.valor, this.cardW, this.cardH);
            item.slot.addAt(nuevaCara, 0);
            item.cartaCara = nuevaCara;

            item.cartaCara.setVisible(true);
            item.reverso.setVisible(false);
            item.bocaArriba = true;
            item.slot.setScale(1, 1);
        });

        this.cartasComunes.forEach((item, i) => {
            const datosComun = datosComunes[i];
            item.datos = datosComun;

            if (item.cartaCara) item.cartaCara.destroy();

            const nuevaCara = this.createPokerCard(datosComun.palo, datosComun.valor, this.comunW, this.comunH);
            nuevaCara.setVisible(false);
            item.slot.addAt(nuevaCara, 0);
            item.cartaCara = nuevaCara;

            item.reverso.setVisible(true);
            item.bocaArriba = false;
            item.slot.setScale(1, 1);
        });
    }

    crearBarraRondas() {
        this.textoRonda = this.add.text(20, 24, `RONDA ${this.rondaActual}/${this.totalRondas}`, {
            font: 'bold 20px Arial',
            color: '#ffd700'
        }).setOrigin(0, 0.5);

        this.timer = new Minigametimer(this, 165, 14, 30000);
        this.timer.updateBar(0);
    }

    actualizarBarraRondas() {
        this.textoRonda.setText(`RONDA ${this.rondaActual}/${this.totalRondas}`);
    }

    iniciarCuentaAtras(duracionMs) {
        this.tiempoPasado = 0;
        this.timerActivo = true;
        this.timer.maxTime = duracionMs;
        this.timer.updateBar(0);
    }

    update(time, delta) {
        if (!this.timerActivo) return;

        this.tiempoPasado += delta;

        if (this.tiempoPasado >= this.timer.maxTime) {
            this.tiempoPasado = this.timer.maxTime;
            this.timer.updateBar(this.tiempoPasado);
            this.timerActivo = false;

            // Flujo automático del espectador:
            // Fase 0 (30s) -> Fase 1 (5s) -> Fase 2 (15s) -> Espera al Maestro
            if (this.faseActual === 0) {
                this.Fase(1);
            } else if (this.faseActual === 1) {
                this.Fase(2);
            } else if (this.faseActual === 2) {
                this.textoEspera.setVisible(true);
            }
        } else {
            this.timer.updateBar(this.tiempoPasado);
        }
    }

    crearFichaJugador(jugador, posicion, w, h) {
        const slot = this.add.container(0, 0);
        const colorBorde = posicion === 1 ? 0xffd700 : (posicion === 2 ? 0xc0c0c0 : (posicion === 3 ? 0xcd7f32 : 0xffffff));

        const fondo = this.add.rectangle(0, 0, w, h, 0x160229, 0.9)
            .setStrokeStyle(2, colorBorde);

        const txtPuntos = this.add.text(0, -h * 0.37, `${jugador.puntos} pts`, {
            font: 'bold 16px Arial',
            color: '#aaffaa'
        }).setOrigin(0.5);

        const imgSize = 74;
        let avatar;
        if (this.textures.exists(jugador.imagen)) {
            avatar = this.add.image(0, 0, jugador.imagen).setDisplaySize(imgSize, imgSize);
        } else {
            avatar = this.add.rectangle(0, 0, imgSize, imgSize, 0x3b096b)
                .setStrokeStyle(2, colorBorde);
        }

        const marcoImg = this.add.rectangle(0, 0, imgSize, imgSize)
            .setStrokeStyle(2, colorBorde);

        const txtNombre = this.add.text(0, h * 0.36, jugador.nombre, {
            font: 'bold 14px Arial',
            color: '#ffffff'
        }).setOrigin(0.5);

        slot.add([fondo, txtPuntos, avatar, marcoImg, txtNombre]);
        return slot;
    }

    mostrarRanking(esInicio = false) {
        this.conjuntoRanking.removeAll(true);

        const listaOrdenada = [...this.jugadores].sort((a, b) => b.puntos - a.puntos).slice(0, 15);
        const total = listaOrdenada.length;
        if (total === 0) return;

        const textoTitulo = esInicio
            ? 'ESPERANDO INICIO DE PARTIDA...'
            : `CLASIFICACIÓN - RONDA ${this.rondaActual}`;

        const titulo = this.add.text(0, -235, textoTitulo, {
            font: 'bold 28px Arial',
            color: '#ffd700'
        }).setOrigin(0.5);
        this.conjuntoRanking.add(titulo);

        const itemW = 92;
        const itemH = 165;
        const gapX = 14;
        const gapY = 35;

        const numFilas = total > 1 ? 2 : 1;
        const fila1Count = Math.ceil(total / numFilas);
        const fila2Count = total - fila1Count;
        const filas = numFilas === 2 ? [fila1Count, fila2Count] : [fila1Count];

        const startY = -((numFilas - 1) * (itemH + gapY)) / 2 + 15;
        let idxJugador = 0;

        filas.forEach((cantidadEnFila, filaIdx) => {
            const startX = -((cantidadEnFila - 1) * (itemW + gapX)) / 2;
            const y = startY + filaIdx * (itemH + gapY);

            for (let col = 0; col < cantidadEnFila; col++) {
                const jugador = listaOrdenada[idxJugador];
                const posicion = idxJugador + 1;
                const x = startX + col * (itemW + gapX);

                const cardPerfil = this.crearFichaJugador(jugador, posicion, itemW, itemH);
                cardPerfil.setPosition(x, y);
                this.conjuntoRanking.add(cardPerfil);

                idxJugador++;
            }
        });
    }

    voltearCarta(item, mostrarCara, delay = 0) {
        if (item.bocaArriba === mostrarCara) return;
        item.bocaArriba = mostrarCara;

        this.tweens.killTweensOf(item.slot);
        this.tweens.add({
            targets: item.slot,
            scaleX: 0,
            duration: 150,
            delay: delay,
            ease: 'Quad.easeIn',
            onComplete: () => {
                item.cartaCara.setVisible(mostrarCara);
                item.reverso.setVisible(!mostrarCara);

                this.tweens.add({
                    targets: item.slot,
                    scaleX: 1,
                    duration: 150,
                    ease: 'Quad.easeOut'
                });
            }
        });
    }

    Fase(nuevaFase, esInicio = false) {
        this.faseActual = nuevaFase;
        const centerX = this.scale.width / 2;

        this.tweens.killTweensOf([this.conjuntoGrid, this.conjuntoComun, this.conjuntoRanking]);

        if (this.faseActual !== 3) {
            this.conjuntoGrid.setVisible(true);
            this.conjuntoGrid.setAlpha(1);

            if (this.conjuntoRanking.visible) {
                this.tweens.add({
                    targets: this.conjuntoRanking,
                    alpha: 0,
                    duration: 250,
                    onComplete: () => {
                        if (this.faseActual !== 3) {
                            this.conjuntoRanking.setVisible(false);
                        }
                    }
                });
            }
        }

        switch (this.faseActual) {
            case 0:
                this.iniciarCuentaAtras(30000);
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
                this.iniciarCuentaAtras(5000);
                this.tweens.add({
                    targets: this.conjuntoGrid,
                    x: 280,
                    duration: 500,
                    ease: 'Power2'
                });
                this.tweens.add({
                    targets: this.conjuntoComun,
                    alpha: 1,
                    duration: 500,
                    delay: 150,
                    ease: 'Power2'
                });
                this.cartasGrid.forEach((item, i) => this.voltearCarta(item, false, 450 + i * 15));
                this.cartasComunes.forEach((item, i) => this.voltearCarta(item, false, i * 50));
                break;

            case 2:
                this.iniciarCuentaAtras(15000);
                this.conjuntoGrid.x = 280;
                this.conjuntoComun.setAlpha(1);
                this.cartasComunes.forEach((item, i) => this.voltearCarta(item, true, i * 100));
                break;

            case 3:
                this.tweens.add({
                    targets: [this.conjuntoGrid, this.conjuntoComun],
                    alpha: 0,
                    duration: 300,
                    ease: 'Power2',
                    onComplete: () => {
                        if (this.faseActual === 3) {
                            this.conjuntoGrid.setVisible(false);
                        }
                    }
                });

                this.mostrarRanking(esInicio);
                this.conjuntoRanking.setVisible(true);
                this.conjuntoRanking.setAlpha(0);
                this.tweens.add({
                    targets: this.conjuntoRanking,
                    alpha: 1,
                    duration: 400,
                    delay: 200,
                    ease: 'Power2'
                });
                break;
        }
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
}