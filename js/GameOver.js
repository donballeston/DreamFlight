//========================================================================================
//=================== PANTALLA GAME OVER ================================================
//========================================================================================

class GameOver extends Phaser.Scene {

    constructor() {
        super({ key: 'GameOver' }); // Clave de escena
    }

    init(data) {
        this.escenaNivelKey = data?.escenaNivel || 'EscenaNivel1'; // Nivel origen
        this.musicaNivel = data?.musica || null; // Música activa
    }

    create() {
        var escena = this; // Referencia de escena
        var reiniciando = false; // Evita doble reinicio
        var gameW = this.sys.game.config.width; // Ancho lógico
        var gameH = this.sys.game.config.height; // Alto lógico

        //--------------------------------------------------------------------------------
        // Fondo y textos
        //--------------------------------------------------------------------------------

        this.add.rectangle(gameW / 2, gameH / 2, gameW, gameH, 0x000000, 0.72).setInteractive().setDepth(0); // Velo oscuro
        this.add.text(gameW / 2, gameH / 2 - 115, 'GAME OVER', { font: '48px Arial', fill: '#ffd500' }).setOrigin(0.5).setDepth(2); // Título

        var textoIniciar = this.add.text(gameW / 2, gameH / 2 + 105, 'Pulsa ESPACIO o haz clic para jugar', { font: '22px Arial', fill: '#00d1ff' }).setOrigin(0.5).setDepth(2); // CTA
        this.add.graphics().fillStyle(0x000000, 0.7).fillRect(gameW / 2 - textoIniciar.width / 2 - 12, gameH / 2 + 105 - textoIniciar.height / 2 - 10, textoIniciar.width + 24, textoIniciar.height + 20).setDepth(1); // Caja CTA

        //--------------------------------------------------------------------------------
        // Reinicio
        //--------------------------------------------------------------------------------

        var recomenzar = () => {
            if (reiniciando) return; // Bloquea reentrada
            reiniciando = true; // Marca reinicio

            if (escena.musicaNivel) { escena.musicaNivel.stop(); escena.musicaNivel.destroy(); escena.musicaNivel = null; } // Limpia audio
            var nivel = escena.scene.get(escena.escenaNivelKey); // Nivel origen
            if (nivel) { nivel.musicaNivel1 = null; nivel.gameOverActivo = false; } // Resetea flags

            escena.scene.stop('GameOver').stop(escena.escenaNivelKey).start(escena.escenaNivelKey); // Reinicia nivel
        };

        this.input.once('pointerdown', recomenzar); // Reinicio por clic
        this.input.keyboard.once('keydown-SPACE', recomenzar); // Reinicio por espacio
    }
}