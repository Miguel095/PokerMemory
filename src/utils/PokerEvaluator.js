export default class PokerEvaluator {

    static VALORES = {
        '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8,
        '9': 9, '10': 10, 'J': 11, 'Q': 12, 'K': 13, 'A': 14
    };

    static NOMBRES_JUGADAS = [
        'Carta Alta',
        'Pareja',
        'Doble Pareja',
        'Trío',
        'Escalera',
        'Color',
        'Full House',
        'Póker',
        'Escalera de Color'
    ];

    /**
     * Evalúa una mano exacta de 5 cartas ({ palo, valor })
     * Devuelve { rango, nombre, score, descripcion }
     */
    static evaluarMano(cincoCartas) {   
        const nums = cincoCartas
            .map(c => this.VALORES[String(c.valor).toUpperCase()])
            .sort((a, b) => b - a); // De mayor a menor

        const palos = cincoCartas.map(c => c.palo);
        const esColor = palos.every(p => p === palos[0]);

        // Comprobar escalera 
        let esEscalera = false;
        let cartaAltaEscalera = nums[0];

        const sonConsecutivas = nums.every((v, i) => i === 0 || nums[i - 1] - v === 1);
        if (sonConsecutivas) {
            esEscalera = true;
        } else if (
            nums[0] === 14 && nums[1] === 5 && nums[2] === 4 && nums[3] === 3 && nums[4] === 2
        ) {
            esEscalera = true;
            cartaAltaEscalera = 5; 
        }

        const conteo = {};
        nums.forEach(n => conteo[n] = (conteo[n] || 0) + 1);
        const grupos = Object.entries(conteo).map(([val, cant]) => ({ val: Number(val), cant })).sort((a, b) => (b.cant - a.cant) || (b.val - a.val));

        let rango = 0;
        let desempate = nums;

        if (esEscalera && esColor) {
            rango = 8; // Escalera de Color
            desempate = [cartaAltaEscalera];
        } else if (grupos[0].cant === 4) {
            rango = 7; // Póker
            desempate = [grupos[0].val, grupos[1].val];
        } else if (grupos[0].cant === 3 && grupos[1].cant === 2) {
            rango = 6; // Full House
            desempate = [grupos[0].val, grupos[1].val];
        } else if (esColor) {
            rango = 5; // Color
            desempate = nums;
        } else if (esEscalera) {
            rango = 4; // Escalera
            desempate = [cartaAltaEscalera];
        } else if (grupos[0].cant === 3) {
            rango = 3; // Trío
            desempate = [grupos[0].val, grupos[1].val, grupos[2].val];
        } else if (grupos[0].cant === 2 && grupos[1].cant === 2) {
            rango = 2; // Doble Pareja
            desempate = [grupos[0].val, grupos[1].val, grupos[2].val];
        } else if (grupos[0].cant === 2) {
            rango = 1; // Pareja
            desempate = [grupos[0].val, grupos[1].val, grupos[2].val, grupos[3].val];
        } else {
            rango = 0; // Carta Alta
            desempate = nums;
        }

        let score = rango * Math.pow(15, 5);
        for (let i = 0; i < desempate.length; i++) {
            score += desempate[i] * Math.pow(15, 4 - i);
        }

        return {
            rango,
            nombre: this.NOMBRES_JUGADAS[rango],
            score
        };
    }

    static calcularGanadoresRonda(cartasComunes, respuestas) {
        let mejorScore = -1;
        const evaluaciones = [];

        for (const resp of respuestas) {
            if (!resp.cartas || resp.cartas.length !== 2) continue;

            const mano5 = [...cartasComunes, ...resp.cartas];
            const res = this.evaluarMano(mano5);

            evaluaciones.push({
                jugadorIndex: resp.jugadorIndex,
                ...res
            });

            if (res.score > mejorScore) {
                mejorScore = res.score;
            }
        }
        const ganadores = evaluaciones.filter(e => e.score === mejorScore && mejorScore > -1).map(e => e.jugadorIndex);

        return {
            ganadores,       // Array de índices que suman +1 punto
            evaluaciones     // Detalle de la jugada de cada jugador para mostrar al Maestro
        };
    }
}