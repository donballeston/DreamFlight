//========================================================================================
//============================== GESTOR DE VIDAS =========================================
//========================================================================================

class GestorVidas {

    //------------------------------------------------------------------------------------
    // Estado inicial y HUD
    //------------------------------------------------------------------------------------

    constructor(escena, jugador, spawn, maxMuertes, hud) {
        this.escena = escena; // Escena actual
        this.jugador = jugador; // Jugador
        this.spawn = spawn; // Gestor spawn
        this.hud = hud; // HUD
        this.maxMuertes = maxMuertes || 5; // Límite muertes
        this.muertes = 0; // Contador muertes
        this.invulnerable = false; // Flag invulnerabilidad
        this.duracionInvulnerabilidad = 1000; // Duración ms
        this.gameOverDisparado = false; // Evita doble GameOver

        this.hud?.actualizarVidas(this.maxMuertes); // Vidas iniciales
    }

    //------------------------------------------------------------------------------------
    // Muerte, respawn y GameOver
    //------------------------------------------------------------------------------------

    recibirMuerte(jugador) {
        if (this.gameOverDisparado || this.invulnerable) return; // Ignora si bloqueado

        this.invulnerable = true; // Activa protección
        this.muertes++; // Suma muerte
        this.hud?.actualizarVidas(this.maxMuertes - this.muertes); // Refresca HUD

        if (this.muertes >= this.maxMuertes) {
            this.gameOverDisparado = true; // Marca cierre
            var objetivo = jugador || this.jugador; // Objetivo físico
            if (objetivo?.body) { objetivo.setVelocity(0, 0); objetivo.body.enable = false; } // Bloquea Lua

            var escena = this.escena; // Escena corta
            if (typeof escena?.mostrarGameOver === 'function') escena.mostrarGameOver(); // Cierre propio
            else if (escena) {
                escena.scene.pause(escena.scene.key); // Pausa nivel
                escena.scene.launch('GameOver', { escenaNivel: escena.scene.key, musica: escena.musicaNivel1 || null }); // Lanza GameOver
            }
            return; // No hace respawn
        }

        this.spawn?.respawn(jugador || this.jugador); // Reaparece en checkpoint
        this.escena.time.delayedCall(this.duracionInvulnerabilidad, () => { this.invulnerable = false; }); // Fin invulnerabilidad
    }
}