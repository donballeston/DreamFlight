//========================================================================================
//=========================== VUELO E IMPULSO DE ENERGÍA =================================
//========================================================================================

class VueloImpulso {

    //------------------------------------------------------------------------------------
    // Estado inicial y barra en pantalla
    //------------------------------------------------------------------------------------

    constructor(escena, jugador, duracionMs, recargaMs, pantallaX, pantallaY) {
        this.escena = escena; // Escena actual
        this.jugador = jugador; // Jugador
        this.maxEnergia = duracionMs || 1000; // Energía máxima ms
        this.energia = this.maxEnergia; // Energía actual
        this.tiempoRecarga = recargaMs || 1500; // Tiempo recarga ms
        this.bloqueado = false; // Bloqueo tras agotar
        this.puedeVolar = false; // Permiso impulso
        this.space = escena.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE); // Tecla vuelo
        this.pantallaX = pantallaX || 20; // Margen X
        this.pantallaY = pantallaY || 20; // Margen Y
        this.escalaBarra = 1.5; // Escala base

        this.barra = escena.add.image(0, 0, 'barraVuelo').setOrigin(0).setScrollFactor(0).setDepth(100); // Barra HUD
        this.aplicarTransformacion(1); // Dibuja llena
    }

    //------------------------------------------------------------------------------------
    // Escalado, recarga y actualización
    //------------------------------------------------------------------------------------

    aplicarTransformacion(proporcion) {
        var cam = this.escena.cameras.main, zoom = cam.zoom || 1; // Cámara y zoom
        var escala = this.escalaBarra / zoom; // Escala compensada
        this.barra.setPosition(cam.width / 2 + (this.pantallaX - cam.width / 2) / zoom, cam.height / 2 + (this.pantallaY - cam.height / 2) / zoom).setScale(escala * proporcion, escala); // Ajusta barra
    }

    recargar(cantidadMs) {
        this.energia = Math.min(this.maxEnergia, this.energia + (cantidadMs || this.maxEnergia)); // Suma carga
        if (this.energia > 0) this.bloqueado = false; // Desbloquea vuelo
    }

    update(delta) {
        this.puedeVolar = false; // Reinicia permiso
        var enSuelo = (this.jugador.body.touching.down || this.jugador.body.blocked.down) && Math.abs(this.jugador.body.velocity.y) < 1; // Apoyo suelo
        if (enSuelo) this.bloqueado = false; // Libera al tocar suelo

        if (this.space.isDown && !this.bloqueado && this.energia > 0) {
            this.energia = Math.max(0, this.energia - delta); // Gasta energía
            if (this.energia === 0) this.bloqueado = true; // Bloquea vacía
            else this.puedeVolar = true; // Permite impulsar
        } else if (enSuelo) {
            this.energia = Math.min(this.maxEnergia, this.energia + (this.maxEnergia / this.tiempoRecarga) * delta); // Recarga suelo
        }

        this.aplicarTransformacion(Math.max(0, Math.min(1, this.energia / this.maxEnergia))); // Redibuja barra
    }
}