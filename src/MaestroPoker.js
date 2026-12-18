import PokerEvaluator from './utils/PokerEvaluator.js';

export default class MaestroScene extends Phaser.Scene {

    constructor() {
        super({ key: 'MaestroPoker' });
    }

    create() {
        this.hexLabels = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'A', 'B', 'C', 'D', 'E', 'F'];
        this.client = this.registry.get('client');

        // Estado local sincronizado con el servidor
        this.estadoServidor = {
            estado: 'ESPERANDO',
            rondaActual: 1,
            totalRondas: 10,
            cartasGrid: [],
            cartasComunes: [],
            jugadores: []
        };

        this.txtCabecera = this.add.text(20, 22, 'PANEL MAESTRO - RONDA 1/10', {
            font: 'bold 20px Arial',
            color: '#ffd700'
        }).setOrigin(0, 0.5);

        this.btnPrincipal = this.crearBoton(680, 32, 380, 44, 0x2a9d8f, 'EMPEZAR RONDA 1', () => {
            this.accionBotonPrincipal();
        });

        this.cardW = 86;
        this.cardH = 116;
        const pad = 10;
        const cols = 4;
        const rows = 4;

        this.conjuntoGrid = this.add.container(225, 310);
        this.slotsGrid = [];

        const offsetX = -((cols - 1) * (this.cardW + pad)) / 2;
        const offsetY = -((rows - 1) * (this.cardH + pad)) / 2;

        for (let row = 0; row < rows; row++) {
            for (let col = 0; col < cols; col++) {
                const index = row * cols + col;
                const x = offsetX + col * (this.cardW + pad);
                const y = offsetY + row * (this.cardH + pad);

                const slot = this.add.container(x, y);

                // Chapita con el índice hexadecimal (0-F) para consulta rápida del maestro
                const badgeBg = this.add.rectangle(this.cardW * 0.30, -this.cardH * 0.34, 24, 24, 0x1a759f)
                    .setStrokeStyle(2, 0xffffff);
                const badgeTxt = this.add.text(this.cardW * 0.30, -this.cardH * 0.34, this.hexLabels[index], {
                    font: 'bold 15px Arial',
                    color: '#ffffff'
                }).setOrigin(0.5);

                slot.add([badgeBg, badgeTxt]);
                this.conjuntoGrid.add(slot);
                this.slotsGrid.push({ slot, cartaCara: null, badgeBg, badgeTxt });
            }
        }

        this.comunW = 84;
        this.comunH = 112;
        this.conjuntoComun = this.add.container(225, 622);
        this.slotsComunes = [];

        for (let i = 0; i < 3; i++) {
            const x = (i - 1) * (this.comunW + 18);
            const slot = this.add.container(x, 0);

            const marco = this.add.rectangle(0, 0, this.comunW + 6, this.comunH + 6, 0x3b096b)
                .setStrokeStyle(2, 0xffd700);
            slot.add(marco);

            this.conjuntoComun.add(slot);
            this.slotsComunes.push({ slot, cartaCara: null });
        }

        this.crearPanelRespuestasDOM();

        // Limpiamos el panel DOM si salimos de la escena
        this.events.on('shutdown', () => this.destruirPanelDOM());
        this.events.on('destroy', () => this.destruirPanelDOM());

