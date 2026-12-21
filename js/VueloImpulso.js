//========================================================================================
//=========================== VUELO E IMPULSO DE ENERGÍA =================================
//========================================================================================

class VueloImpulso {

    //------------------------------------------------------------------------------------
    // Constructor: inicializa energía, teclado y barra en pantalla
    //------------------------------------------------------------------------------------

    constructor(escena, jugador, duracionMs, recargaMs, pantallaX, pantallaY) {
        this.escena = escena; // Escena actual
        this.jugador = jugador; // Jugador (Lúa)
        this.maxEnergia = duracionMs || 1000; // Energía máxima en ms
        this.energia = this.maxEnergia; // Energía actual disponible
        this.tiempoRecarga = recargaMs || 1500; // Tiempo total para recargar en suelo (ms)
        this.bloqueado = false; // Bloquea el vuelo hasta tocar suelo o recargar
        this.puedeVolar = false; // Indica si este frame puede aplicar impulso
        this.space = escena.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE); // Tecla de impulso
        this.pantallaX = pantallaX || 20; // Margen horizontal en pantalla
        this.pantallaY = pantallaY || 20; // Margen vertical en pantalla
        this.escalaBarra = 1.5; // Escala base de la barra

        this.barra = escena.add.image(0, 0, 'barraVuelo').setOrigin(0).setScrollFactor(0).setDepth(100); // Barra fija en HUD
        this.aplicarTransformacion(1); // Dibuja la barra completa al inicio
    }

    //------------------------------------------------------------------------------------
    // 1. Escalado y posición en HUD
    //------------------------------------------------------------------------------------

    aplicarTransformacion(proporcion) {
        var cam = this.escena.cameras.main; // Cámara principal
        var zoom = cam.zoom || 1; // Zoom activo (evita división por cero)
        var escala = this.escalaBarra / zoom; // Compensa el zoom de cámara
        var x = cam.width / 2 + (this.pantallaX - cam.width / 2) / zoom; // Coordenada X ajustada
        var y = cam.height / 2 + (this.pantallaY - cam.height / 2) / zoom; // Coordenada Y ajustada

        this.barra.setPosition(x, y).setScale(escala * proporcion, escala); // Ajusta posición y ancho
    }

    //------------------------------------------------------------------------------------
    // 2. Recarga externa (pickups)
    //------------------------------------------------------------------------------------

    recargar(cantidadMs) {
        this.energia = Math.min(this.maxEnergia, this.energia + (cantidadMs || this.maxEnergia)); // Suma carga sin pasar del máximo
        if (this.energia > 0) this.bloqueado = false; // Libera el bloqueo si vuelve a haber energía
    }

    //------------------------------------------------------------------------------------
    // 3. Consumo, recarga en suelo y refresco por fotograma
    //------------------------------------------------------------------------------------

    update(delta) {
        this.puedeVolar = false; // Reinicia el permiso de impulso en cada frame

        var enSuelo = this.estaApoyadoEnSuelo(); // Comprueba contacto inferior sin caída activa
        if (enSuelo) this.bloqueado = false; // Al tocar suelo se puede volver a volar

        if (this.space.isDown && !this.bloqueado && this.energia > 0) {
            this.consumirEnergia(delta); // Gasta energía y activa el impulso si queda carga
        } else if (enSuelo) {
            this.recargarEnSuelo(delta); // Recupera energía progresivamente al descansar
        }

        var proporcion = Math.max(0, Math.min(1, this.energia / this.maxEnergia)); // Rango 0..1 para escalar
        this.aplicarTransformacion(proporcion); // Redibuja la barra del HUD
    }

    estaApoyadoEnSuelo() {
        var body = this.jugador.body; // Cuerpo físico de Lúa
        var contactoAbajo = body.touching.down || body.blocked.down; // Colisión inferior activa
        return contactoAbajo && Math.abs(body.velocity.y) < 1; // Evita contar rebotes leves como suelo
    }

    consumirEnergia(delta) {
        this.energia = Math.max(0, this.energia - delta); // Resta el tiempo de vuelo de este frame
        if (this.energia === 0) this.bloqueado = true; // Bloquea al agotarse
        else this.puedeVolar = true; // Permite aplicar impulso vertical
    }

    recargarEnSuelo(delta) {
        var recuperacion = (this.maxEnergia / this.tiempoRecarga) * delta; // Carga ganada en este frame
        this.energia = Math.min(this.maxEnergia, this.energia + recuperacion); // Acumula hasta el tope
    }
}