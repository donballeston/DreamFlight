//========================================================================================
//============================== GESTOR DE VIDAS =========================================
//========================================================================================

class GestorVidas {

    //------------------------------------------------------------------------------------
    // Iniciar estado y HUD
    //------------------------------------------------------------------------------------

    constructor(escena, jugador, spawn, maxMuertes, hud) {
        this.escena = escena; // Guarda la escena actual para físicas, temporizadores y cambios de escena
        this.jugador = jugador; // Guarda la referencia principal al jugador
        this.spawn = spawn; // Guarda el gestor de spawn/checkpoints para reapariciones
        this.hud = hud; // Guarda el HUD para sincronizar las vidas visibles

        this.maxMuertes = maxMuertes || 5; // Fija el límite de muertes antes de Game Over (5 por defecto)
        this.muertes = 0; // Inicializa el contador acumulado de muertes
        this.invulnerable = false; // Evita contar múltiples golpes seguidos en el mismo impacto
        this.duracionInvulnerabilidad = 1000; // Tiempo en milisegundos de protección tras recibir daño
        this.gameOverDisparado = false; // Evita lanzar Game Over más de una vez

        this.hud?.actualizarVidas(this.maxMuertes); // Muestra todas las vidas iniciales en el HUD
    }

    //------------------------------------------------------------------------------------
    // Registro de muerte, respawn y Game Over
    //------------------------------------------------------------------------------------

    recibirMuerte(jugador) {
        if (this.gameOverDisparado || this.invulnerable) return; // Ignora el golpe si ya cerró la partida o está protegido

        this.invulnerable = true; // Activa la ventana temporal de invulnerabilidad
        this.muertes++; // Incrementa el contador de muertes

        var vidasRestantes = this.maxMuertes - this.muertes; // Calcula cuántas vidas quedan disponibles
        this.hud?.actualizarVidas(vidasRestantes); // Refresca los corazones o indicadores en el HUD

        console.log('Muertes de Lua: ' + this.muertes + '/' + this.maxMuertes); // Registra el progreso de muertes en consola

        if (this.muertes >= this.maxMuertes) { // Comprueba si se agotaron todas las vidas
            this.gameOverDisparado = true; // Bloquea nuevos disparos de Game Over

            var objetivo = jugador || this.jugador; // Usa el jugador recibido o el guardado en la clase
            if (objetivo?.body) { // Comprueba que exista cuerpo físico antes de bloquearlo
                objetivo.setVelocity(0, 0); // Detiene cualquier inercia de movimiento
                objetivo.body.enable = false; // Desactiva la física del jugador al terminar
            }

            var escena = this.escena; // Conserva referencia corta a la escena
            if (typeof escena?.mostrarGameOver === 'function') { // Prioriza un cierre propio si la escena lo define
                escena.mostrarGameOver(); // Ejecuta el método personalizado de Game Over
            } else if (escena) { // Usa el flujo estándar de pausa y superposición
                escena.scene.pause(escena.scene.key); // Congela el nivel actual
                escena.scene.launch('GameOver', { // Lanza la pantalla de Game Over con su contexto
                    escenaNivel: escena.scene.key, // Identifica qué nivel debe reiniciarse
                    musica: escena.musicaNivel2 || escena.musicaNivel1 || null // Pasa la pista activa del nivel si existe
                });
            }
            return; // Sale para no hacer respawn tras perder
        }

        this.spawn?.respawn(jugador || this.jugador); // Devuelve a Lua al spawn inicial o último checkpoint

        var gestor = this; // Guarda referencia para el callback del temporizador
        this.escena.time.delayedCall(this.duracionInvulnerabilidad, function () { // Programa el fin de la invulnerabilidad
            gestor.invulnerable = false; // Restaura la capacidad de recibir daño
        });
    }
}