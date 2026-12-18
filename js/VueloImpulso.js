// Defino la clase VueloImpulso para gestionar la energía de vuelo y su barra en pantalla
class VueloImpulso {
    // Recibo escena, jugador, duraciones en ms y posición en pantalla
    constructor(escena, jugador, duracionMs = 1000, recargaMs = 1500, pantallaX = 20, pantallaY = 20) {
        // Guardo la referencia a la escena
        this.escena = escena;
        // Guardo la referencia al jugador
        this.jugador = jugador;
        // Guardo la energía máxima en milisegundos
        this.maxEnergia = duracionMs;
        // Inicio la energía al máximo
        this.energia = duracionMs;
        // Guardo el tiempo de recarga en milisegundos
        this.tiempoRecarga = recargaMs;
        // Bandera que bloquea volver a impulsar en el aire tras llegar a 0; solo se desbloquea al pisar suelo
        this.bloqueado = false;
        // Indica si en este fotograma puede impulsar: true solo si hay energía, no está bloqueado y se pulsa SPACE
        this.puedeVolar = false;
        // Registro la tecla ESPACIO para consultar en cada fotograma si se mantiene pulsada
        this.space = escena.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
        // Guardo la posición X deseada en pantalla
        this.pantallaX = pantallaX;
        // Guardo la posición Y deseada en pantalla
        this.pantallaY = pantallaY;
        // Defino la escala visual base de la barra
        this.escalaBarra = 1.5;
        // Creo la imagen de la barra fija a la cámara y por encima del nivel
        this.barra = escena.add.image(0, 0, 'barraVuelo').setOrigin(0, 0).setScrollFactor(0).setDepth(100);
        // Aplico la posición y escala inicial llena
        this.aplicarTransformacion(1);
    }
    // Convierte (pantallaX, pantallaY) a coordenadas compatibles con scrollFactor(0) bajo el zoom de la cámara
    aplicarTransformacion(proporcion) {
        // Obtengo la cámara principal
        const cam = this.escena.cameras.main;
        // Leo el zoom de la cámara
        const zoom = cam.zoom;
        // Calculo el centro horizontal de la cámara
        const centroX = cam.width / 2;
        // Calculo el centro vertical de la cámara
        const centroY = cam.height / 2;
        // Convierto pantallaX a coordenadas de cámara con scrollFactor(0) y zoom
        const posX = centroX + (this.pantallaX - centroX) / zoom;
        // Convierto pantallaY a coordenadas de cámara con scrollFactor(0) y zoom
        const posY = centroY + (this.pantallaY - centroY) / zoom;
        // Coloco la barra en la posición calculada
        this.barra.setPosition(posX, posY);
        // Compensamos 1/zoom para que la escala visual en pantalla sea exactamente this.escalaBarra
        const escalaPantalla = this.escalaBarra / zoom;
        // Aplico la proporción de energía en X y la escala uniforme en Y
        this.barra.setScale(escalaPantalla * proporcion, escalaPantalla);
    }
    // Recarga energía al instante y desbloquea el vuelo aéreo si queda energía
    recargar(cantidadMs = this.maxEnergia) {
        // Sumo energía sin superar el máximo de la barra
        this.energia = Math.min(this.maxEnergia, this.energia + cantidadMs);
        // Libero el bloqueo aéreo si ya tiene energía disponible
        if (this.energia > 0) this.bloqueado = false;
    }
    // Actualizo consumo, bloqueo aéreo, recarga en suelo y tamaño visual de la barra en cada fotograma
    update(delta) {
        // Reinicio el permiso de vuelo en cada fotograma
        this.puedeVolar = false;
        // Compruebo si el jugador está apoyado en el suelo o en una superficie sólida
        const enSuelo = this.jugador.body.touching.down || this.jugador.body.blocked.down;
        // Si toca el suelo, libero el bloqueo aéreo para poder volver a impulsar
        if (enSuelo) this.bloqueado = false;
        // Solo consumo energía y permito volar si se pulsa SPACE, no está bloqueado y queda energía
        if (this.space.isDown && !this.bloqueado && this.energia > 0) {
            // Descuento el tiempo transcurrido en este fotograma sin bajar de 0
            this.energia = Math.max(0, this.energia - delta);
            // Bloqueo en el aire al llegar a 0 o activo el permiso de vuelo si queda energía
            if (this.energia === 0) this.bloqueado = true;
            else this.puedeVolar = true;
        // Si no está impulsando pero sí está en el suelo, recupero energía proporcionalmente a delta
        } else if (enSuelo) {
            // Sumo la energía recuperada en este fotograma sin superar el máximo
            this.energia = Math.min(this.maxEnergia, this.energia + (this.maxEnergia / this.tiempoRecarga) * delta);
        }
        // Normalizo la energía restante entre 0 y 1 para el ancho de la barra
        const proporcion = Phaser.Math.Clamp(this.energia / this.maxEnergia, 0, 1);
        // Aplico la posición y escala actualizadas de la barra
        this.aplicarTransformacion(proporcion);
    }
}