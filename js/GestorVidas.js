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

        // Evita disparar Game Over más de una vez en el mismo fotograma
        this.gameOverDisparado = false;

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

        // Si ya se disparó Game Over o está invulnerable, no hago nada
        if (this.gameOverDisparado || this.invulnerable) {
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

        // Si ha llegado al límite de muertes, paralizo el nivel y superpongo GameOver
        if (this.muertes >= this.maxMuertes) {
            this.gameOverDisparado = true;

            if (jugador && jugador.body) {
                jugador.setVelocity(0, 0);
                jugador.body.enable = false;
            }

            if (this.escena && typeof this.escena.mostrarGameOver === 'function') {
                this.escena.mostrarGameOver();
            } else {
                this.escena.scene.pause(this.escena.scene.key);
                this.escena.scene.launch('GameOver', {
                    escenaNivel: this.escena.scene.key,
                    musica: this.escena.musicaNivel1
                });
            }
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