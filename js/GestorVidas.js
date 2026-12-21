//========================================================================================
//============================== GESTOR DE VIDAS =========================================
//========================================================================================

class GestorVidas {

    //------------------------------------------------------------------------------------
    // Estado inicial y HUD
    //------------------------------------------------------------------------------------

    constructor(escena, jugador, spawn, maxMuertes, hud) {
        this.escena = escena; // Guarda la escena actual para temporizadores y cambios de escena
        this.jugador = jugador; // Referencia por defecto al jugador (Lúa)
        this.spawn = spawn; // Gestor encargado de reaparecer en el último checkpoint
        this.hud = hud; // Referencia al HUD para refrescar los corazones/vidas
        this.maxMuertes = maxMuertes || 5; // Límite máximo de muertes antes del Game Over
        this.muertes = 0; // Contador acumulado de muertes en el nivel
        this.invulnerable = false; // Evita recibir varios golpes seguidos en el mismo instante
        this.duracionInvulnerabilidad = 1000; // Tiempo de protección tras reaparecer (en ms)
        this.gameOverDisparado = false; // Impide lanzar la pantalla de Game Over más de una vez

        this.hud?.actualizarVidas(this.maxMuertes); // Pinta el marcador inicial con todas las vidas
    }

    //------------------------------------------------------------------------------------
    // 1. Entrada principal: muerte, respawn y Game Over
    //------------------------------------------------------------------------------------

    recibirMuerte(jugador) {
        if (this.gameOverDisparado || this.invulnerable) return; // Ignora el golpe si ya cerró o está protegido

        this.invulnerable = true; // Activa invulnerabilidad temporal
        this.muertes++; // Suma una muerte al contador
        this.hud?.actualizarVidas(this.maxMuertes - this.muertes); // Actualiza las vidas restantes en pantalla

        if (this.muertes >= this.maxMuertes) { // Si se agotaron las vidas permitidas
            this.activarGameOver(jugador); // Detiene al jugador y abre Game Over
            return; // Sale para no hacer respawn
        }

        this.iniciarRespawn(jugador); // Devuelve al jugador al checkpoint y programa el fin de protección
    }

    //------------------------------------------------------------------------------------
    // 2. Cierre de partida (Game Over)
    //------------------------------------------------------------------------------------

    activarGameOver(jugador) {
        var escena = this.escena; // Guarda la escena para usarla en las comprobaciones
        var objetivo = jugador || this.jugador; // Usa el jugador recibido o el guardado en la clase

        this.gameOverDisparado = true; // Marca que el Game Over ya se activó
        this.bloquearJugador(objetivo); // Congela movimiento y físicas de Lúa

        if (typeof escena?.mostrarGameOver === 'function') { // Si la escena tiene su propio cierre
            escena.mostrarGameOver(); // Ejecuta el cierre personalizado de la escena
            return; // Evita lanzar Game Over dos veces
        }

        if (escena) { // Cierre estándar si la escena no define mostrarGameOver
            escena.scene.pause(escena.scene.key); // Pausa el nivel actual
            escena.scene.launch('GameOver', { // Abre Game Over encima del nivel
                escenaNivel: escena.scene.key, // Indica qué nivel hay que reiniciar
                musica: escena.musicaNivel1 || null // Pasa la música activa para limpiarla al reintentar
            });
        }
    }

    bloquearJugador(objetivo) {
        if (!objetivo?.body) return; // Sale si no tiene cuerpo físico activo
        objetivo.setVelocity(0, 0); // Detiene cualquier velocidad residual
        objetivo.body.enable = false; // Desactiva colisiones y físicas durante el cierre
    }

    //------------------------------------------------------------------------------------
    // 3. Reaparición y temporizador de invulnerabilidad
    //------------------------------------------------------------------------------------

    iniciarRespawn(jugador) {
        var gestor = this; // Guarda la instancia para el callback del temporizador
        var objetivo = jugador || this.jugador; // Jugador que volverá al checkpoint

        this.spawn?.respawn(objetivo); // Coloca al jugador en el último checkpoint activo

        this.escena.time.delayedCall(this.duracionInvulnerabilidad, function () { // Espera el fin de la protección
            gestor.invulnerable = false; // Vuelve a permitir recibir daño
        });
    }
}