import { MONSTRUOS_HALLOWEEN, ARMAS_HALLOWEEN } from './data/monstruos.js';

const COLORES_EQUIPO = [
    '#e63946', '#2a9d8f', '#457b9d', '#e9c46a', '#f4a261',
    '#9b5de5', '#00bbf9', '#00f5d4', '#f15bb5', '#8ac926'
];

export default class MaestroHalloween extends Phaser.Scene {

    constructor() {
        super({ key: 'MaestroHalloween' });
    }

    create() {
        this.client = this.registry.get('client');
        this.estado = {
            fase: 'EQUIPOS',
            rondaActual: 1,
            slotsActivos: [],
            colaReserva: [],
            jugadores: this.crearJugadoresIniciales(),
            eventosRonda: [],
            dinamitasPendientes: []
        };

        this.crearPanelDOM();
        this.events.on('shutdown', () => this.destruirPanelDOM());
        this.events.on('destroy', () => this.destruirPanelDOM());

        this.renderizarPanel();
        this.sincronizar();
    }

    crearJugadoresIniciales() {
        return Array.from({ length: 14 }, (_, i) => ({
            id: i + 1,
            nombre: `Jug${i + 1}`,
            imagen: `perfil${i + 1}`,
            equipo: Math.floor(i / 2) + 1,
            color: COLORES_EQUIPO[Math.floor(i / 2) % COLORES_EQUIPO.length],
            vida: 10,
            vidaMax: 10,
            puntos: 0,
            venenos: [],       
            congeladoPor: null 
        }));
    }

