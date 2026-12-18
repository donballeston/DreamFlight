class GestorVidas {

    constructor(escena, jugador, spawn, maxMuertes, hud) {

        // Guardo las referencias principales
        this.escena = escena;
        this.jugador = jugador;
        this.spawn = spawn;
        this.hud = hud;

        // Máximo de muertes antes de Game Over (5 por defecto)
        if (maxMuertes) {
            this.maxMuertes = maxMuertes;
        } else {
            this.maxMuertes = 5;
        }

        // Contador de muertes actual
        this.muertes = 0;

        // Evita que cuente varias muertes seguidas en un mismo golpe
        this.invulnerable = false;
        this.duracionInvulnerabilidad = 1000;

        // Al empezar, muestro todas las vidas en el HUD
        if (this.hud) {
            this.hud.actualizarVidas(this.maxMuertes);
        }
    }

    //============================================================
    //====================== REGISTRAR MUERTE ====================
    //============================================================

    recibirMuerte(jugador) {
        var gestor = this;

        // Si está invulnerable un momento tras morir, no cuento otra muerte
        if (this.invulnerable) {
            return;
        }

        this.invulnerable = true;

        // Sumo 1 muerte
        this.muertes = this.muertes + 1;

        // Calculo cuántas vidas quedan y actualizo los corazones del HUD
        var vidasRestantes = this.maxMuertes - this.muertes;
        if (this.hud) {
            this.hud.actualizarVidas(vidasRestantes);
        }

        console.log('Muertes de Lua: ' + this.muertes + '/' + this.maxMuertes);

        // Si ha llegado al límite de muertes, paso a la escena GameOver
        if (this.muertes >= this.maxMuertes) {
            this.escena.scene.start('GameOver');
            return;
        }

        // Si aún le quedan vidas, devuelvo a Lua al spawn o último checkpoint
        if (this.spawn) {
            this.spawn.respawn(jugador);
        }

        // Tras un segundo, vuelvo a permitir que reciba daño
        this.escena.time.delayedCall(this.duracionInvulnerabilidad, function () {
            gestor.invulnerable = false;
        });
    }
}