export default class Client {

    constructor() {
        this.socket = io();
        this.estadoActual = null;
        this.onEstadoCallback = null;

        this.socket.on('estado_partida', (estado) => {
            this.estadoActual = estado;
            if (this.onEstadoCallback) {
                this.onEstadoCallback(estado);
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
     * Actualiza el estado del servidor
     */
    enviarActualizacion(nuevoEstado) {
        this.socket.emit('actualizar_partida', nuevoEstado);
    }

    /**
     * Subscribe la escena activa a los cambios de estado del servidor
     */
    suscribirEstado(callback) {
        this.onEstadoCallback = callback;
        if (this.estadoActual) {
            callback(this.estadoActual);
        }
    }
}