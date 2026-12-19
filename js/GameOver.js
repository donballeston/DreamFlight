//========================================================================================
//=================== PANTALLA GAME OVER ================================================
//========================================================================================

class GameOver extends Phaser.Scene {

    constructor() {
        super({ key: 'GameOver' });
    }

    init(data) {
        this.escenaNivelKey = (data && data.escenaNivel) ? data.escenaNivel : 'EscenaNivel1';
        this.musicaNivel = (data && data.musica) ? data.musica : null;
    }

    create() {
        var escena = this;
        var reiniciando = false;

        //====================================================================================
        //=================== FONDO Y DIMENSIONES ============================================
        //====================================================================================

        var gameW = this.sys.game.config.width;
        var gameH = this.sys.game.config.height;

        // Velo semitransparente para dejar visible EscenaNivel1 paralizada
        var bg = this.add.rectangle(
            gameW / 2,
            gameH / 2,
            gameW,
            gameH,
            0x000000,
            0.72
        );

        bg.setInteractive();
        bg.depth = 0;

        //====================================================================================
        //=================== TÍTULO, CONTROLES Y CAJA DE INICIO =============================
        //====================================================================================

        var titulo = this.add.text(
            gameW / 2,
            gameH / 2 - 115,
            'GAME OVER',
            {
                font: '48px Arial',
                fill: '#ffd500'
            }
        );

        titulo.setOrigin(0.5, 0.5);
        titulo.depth = 2;

        var textoIniciar = this.add.text(
            gameW / 2,
            gameH / 2 + 105,
            'Pulsa ESPACIO o haz clic para jugar',
            {
                font: '22px Arial',
                fill: '#00d1ff'
            }
        );

        textoIniciar.setOrigin(0.5, 0.5);
        textoIniciar.depth = 2;

        var textBg = this.add.graphics();

        textBg.fillStyle(0x000000, 0.7);

        textBg.fillRect(
            gameW / 2 - textoIniciar.width / 2 - 12,
            gameH / 2 + 105 - textoIniciar.height / 2 - 10,
            textoIniciar.width + 24,
            textoIniciar.height + 20
        );

        textBg.depth = 1;

        //====================================================================================
        //=================== TRANSICIÓN A ESCENANIVEL1 =====================================
        //====================================================================================

        var recomenzar = function () {
            if (reiniciando) {
                return;
            }
            reiniciando = true;

            // Destruyo la música del nivel justo al continuar
            if (escena.musicaNivel) {
                escena.musicaNivel.stop();
                escena.musicaNivel.destroy();
                escena.musicaNivel = null;
            }

            var nivel = escena.scene.get(escena.escenaNivelKey);
            if (nivel) {
                nivel.musicaNivel1 = null;
                nivel.gameOverActivo = false;
            }

            escena.scene.stop('GameOver');
            escena.scene.stop(escena.escenaNivelKey);
            escena.scene.start(escena.escenaNivelKey);
        };

        this.input.once('pointerdown', recomenzar);
        this.input.keyboard.once('keydown-SPACE', recomenzar);
    }
}