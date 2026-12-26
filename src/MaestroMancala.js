export default class MaestroMancala extends Phaser.Scene {

    constructor() {
        super({ key: 'MaestroMancala' });
    }

    create() {
        this.client = this.registry.get('client');
        this.estado = {
            fase: 'JUGANDO',
            jugadores: Array.from({ length: 12 }, (_, i) => ({
                id: i + 1,
                nombre: `Jug${i + 1}`,
                imagen: `perfil${i + 1}`,
                puntosPrevios: 0,
                rojo: 0,
                verde: 0,
                azul: 0,
                scoreMancala: 0,
                bonusFinal: 0,
                puntosTotales: 0
            }))
        };

        this.crearPanelDOM();
        this.events.on('shutdown', () => this.destruirPanelDOM());
        this.events.on('destroy', () => this.destruirPanelDOM());

        this.sincronizar();
    }

    crearPanelDOM() {
        this.destruirPanelDOM();
        const b = this.game.canvas.getBoundingClientRect();

        this.panelDiv = document.createElement('div');
        Object.assign(this.panelDiv.style, {
            position: 'fixed',
            left: `${b.left + 10}px`,
            top: `${b.top + 10}px`,
            width: '880px',
            height: '680px',
            backgroundColor: 'rgba(18, 1, 36, 0.97)',
            border: '2px solid #ffd700',
            borderRadius: '8px',
            padding: '12px',
            boxSizing: 'border-box',
            overflowY: 'auto',
            color: '#fff',
            fontFamily: 'Arial, sans-serif',
            fontSize: '13px',
            zIndex: '1000'
        });
        document.body.appendChild(this.panelDiv);
    }

    destruirPanelDOM() {
        if (this.panelDiv && this.panelDiv.parentNode) {
            this.panelDiv.parentNode.removeChild(this.panelDiv);
        }
        this.panelDiv = null;
    }

    calcularScoreMancala(j) {
        const vals = [j.rojo, j.verde, j.azul];
        const min = Math.min(...vals);
        const max = Math.max(...vals);
        return min - (max - min);
    }

    sincronizar() {
        if (this.client) {
            this.client.enviarMancala(this.estado);
        }
        this.renderizarPanel();
    }

    renderizarPanel() {
        if (!this.panelDiv) return;
        const { fase, jugadores } = this.estado;

        let textoBoton = 'TERMINAR MANCALA';
        if (fase === 'FIN_MANCALA') textoBoton = 'VER FINAL';
        if (fase === 'FINAL_COMPETICION') textoBoton = 'REINICIAR';

        let html = `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                <strong style="color:#ffd700; font-size:16px;">MAESTRO MANCALA — FASE: ${fase}</strong>
                <button id="btn-fase-j3" style="padding:8px 16px; background:#2a9d8f; color:#fff; border:2px solid #ffd700; border-radius:5px; font-weight:bold; cursor:pointer;">
                    ${textoBoton}
                </button>
            </div>
            <table style="width:100%; border-collapse:collapse;">
                <tr style="color:#ffd700; text-align:left; border-bottom:2px solid #ffd700;">
                    <th style="padding:4px;">Jugador</th>
                    <th>Pts Previos</th>
                    <th style="color:#ff8888;">Rojo</th>
                    <th style="color:#88ffaa;">Verde</th>
                    <th style="color:#88ccff;">Azul</th>
                    <th>Score J3</th>
                    <th>Total Final</th>
                </tr>
        `;

        jugadores.forEach((j, idx) => {
            const scorePrevio = this.calcularScoreMancala(j);
            html += `
                <tr style="border-bottom:1px solid #3b096b;">
                    <td style="padding:5px;">
                        <input data-field="nombre" data-idx="${idx}" value="${j.nombre}" style="width:90px;">
                    </td>
                    <td>
                        <input type="number" data-field="puntosPrevios" data-idx="${idx}" value="${j.puntosPrevios}" style="width:55px;">
                    </td>
                    ${this.celdaColor(idx, 'rojo', j.rojo, '#e63946')}
                    ${this.celdaColor(idx, 'verde', j.verde, '#2a9d8f')}
                    ${this.celdaColor(idx, 'azul', j.azul, '#457b9d')}
                    <td style="font-weight:bold; color:#ffd700;">${scorePrevio}</td>
                    <td style="font-weight:bold; color:#aaffaa;">${fase === 'FINAL_COMPETICION' ? j.puntosTotales : '-'}</td>
                </tr>
            `;
        });

        html += `</table>`;
        this.panelDiv.innerHTML = html;

        this.panelDiv.querySelector('#btn-fase-j3')?.addEventListener('click', () => this.avanzarFase());

        this.panelDiv.querySelectorAll('input[data-field]').forEach(inp => {
            inp.addEventListener('change', () => {
                const idx = Number(inp.dataset.idx);
                const field = inp.dataset.field;
                if (field === 'nombre') {
                    this.estado.jugadores[idx].nombre = inp.value;
                } else {
                    this.estado.jugadores[idx][field] = Number(inp.value) || 0;
                }
                this.sincronizar();
            });
        });

        // Botones +1 / -1
        this.panelDiv.querySelectorAll('button[data-delta]').forEach(btn => {
            btn.addEventListener('click', () => {
                const idx = Number(btn.dataset.idx);
                const field = btn.dataset.field;
                const delta = Number(btn.dataset.delta);
                this.estado.jugadores[idx][field] += delta;
                this.sincronizar();
            });
        });
    }

    celdaColor(idx, field, valor, bg) {
        return `
            <td>
                <button data-idx="${idx}" data-field="${field}" data-delta="-1" style="background:#333; color:#fff; border:none; padding:2px 6px; cursor:pointer;">-</button>
                <input type="number" data-field="${field}" data-idx="${idx}" value="${valor}" style="width:45px; text-align:center; background:${bg}; color:#fff; font-weight:bold; border:1px solid #fff;">
                <button data-idx="${idx}" data-field="${field}" data-delta="1" style="background:#333; color:#fff; border:none; padding:2px 6px; cursor:pointer;">+</button>
            </td>
        `;
    }

    avanzarFase() {
        const { fase, jugadores } = this.estado;

        if (fase === 'JUGANDO') {
            jugadores.forEach(j => {
                j.scoreMancala = this.calcularScoreMancala(j);
            });
            this.estado.fase = 'FIN_MANCALA';
            this.sincronizar();
            return;
        }

        if (fase === 'FIN_MANCALA') {
            const maxScore = Math.max(...jugadores.map(j => j.scoreMancala  ));

            jugadores.forEach(j => {
                let bonus = 0;
                if (j.scoreMancala === maxScore) bonus += 3;
                if (j.scoreMancala > 15)         bonus += 2;
                if (j.scoreMancala <= 5)         bonus += 1;
                if (j.scoreMancala < 0)          bonus -= 2;

                j.bonusFinal = bonus;
                j.puntosTotales = j.puntosPrevios + bonus;
            });

            this.estado.fase = 'FINAL_COMPETICION';
            this.sincronizar();
            return;
        }

        if (fase === 'FINAL_COMPETICION') {
            jugadores.forEach(j => {
                j.rojo = 0;
                j.verde = 0;
                j.azul = 0;
                j.scoreMancala = 0;
                j.bonusFinal = 0;
                j.puntosTotales = 0;
            });
            this.estado.fase = 'JUGANDO';
            this.sincronizar();
        }
    }
}