        // Suscripción a Socket.IO
        if (this.client) {
            this.client.suscribirEstado((estado) => this.sincronizarConServidor(estado));
        }
    }

    /**
     * Crea un panel superpuesto bien alineado a la derecha del canvas para escribir códigos 0-F rápido
     */
    crearPanelRespuestasDOM() {
        this.destruirPanelDOM();

        const canvasBounds = this.game.canvas.getBoundingClientRect();

        this.panelDiv = document.createElement('div');
        this.panelDiv.id = 'panel-maestro-dom';
        Object.assign(this.panelDiv.style, {
            position: 'fixed',
            left: `${canvasBounds.left + 470}px`,
            top: `${canvasBounds.top + 68}px`,
            width: '410px',
            height: '612px',
            backgroundColor: 'rgba(18, 1, 36, 0.95)',
            border: '2px solid #ffd700',
            borderRadius: '8px',
            padding: '10px',
            boxSizing: 'border-box',
            overflowY: 'auto',
            color: '#ffffff',
            fontFamily: 'Arial, sans-serif',
            zIndex: '1000'
        });

        document.body.appendChild(this.panelDiv);

        // Reposicionar si se redimensiona la ventana
        this.onResizeHandler = () => {
            if (!this.panelDiv) return;
            const b = this.game.canvas.getBoundingClientRect();
            this.panelDiv.style.left = `${b.left + 470}px`;
            this.panelDiv.style.top = `${b.top + 68}px`;
        };
        window.addEventListener('resize', this.onResizeHandler);
    }

    destruirPanelDOM() {
        if (this.panelDiv && this.panelDiv.parentNode) {
            this.panelDiv.parentNode.removeChild(this.panelDiv);
        }
        this.panelDiv = null;
        if (this.onResizeHandler) {
            window.removeEventListener('resize', this.onResizeHandler);
        }
    }

    renderizarListaJugadoresDOM() {
        if (!this.panelDiv) return;
        const jugadores = this.estadoServidor.jugadores || [];
        const enRondaActiva = this.estadoServidor.estado === 'FASE_0';

        let html = `
            <div style="font-size:13px; color:#ffd700; margin-bottom:8px; font-weight:bold; display:flex; justify-content:space-between;">
                <span>JUGADOR (PTS)</span>
                <span>2 CARTAS (0-F) &nbsp;|&nbsp; JUGADA</span>
            </div>
        `;

        jugadores.forEach((jug, idx) => {
            html += `
                <div id="fila-jug-${idx}" style="display:flex; align-items:center; justify-content:space-between; padding:5px 6px; margin-bottom:4px; background:#2b074d; border-radius:5px; border:1px solid #4a148c;">
                    <div style="width:130px; font-size:13px; font-weight:bold; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">
                        ${jug.nombre} <span style="color:#aaffaa;">(${jug.puntos})</span>
                    </div>
                    <input
                        type="text"
                        maxlength="2"
                        data-idx="${idx}"
                        class="input-hex-maestro"
                        placeholder="ej. 3A"
                        ${!enRondaActiva ? 'disabled' : ''}
                        style="width:58px; text-align:center; text-transform:uppercase; font-weight:bold; font-size:15px; padding:3px; border-radius:4px; border:2px solid #888; background:#120124; color:#fff;"
                    />
                    <div id="jugada-txt-${idx}" style="width:165px; text-align:right; font-size:12px; color:#ccc;">
                        ${enRondaActiva ? 'Pendiente...' : '-'}
                    </div>
                </div>
            `;
        });

        this.panelDiv.innerHTML = html;

        // Escuchar escritura en tiempo real en cada caja
        const inputs = this.panelDiv.querySelectorAll('.input-hex-maestro');
        inputs.forEach(inp => {
            inp.addEventListener('input', () => {
                // Filtrar solo caracteres hexadecimales 0-9 y A-F
                inp.value = inp.value.toUpperCase().replace(/[^0-9A-F]/g, '');
                this.recalcularJugadasEnTiempoReal();
            });
        });

        this.recalcularJugadasEnTiempoReal();
    }

    /**
     * Evalúa al instante las respuestas introducidas y marca quién gana el +1 punto
     */
    recalcularJugadasEnTiempoReal() {
        if (!this.panelDiv) return;
        const inputs = Array.from(this.panelDiv.querySelectorAll('.input-hex-maestro'));
        const respuestasValidas = [];
        let todosCompletos = inputs.length > 0;

        inputs.forEach((inp) => {
            const idx = Number(inp.dataset.idx);
            const val = inp.value.toUpperCase();
            const labelJugada = document.getElementById(`jugada-txt-${idx}`);
            const fila = document.getElementById(`fila-jug-${idx}`);

            fila.style.borderColor = '#4a148c';
            fila.style.backgroundColor = '#2b074d';

            // Validar que haya 2 códigos hexadecimales distintos
            if (val.length === 2 && val[0] !== val[1]) {
                const i1 = parseInt(val[0], 16);
                const i2 = parseInt(val[1], 16);
                const c1 = this.estadoServidor.cartasGrid[i1];
                const c2 = this.estadoServidor.cartasGrid[i2];

                if (c1 && c2) {
                    inp.style.borderColor = '#00ff88';
                    respuestasValidas.push({
                        jugadorIndex: idx,
                        cartas: [c1, c2]
                    });
                }
            } else {
                todosCompletos = false;
                inp.style.borderColor = val.length === 2 ? '#ff4d4d' : '#888';
                if (labelJugada && this.estadoServidor.estado === 'FASE_0') {
                    labelJugada.textContent = val.length === 2 ? 'Repetida!' : 'Pendiente...';
                    labelJugada.style.color = val.length === 2 ? '#ff6b6b' : '#aaa';
                }
            }
        });

        // Evaluar manos con PokerEvaluator
        const { ganadores, evaluaciones } = PokerEvaluator.calcularGanadoresRonda(
            this.estadoServidor.cartasComunes,
            respuestasValidas
        );

        this.ganadoresActuales = ganadores;

        evaluaciones.forEach(ev => {
            const labelJugada = document.getElementById(`jugada-txt-${ev.jugadorIndex}`);
            const fila = document.getElementById(`fila-jug-${ev.jugadorIndex}`);
            const esGanador = ganadores.includes(ev.jugadorIndex);

            if (labelJugada) {
                labelJugada.textContent = esGanador ? `★ ${ev.nombre} (+1)` : ev.nombre;
                labelJugada.style.color = esGanador ? '#ffd700' : '#aaffaa';
                labelJugada.style.fontWeight = esGanador ? 'bold' : 'normal';
            }
            if (fila && esGanador) {
                fila.style.borderColor = '#ffd700';
                fila.style.backgroundColor = '#421170';
            }
        });

        // Habilitar botón de publicar solo si están todos los jugadores listos
        if (this.estadoServidor.estado === 'FASE_0') {
            this.setBotonHabilitado(todosCompletos);
        }
    }

    sincronizarConServidor(data) {
        const cambioEstado = this.estadoServidor.estado !== data.estado;
        const cambioRonda = this.estadoServidor.rondaActual !== data.rondaActual;
        this.estadoServidor = data;

        this.txtCabecera.setText(`PANEL MAESTRO - RONDA ${data.rondaActual}/${data.totalRondas}`);

        if (data.cartasGrid && data.cartasGrid.length === 16) {
            this.pintarCartasMaestro(data.cartasGrid, data.cartasComunes);
        }

        if (cambioEstado || cambioRonda || !this.panelDiv.innerHTML) {
            this.renderizarListaJugadoresDOM();
            this.actualizarBotonSegunEstado();
        }
    }

    pintarCartasMaestro(datosGrid, datosComunes) {
        this.slotsGrid.forEach((item, i) => {
            if (item.cartaCara) item.cartaCara.destroy();
            const d = datosGrid[i];
            const carta = this.createPokerCard(d.palo, d.valor, this.cardW, this.cardH);
            item.slot.addAt(carta, 0); // Debajo de la chapita 0-F
            item.cartaCara = carta;
        });

        this.slotsComunes.forEach((item, i) => {
            if (item.cartaCara) item.cartaCara.destroy();
            const d = datosComunes[i];
            const carta = this.createPokerCard(d.palo, d.valor, this.comunW, this.comunH);
            item.slot.add(carta);
            item.cartaCara = carta;
        });
    }

    actualizarBotonSegunEstado() {
        const { estado, rondaActual, totalRondas } = this.estadoServidor;

        if (estado === 'ESPERANDO') {
            this.btnPrincipal.label.setText(`EMPEZAR RONDA ${rondaActual}`);
            this.btnPrincipal.fondo.setFillStyle(0x2a9d8f);
            this.setBotonHabilitado(true);
        } else if (estado === 'FASE_0') {
            this.btnPrincipal.label.setText('PUBLICAR RANKING');
            this.btnPrincipal.fondo.setFillStyle(0xe76f51);
            this.setBotonHabilitado(false); // Se activa al rellenar todos los jugadores
        } else if (estado === 'FASE_3') {
            if (rondaActual < totalRondas) {
                this.btnPrincipal.label.setText(`EMPEZAR RONDA ${rondaActual + 1}`);
                this.btnPrincipal.fondo.setFillStyle(0x2a9d8f);
                this.setBotonHabilitado(true);
            } else {
                this.btnPrincipal.label.setText('FINALIZAR PARTIDA');
                this.btnPrincipal.fondo.setFillStyle(0xd90429);
                this.setBotonHabilitado(true);
            }
        } else if (estado === 'FIN_PARTIDA') {
            this.btnPrincipal.label.setText('REINICIAR PARTIDA');
            this.btnPrincipal.fondo.setFillStyle(0x3b096b);
            this.setBotonHabilitado(true);
        }
    }

    accionBotonPrincipal() {
        if (!this.btnPrincipal.habilitado || !this.client) return;
        const { estado, rondaActual, totalRondas, jugadores } = this.estadoServidor;

        if (estado === 'ESPERANDO') {
            const baraja = this.crearBarajaMezclada();
            this.client.enviarActualizacion({
                estado: 'FASE_0',
                rondaActual: 1,
                cartasGrid: baraja.slice(0, 16),
                cartasComunes: baraja.slice(16, 19)
            });

        } else if (estado === 'FASE_0') {
            const jugadoresActualizados = jugadores.map((j, idx) => ({
                ...j,
                puntos: this.ganadoresActuales.includes(idx) ? j.puntos + 1 : j.puntos
            }));

            this.client.enviarActualizacion({
                estado: 'FASE_3',
                jugadores: jugadoresActualizados
            });

        } else if (estado === 'FASE_3') {
            if (rondaActual < totalRondas) {
                const baraja = this.crearBarajaMezclada();
                this.client.enviarActualizacion({
                    estado: 'FASE_0',
                    rondaActual: rondaActual + 1,
                    cartasGrid: baraja.slice(0, 16),
                    cartasComunes: baraja.slice(16, 19)
                });
            } else {
                this.client.enviarActualizacion({ estado: 'FIN_PARTIDA' });
            }

        } else if (estado === 'FIN_PARTIDA') {
            const reseteados = jugadores.map(j => ({ ...j, puntos: 0 }));
            this.client.enviarActualizacion({
                estado: 'ESPERANDO',
                rondaActual: 1,
                cartasGrid: [],
                cartasComunes: [],
                jugadores: reseteados
            });
        }
    }

    setBotonHabilitado(activo) {
        this.btnPrincipal.habilitado = activo;
        this.btnPrincipal.setAlpha(activo ? 1 : 0.45);
    }

    crearBoton(x, y, w, h, color, texto, callback) {
        const container = this.add.container(x, y);
        container.habilitado = true;

        const fondo = this.add.rectangle(0, 0, w, h, color)
            .setStrokeStyle(2, 0xffd700)
            .setInteractive({ useHandCursor: true });

        const label = this.add.text(0, 0, texto, {
            font: 'bold 18px Arial',
            color: '#ffffff'
        }).setOrigin(0.5);

        container.add([fondo, label]);
        container.fondo = fondo;
        container.label = label;

        fondo.on('pointerdown', callback);
        return container;
    }

    crearBarajaMezclada() {
        const palos = ['corazones', 'diamantes', 'picas', 'treboles'];
        const valores = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
        const baraja = [];
        for (const palo of palos) {
            for (const valor of valores) {
                baraja.push({ palo, valor });
            }
        }
        return Phaser.Utils.Array.Shuffle(baraja);
    }

    // Reutilizamos el mismo dibujado de cartas
    createPokerCard(palo, numero, cardW, cardH) {
        const container = this.add.container(0, 0);
        const valor = String(numero).toUpperCase() === '1' ? 'A' : String(numero).toUpperCase();

        const fondo = this.add.rectangle(0, 0, cardW, cardH, 0xffffff).setStrokeStyle(2, 0x000000);
        container.add(fondo);

        const esRojo = (palo === 'corazones' || palo === 'diamantes');
        const colorHex = esRojo ? 0xd90429 : 0x111111;
        const colorCss = esRojo ? '#d90429' : '#111111';

        const marginX = cardW * 0.35;
        const marginY = cardH * 0.37;
        const cornerFontSize = Math.round(cardW * 0.18);
        const miniPipSize = cardW * 0.12;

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
            const bigLetter = this.add.text(0, -cardH * 0.05, valor, {
                fontSize: `${Math.round(cardW * 0.46)}px`,
                fontStyle: 'bold',
                color: colorCss,
                fontFamily: 'Georgia, serif'
            }).setOrigin(0.5);
            const facePip = this.drawSuitSymbol(palo, 0, cardH * 0.22, cardW * 0.20, colorHex);
            container.add([bigLetter, facePip]);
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