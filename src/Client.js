export default class Client {

    constructor() {
        this.socket = io();
        //PokerMemory
        this.estadoActual = null;
        this.onEstadoCallback = null;

        this.socket.on('estado_partida', (estado) => {
            this.estadoActual = estado;
            if (this.onEstadoCallback) {
                this.onEstadoCallback(estado);
            }
        });
        //Halloween
        this.estadoHalloween = null;
        this.onHalloweenCallback = null;

        this.socket.on('estado_halloween', (estado) => {
            this.estadoHalloween = estado;
            if (this.onHalloweenCallback) {
                this.onHalloweenCallback(estado);
            }
        });
    }

    /**
     * Registra el rol en el servidor
     */
    registrarRol(rol) {
        this.socket.emit('registrar_rol', rol);
    }

    /**
     * Actualiza el estado del servidor de poker
     */
    enviarActualizacion(nuevoEstado) {
        this.socket.emit('actualizar_partida', nuevoEstado);
    }

    /**
     * Subscribe la escena activa a los cambios de estado del servidor de poker
     */
    suscribirEstado(callback) {
        this.onEstadoCallback = callback;
        if (this.estadoActual) {
            callback(this.estadoActual);
        }
    }
    enviarHalloween(nuevoEstado) {
    this.socket.emit('actualizar_halloween', nuevoEstado);
    }
    
    suscribirHalloween(callback) {
        this.onHalloweenCallback = callback;
        if (this.estadoHalloween) {
            callback(this.estadoHalloween);
        }
    }
}