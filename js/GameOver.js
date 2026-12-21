//========================================================================================
//=================== PANTALLA GAME OVER ================================================
//========================================================================================

class GameOver extends Phaser.Scene {

    //------------------------------------------------------------------------------------
    // Identificador y datos recibidos
    //------------------------------------------------------------------------------------

    constructor() {
        super({ key: 'GameOver' }); // Clave para lanzar o detener esta escena
    }

    init(data) {
        this.escenaNivelKey = data?.escenaNivel || 'EscenaNivel1'; // Guarda qué nivel abrió GameOver
        this.musicaNivel = data?.musica || null; // Guarda la pista musical activa para limpiarla al reiniciar
    }

    //------------------------------------------------------------------------------------
    // Create: monta pantalla, caja de acción y eventos de reinicio
    //------------------------------------------------------------------------------------

    create() {
        var datosPantalla = this.obtenerMedidasPantalla(); // Ancho, alto y estado anti-doble reinicio

        this.crearFondoYTitulo(datosPantalla); // Velo oscuro y cabecera GAME OVER
        this.crearBotonReinicio(datosPantalla); // Texto CTA y caja semitransparente detrás
        this.configurarReinicio(datosPantalla); // Conecta clic/toque y ESPACIO para reiniciar
    }

    //------------------------------------------------------------------------------------
    // 1. Medidas y estado inicial
    //------------------------------------------------------------------------------------

    obtenerMedidasPantalla() {
        return {
            gameW: this.sys.game.config.width, // Ancho lógico del juego
            gameH: this.sys.game.config.height, // Alto lógico del juego
            reiniciando: false // Evita que se dispare el reinicio dos veces seguidas
        };
    }

    //------------------------------------------------------------------------------------
    // 2. Fondo y título
    //------------------------------------------------------------------------------------

    crearFondoYTitulo(datos) {
        this.add.rectangle(datos.gameW / 2, datos.gameH / 2, datos.gameW, datos.gameH, 0x000000, 0.72) // Capa oscura que tapa el nivel pausado
            .setInteractive() // Bloquea clics hacia el nivel de detrás
            .setDepth(0); // Capa base

        this.add.text(datos.gameW / 2, datos.gameH / 2 - 115, 'GAME OVER', { // Título principal de cierre
            font: '48px Arial',
            fill: '#ffd500' // Amarillo para destacar sobre el fondo oscuro
        }).setOrigin(0.5).setDepth(2); // Centrado y por encima de la caja
    }

    //------------------------------------------------------------------------------------
    // 3. Llamada a la acción (CTA) y caja
    //------------------------------------------------------------------------------------

    crearBotonReinicio(datos) {
        var xCentro = datos.gameW / 2; // Eje horizontal central
        var yTexto = datos.gameH / 2 + 105; // Altura del mensaje de reinicio

        var textoIniciar = this.add.text(xCentro, yTexto, 'Pulsa ESPACIO o haz clic para jugar', { // Indicación para volver a empezar
            font: '22px Arial',
            fill: '#00d1ff'
        }).setOrigin(0.5).setDepth(2); // Texto encima del fondo

        this.add.graphics() // Rectángulo semitransparente para mejorar legibilidad
            .fillStyle(0x000000, 0.7)
            .fillRect(
                xCentro - textoIniciar.width / 2 - 12, // Margen izquierdo
                yTexto - textoIniciar.height / 2 - 10, // Margen superior
                textoIniciar.width + 24, // Ancho con padding
                textoIniciar.height + 20 // Alto con padding
            )
            .setDepth(1); // Entre el velo (0) y el texto (2)
    }

    //------------------------------------------------------------------------------------
    // 4. Limpieza de audio, flags y reinicio de escena
    //------------------------------------------------------------------------------------

    configurarReinicio(datos) {
        var escena = this; // Referencia de GameOver para usarla dentro del callback

        var recomenzar = function () { // Reinicia el nivel actual desde cero
            if (datos.reiniciando) return; // Si ya está reiniciando, ignora repeticiones
            datos.reiniciando = true; // Bloquea nuevas entradas

            escena.limpiarMusica(); // Detiene y destruye la música del nivel
            escena.resetearNivelOrigen(); // Limpia referencias y flags del nivel

            escena.scene.stop('GameOver') // Cierra la pantalla de Game Over
                .stop(escena.escenaNivelKey) // Detiene la escena del nivel pausado
                .start(escena.escenaNivelKey); // Vuelve a cargar el nivel desde el principio
        };

        this.input.once('pointerdown', recomenzar); // Reinicia al tocar o hacer clic
        this.input.keyboard.once('keydown-SPACE', recomenzar); // Reinicia con barra espaciadora
    }

    limpiarMusica() {
        if (!this.musicaNivel) return; // Nada que limpiar si no llegó música
        this.musicaNivel.stop(); // Para la reproducción actual
        this.musicaNivel.destroy(); // Libera el recurso de audio
        this.musicaNivel = null; // Evita reutilizar una instancia destruida
    }

    resetearNivelOrigen() {
        var nivel = this.scene.get(this.escenaNivelKey); // Busca la escena del nivel pausado
        if (!nivel) return; // Si no existe, sale sin error
        nivel.musicaNivel1 = null; // Limpia la referencia guardada en el nivel
        nivel.gameOverActivo = false; // Permite volver a activar el cierre en la nueva partida
    }
}