    ordenarJugadores(lista) {
        return [...lista].sort((a, b) => {
            if (b.vida !== a.vida) return b.vida - a.vida;
            if (b.puntos !== a.puntos) return b.puntos - a.puntos;
            return Math.random() - 0.5;
        });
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

    sincronizar() {
        if (this.client) {
            this.client.enviarHalloween(this.estado);
        }
        this.renderizarPanel();
    }

    renderizarPanel() {
        if (!this.panelDiv) return;
        const { fase, rondaActual, slotsActivos, colaReserva, jugadores } = this.estado;

        let html = `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                <strong style="color:#ffd700; font-size:16px;">MAESTRO HALLOWEEN — RONDA ${rondaActual} (${fase})</strong>
                <button id="btn-accion-hw" style="padding:8px 16px; background:#2a9d8f; color:#fff; border:2px solid #ffd700; border-radius:5px; font-weight:bold; cursor:pointer;">
                    ${this.textoBotonPrincipal()}
                </button>
            </div>
        `;

        if (slotsActivos.length > 0) {
            html += `<div style="display:flex; gap:8px; margin-bottom:10px;">`;
            slotsActivos.forEach((m, i) => {
                html += `
                    <div style="flex:1; background:#2a2a2a; border:1px solid #ffd700; padding:6px; border-radius:4px;">
                        <strong>Slot ${i + 1}: ${m.id}</strong> — Vida: <span style="color:#ff8888;">${m.vida}/${m.vidaMax}</span>
                        ${m.congeladoPor ? `<span style="color:#77ddff;"> [HIELO por J${m.congeladoPor}]</span>` : ''}
                        ${m.venenos?.length ? `<span style="color:#88ff88;"> [VENENO x${m.venenos.length}]</span>` : ''}
                        <div style="font-size:11px; color:#ffd700;">${m.recompensa}</div>
                    </div>
                `;
            });
            html += `<div style="align-self:center; font-size:12px;">Cola: ${colaReserva.length}</div></div>`;
        }

        html += `<table style="width:100%; border-collapse:collapse;">`;
        jugadores.forEach((j, idx) => {
            html += `<tr style="border-bottom:1px solid #3b096b;">`;
            html += `<td style="padding:4px;"><span style="display:inline-block; width:10px; height:10px; background:${j.color}; margin-right:5px;"></span><strong>${j.nombre}</strong> (Eq ${j.equipo})</td>`;

            if (fase === 'EQUIPOS') {
                html += `
                    <td>Nombre: <input data-field="nombre" data-idx="${idx}" value="${j.nombre}" style="width:80px;"></td>
                    <td>Equipo: <input type="number" min="1" max="14" data-field="equipo" data-idx="${idx}" value="${j.equipo}" style="width:45px;"></td>
                    <td>Vida: <input type="number" min="1" data-field="vida" data-idx="${idx}" value="${j.vida}" style="width:45px;"></td>
                    <td>Pts: <input type="number" min="0" data-field="puntos" data-idx="${idx}" value="${j.puntos}" style="width:45px;"></td>
                `;
            } else if (fase === 'REPARTO_VIDA') {
                html += `
                    <td>Pts: ${j.puntos}</td>
                    <td>Nueva vida: <input type="number" min="1" data-field="vida" data-idx="${idx}" value="${j.vida}" style="width:55px;"></td>
                `;
            } else if (fase === 'ATAQUES') {
                const ultimos2 = jugadores.slice(-2);
                html += `
                    <td>♥${j.vida} | ${j.puntos}pts</td>
                    <td>
                        <select data-act="arma" data-idx="${idx}">
                            ${Object.entries(ARMAS_HALLOWEEN).map(([k, a]) => `<option value="${k}">${a.nombre}</option>`).join('')}
                        </select>
                        <select data-act="obj" data-idx="${idx}">
                            ${slotsActivos.map((m, i) => `<option value="M:${i}">Slot ${i + 1} (${m.id})</option>`).join('')}
                            ${ultimos2.map(u => `<option value="J:${u.id}">Obj: ${u.nombre}</option>`).join('')}
                        </select>
                    </td>
                    <td>
                        <button data-ver="${idx}" style="font-size:11px;">-1pt Ver vida</button>
                    </td>
                `;
            } else {
                html += `<td>♥${j.vida} | ${j.puntos}pts</td>`;
            }

            html += `</tr>`;
        });
        html += `</table>`;

        this.panelDiv.innerHTML = html;

        this.panelDiv.querySelector('#btn-accion-hw')?.addEventListener('click', () => this.accionPrincipal());

        this.panelDiv.querySelectorAll('input[data-field]').forEach(inp => {
            inp.addEventListener('change', () => {
                const idx = Number(inp.dataset.idx);
                const field = inp.dataset.field;
                if (field === 'nombre') {
                    this.estado.jugadores[idx].nombre = inp.value;
                } else {
                    this.estado.jugadores[idx][field] = Number(inp.value) || 0;
                    if (field === 'equipo') {
                        const eq = this.estado.jugadores[idx].equipo;
                        this.estado.jugadores[idx].color = COLORES_EQUIPO[(eq - 1) % COLORES_EQUIPO.length];
                    }
                    if (field === 'vida') {
                        this.estado.jugadores[idx].vidaMax = Number(inp.value) || 1;
                    }
                }
                this.renderizarPanel();
            });
        });

        this.panelDiv.querySelectorAll('button[data-ver]').forEach(btn => {
            btn.addEventListener('click', () => {
                const idx = Number(btn.dataset.ver);
                if (this.estado.jugadores[idx].puntos > 0) {
                    this.estado.jugadores[idx].puntos -= 1;
                    this.sincronizar();
                }
            });
        });
    }

    textoBotonPrincipal() {
        switch (this.estado.fase) {
            case 'EQUIPOS':      return 'EMPEZAR PARTIDA';
            case 'REPARTO_VIDA': return 'CONFIRMAR VIDA Y ORDEN';
            case 'ATAQUES':      return 'RESOLVER RONDA';
            case 'RESOLUCION':   return 'SIGUIENTE RONDA';
            case 'FIN':          return 'REINICIAR';
            default:             return 'CONTINUAR';
        }
    }

    accionPrincipal() {
        const { fase } = this.estado;

        if (fase === 'EQUIPOS') {
            const baraja = MONSTRUOS_HALLOWEEN.map(m => ({
                ...m,
                vidaMax: m.vida,
                venenos: [],
                congeladoPor: null
            }));
            this.estado.slotsActivos = baraja.slice(0, 3);
            this.estado.colaReserva = baraja.slice(3);
            this.estado.jugadores = this.ordenarJugadores(this.estado.jugadores);
            this.estado.fase = 'REPARTO_VIDA';
            this.sincronizar();
            return;
        }

        if (fase === 'REPARTO_VIDA') {
            this.estado.jugadores = this.ordenarJugadores(this.estado.jugadores);
            this.estado.fase = 'ATAQUES';
            this.sincronizar();
            return;
        }

        if (fase === 'ATAQUES') {
            this.resolverRonda();
            return;
        }

        if (fase === 'RESOLUCION') {
            if (this.estado.slotsActivos.length === 0 && this.estado.colaReserva.length === 0) {
                this.calcularPuntuacionFinal();
                this.estado.fase = 'FIN';
            } else {
                this.estado.rondaActual += 1;
                this.estado.eventosRonda = [];
                this.estado.fase = 'REPARTO_VIDA';
            }
            this.sincronizar();
        }   
    }

    resolverRonda() {
        const eventos = [];
        const selectsArma = this.panelDiv.querySelectorAll('select[data-act="arma"]');
        const selectsObj = this.panelDiv.querySelectorAll('select[data-act="obj"]');

        const aplicarDano = (objetivo, cantidad, atacante, nombreArma, esMonstruo, idxSlot) => {
            if (!objetivo || objetivo.vida <= 0) return;
            if (objetivo.congeladoPor !== null && objetivo.congeladoPor !== atacante.id) return;

            objetivo.vida -= cantidad;
            if (objetivo.vida <= 0) {
                if (esMonstruo) {
                    atacante.vida += objetivo.vidaMax;
                    eventos.push({ texto: `${atacante.nombre} derrotó a ${objetivo.id} con ${nombreArma}` });
                    if (this.estado.colaReserva.length > 0) {
                        this.estado.slotsActivos[idxSlot] = this.estado.colaReserva.shift();
                    } else {
                        this.estado.slotsActivos.splice(idxSlot, 1);
                    }
                } else {
                    atacante.vida += objetivo.vidaMax;
                    objetivo.vida = 0;
                    eventos.push({ texto: `${atacante.nombre} eliminó a ${objetivo.nombre} con ${nombreArma}` });
                }
            }
        };

        this.estado.jugadores.forEach((jugador, idx) => {
            this.estado.slotsActivos.forEach(m => { if (m.congeladoPor === jugador.id) m.congeladoPor = null; });
            this.estado.jugadores.forEach(j => { if (j.congeladoPor === jugador.id) j.congeladoPor = null; });

            this.estado.dinamitasPendientes = this.estado.dinamitasPendientes.filter(d => {
                if (d.lanzadorId !== jugador.id) return true;
                if (d.objetivoTipo === 'M') {
                    const sIdx = this.estado.slotsActivos.findIndex(m => m.id === d.objetivoId);
                    if (sIdx !== -1) {
                        aplicarDano(this.estado.slotsActivos[sIdx], d.dano, jugador, d.nombreArma, true, sIdx);
                    }
                } else if (d.objetivoTipo === 'J') {
                    const targetJ = this.estado.jugadores.find(j => j.id === d.objetivoId);
                    if (targetJ) {
                        aplicarDano(targetJ, d.dano, jugador, d.nombreArma, false, -1);
                    }
                }
                return false;
            });

            this.estado.slotsActivos.forEach((m, sIdx) => {
                if (m.venenos && m.venenos.length > 0) {
                    aplicarDano(m, m.venenos.length, jugador, 'Veneno', true, sIdx);
                }
            });

            const armaKey = selectsArma[idx]?.value || 'daga';
            const objVal = selectsObj[idx]?.value || 'M:0';
            const [tipo, idRaw] = objVal.split(':');
            const arma = ARMAS_HALLOWEEN[armaKey];

            if (tipo === 'M') {
                const sIdx = Number(idRaw);
                const target = this.estado.slotsActivos[sIdx];
                if (!target) return;

                if (armaKey === 'dinamita') {
                    this.estado.dinamitasPendientes.push({
                        lanzadorId: jugador.id,
                        objetivoTipo: 'M',
                        objetivoId: target.id,
                        dano: 10,
                        nombreArma: 'Dinamita'
                    });
                } else if (armaKey === 'espada_doble') {
                    aplicarDano(target, 4, jugador, arma.nombre, true, sIdx);
                    if (target.vida > 0) {
                        this.estado.dinamitasPendientes.push({
                            lanzadorId: jugador.id,
                            objetivoTipo: 'M',
                            objetivoId: target.id,
                            dano: 4,
                            nombreArma: 'Espada doble (2º golpe)'
                        });
                    }
                } else if (armaKey === 'veneno') {
                    target.venenos.push({ lanzadorId: jugador.id });
                    aplicarDano(target, 1, jugador, arma.nombre, true, sIdx);
                } else if (armaKey === 'hielo') {
                    aplicarDano(target, 3, jugador, arma.nombre, true, sIdx);
                    if (target.vida > 0) target.congeladoPor = jugador.id;
                } else {
                    aplicarDano(target, arma.dano, jugador, arma.nombre, true, sIdx);
                }
            } else if (tipo === 'J') {
                const target = this.estado.jugadores.find(j => j.id === Number(idRaw));
                if (!target) return;
                aplicarDano(target, arma.dano, jugador, arma.nombre, false, -1);
                if (armaKey === 'espada_doble' && target.vida > 0) {
                    this.estado.dinamitasPendientes.push({
                        lanzadorId: jugador.id,
                        objetivoTipo: 'J',
                        objetivoId: target.id,
                        dano: 4,
                        nombreArma: 'Espada doble (2º golpe)'
                    });
                }
            }
        });

        this.estado.eventosRonda = eventos;
        this.estado.fase = (this.estado.slotsActivos.length === 0 && this.estado.colaReserva.length === 0)
            ? 'FIN'
            : 'RESOLUCION';
        this.sincronizar();
    }
    calcularPuntuacionFinal() {
        const equipos = {};
        this.estado.jugadores.forEach(j => {
            if (!equipos[j.equipo]) {
                equipos[j.equipo] = { vidaTotal: 0, miembros: 0 };
            }
            equipos[j.equipo].vidaTotal += j.vida;
            equipos[j.equipo].miembros += 1;
        });
        let maxVida = -1;
        this.estado.jugadores.forEach(j => {
            const media = equipos[j.equipo].vidaTotal / equipos[j.equipo].miembros;
            j.vida = Number(media.toFixed(2));
            if (j.vida > maxVida) {
                maxVida = j.vida;
            }
        });
        const ganadoresVida = this.estado.jugadores.filter(j => j.vida === maxVida);
        const puntosExtra = ganadoresVida.length > 0 ? Math.trunc(6 / ganadoresVida.length) : 0;

        ganadoresVida.forEach(j => {
            j.puntos += puntosExtra;
        });
        const nombres = ganadoresVida.map(j => j.nombre).join(', ');
        this.estado.eventosRonda = [
            { texto: `Mayor vida media (${maxVida}♥): ${nombres} (+${puntosExtra} pts cada uno)` }
        ];
        this.estado.jugadores.sort((a, b) => b.puntos - a.puntos || b.vida - a.vida);
    }
}