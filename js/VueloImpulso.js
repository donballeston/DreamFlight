//========================================================================================
//=========================== VUELO E IMPULSO DE ENERGÍA =================================
//========================================================================================

class VueloImpulso {
    //------------------------------------------------------------------------------------
    // Inicialización y barra en pantalla
    //------------------------------------------------------------------------------------
    // Prepara energía, tecla de impulso y la barra fija en la esquina superior izquierda
    constructor(escena, jugador, duracionMs, recargaMs, pantallaX, pantallaY) {
        this.escena = escena;
        this.jugador = jugador;

        // Duración máxima del vuelo y tiempo de recarga en milisegundos
        this.maxEnergia = duracionMs || 1000;
        this.energia = this.maxEnergia;
        this.tiempoRecarga = recargaMs || 1500;

        // Control de impulso aéreo y tecla ESPACIO
        this.bloqueado = false;
        this.puedeVolar = false;
        this.space = escena.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

        // Posición deseada en pantalla y escala base de la barra
        this.pantallaX = pantallaX || 20;
        this.pantallaY = pantallaY || 20;
        this.escalaBarra = 1.5;

        // Crea la imagen fija a la cámara y por encima del mapa
        this.barra = escena.add.image(0, 0, 'barraVuelo')
            .setOrigin(0, 0)
            .setScrollFactor(0)
            .setDepth(100);

        // Coloca y escala la barra llena al iniciar
        this.aplicarTransformacion(1);
    }

    //------------------------------------------------------------------------------------
    // Posición y escala compensando el zoom
    //------------------------------------------------------------------------------------
    // Ajusta posición y ancho de la barra tomando como centro el zoom de la cámara
    aplicarTransformacion(proporcion) {
        var cam = this.escena.cameras.main;
        var zoom = cam.zoom || 1;
        var centroX = cam.width / 2;
        var centroY = cam.height / 2;

        // Phaser escala el zoom desde el centro de la cámara, no desde (0, 0)
        var x = centroX + (this.pantallaX - centroX) / zoom;
        var y = centroY + (this.pantallaY - centroY) / zoom;
        var escala = this.escalaBarra / zoom;

        this.barra.setPosition(x, y);
        this.barra.setScale(escala * proporcion, escala);
    }

    //------------------------------------------------------------------------------------
    // Recarga manual o por pickup
    //------------------------------------------------------------------------------------
    // Suma energía sin pasar del máximo y desbloquea el vuelo si queda carga
    recargar(cantidadMs) {
        this.energia = this.energia + (cantidadMs || this.maxEnergia);
        if (this.energia > this.maxEnergia) this.energia = this.maxEnergia;
        if (this.energia > 0) this.bloqueado = false;
    }

    //------------------------------------------------------------------------------------
    // Consumo, recarga en suelo y actualización por fotograma
    //------------------------------------------------------------------------------------
    // Gestiona el gasto al impulsar, la recarga en suelo y el tamaño visual de la barra
    update(delta) {
        this.puedeVolar = false;

        // Comprueba si el jugador está apoyado en suelo o superficie sólida
        var contactoAbajo = this.jugador.body.touching.down || this.jugador.body.blocked.down;

        var enSuelo = contactoAbajo && Math.abs(this.jugador.body.velocity.y) < 1; if (enSuelo) this.bloqueado = false;

        // Gasta energía mientras se pulsa ESPACIO en el aire y no está bloqueado
        if (this.space.isDown && !this.bloqueado && this.energia > 0) {
            this.energia = this.energia - delta;
            if (this.energia <= 0) {
                this.energia = 0;
                this.bloqueado = true;
            } else {
                this.puedeVolar = true;
            }
            // Si no está impulsando pero sí está en el suelo, recupera energía poco a poco
        } else if (enSuelo) {
            this.energia = this.energia + (this.maxEnergia / this.tiempoRecarga) * delta;
            if (this.energia > this.maxEnergia) this.energia = this.maxEnergia;
        }

        // Normaliza la energía restante entre 0 y 1 y redibuja la barra
        var proporcion = this.energia / this.maxEnergia;
        if (proporcion < 0) proporcion = 0;
        if (proporcion > 1) proporcion = 1;

        this.aplicarTransformacion(proporcion);
    }
}