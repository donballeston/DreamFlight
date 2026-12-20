//========================================================================================
//=================== PANTALLA GAME OVER ================================================
//========================================================================================

class GameOver extends Phaser.Scene { // Escena superpuesta que muestra el cierre de partida y permite reiniciar

    constructor() {
        super({ key: 'GameOver' }); // Registra la escena con su clave única en Phaser
    }

    init(data) {
        this.escenaNivelKey = (data && data.escenaNivel) ? data.escenaNivel : 'EscenaNivel1'; // Conserva la escena del nivel origen o usa Nivel 1 por defecto
        this.musicaNivel = (data && data.musica) ? data.musica : null; // Recibe la instancia de música activa del nivel para detenerla al salir
    }

    create() {
        var escena = this; // Guarda referencia a la escena para usarla dentro de callbacks
        var reiniciando = false; // Evita ejecutar el reinicio más de una vez si se pulsa rápido

        //====================================================================================
        //=================== FONDO Y DIMENSIONES ============================================
        //====================================================================================

        var gameW = this.sys.game.config.width; // Ancho lógico configurado del juego
        var gameH = this.sys.game.config.height; // Alto lógico configurado del juego

        // Velo semitransparente para dejar visible la escena del nivel paralizada
        var bg = this.add.rectangle(
            gameW / 2, // Centra el rectángulo en el eje X
            gameH / 2, // Centra el rectángulo en el eje Y
            gameW, // Cubre todo el ancho de pantalla
            gameH, // Cubre todo el alto de pantalla
            0x000000, // Color negro base del velo
            0.72 // Opacidad para oscurecer el fondo sin ocultarlo del todo
        );

        bg.setInteractive(); // Bloquea clics hacia las capas inferiores mientras está visible
        bg.depth = 0; // Coloca el velo en la capa más baja de esta escena

        //====================================================================================
        //=================== TÍTULO, CONTROLES Y CAJA DE INICIO =============================
        //====================================================================================

        var titulo = this.add.text(
            gameW / 2, // Centra el título horizontalmente
            gameH / 2 - 115, // Desplaza el título hacia la zona superior del centro
            'GAME OVER', // Texto principal de la pantalla
            {
                font: '48px Arial', // Tipografía y tamaño del encabezado
                fill: '#ffd500' // Color amarillo para destacar el título
            }
        );

        titulo.setOrigin(0.5, 0.5); // Centra el punto de anclaje del texto
        titulo.depth = 2; // Sitúa el título por encima de la caja de fondo

        var textoIniciar = this.add.text(
            gameW / 2, // Centra la instrucción horizontalmente
            gameH / 2 + 105, // Sitúa la instrucción debajo del centro
            'Pulsa ESPACIO o haz clic para jugar', // Mensaje de acción para el jugador
            {
                font: '22px Arial', // Tipografía y tamaño de la indicación
                fill: '#00d1ff' // Color cian para contrastar sobre el fondo oscuro
            }
        );

        textoIniciar.setOrigin(0.5, 0.5); // Centra el origen del texto instructivo
        textoIniciar.depth = 2; // Mantiene el texto visible sobre el recuadro

        var textBg = this.add.graphics(); // Crea un objeto gráfico para dibujar el panel tras el texto

        textBg.fillStyle(0x000000, 0.7); // Define relleno negro semitransparente para la caja

        textBg.fillRect(
            gameW / 2 - textoIniciar.width / 2 - 12, // Borde izquierdo con margen interior
            gameH / 2 + 105 - textoIniciar.height / 2 - 10, // Borde superior con margen interior
            textoIniciar.width + 24, // Ancho total de la caja sumando padding lateral
            textoIniciar.height + 20 // Alto total de la caja sumando padding vertical
        );

        textBg.depth = 1; // Coloca la caja entre el velo general (0) y el texto (2)

        //====================================================================================
        //=================== TRANSICIÓN A ESCENANIVEL1 =====================================
        //====================================================================================

        var recomenzar = function () {
            if (reiniciando) {
                return; // Cancela si ya se inició el proceso de reinicio
            }
            reiniciando = true; // Marca el bloqueo de reentrada

            // Destruye la música del nivel justo al continuar para evitar pistas duplicadas
            if (escena.musicaNivel) {
                escena.musicaNivel.stop(); // Detiene la reproducción actual
                escena.musicaNivel.destroy(); // Libera el recurso de audio en Phaser
                escena.musicaNivel = null; // Limpia la referencia local
            }

            var nivel = escena.scene.get(escena.escenaNivelKey); // Recupera la instancia del nivel de origen
            if (nivel) {
                nivel.musicaNivel1 = null; // Limpia referencia heredada de música si existía
                nivel.gameOverActivo = false; // Restablece el flag de fin de partida del nivel
            }

            escena.scene.stop('GameOver'); // Cierra la escena superpuesta de Game Over
            escena.scene.stop(escena.escenaNivelKey); // Detiene y limpia la instancia previa del nivel
            escena.scene.start(escena.escenaNivelKey); // Lanza el nivel desde cero
        };

        this.input.once('pointerdown', recomenzar); // Reinicia al hacer el primer clic o toque
        this.input.keyboard.once('keydown-SPACE', recomenzar); // Reinicia al pulsar ESPACIO una vez
    }
}