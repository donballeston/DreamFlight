
//========================================================================================
//=================== PANTALLA GAME OVER ================================================
//========================================================================================

class GameOver extends Phaser.Scene {

    constructor() {
        super({ key: 'GameOver' });
    }

    create() {

        //====================================================================================
        //=================== FONDO Y DIMENSIONES ============================================
        //====================================================================================

        // Obtengo el ancho y el alto del juego
        var gameW = this.sys.game.config.width;
        var gameH = this.sys.game.config.height;

        // Creo un fondo negro interactivo
        var bg = this.add.rectangle(
            gameW / 2,
            gameH / 2,
            gameW,
            gameH,
            0x000000
        );

        bg.setInteractive();
        bg.depth = 0;

        //====================================================================================
        //=================== TÍTULO, CONTROLES Y CAJA DE INICIO =============================
        //====================================================================================

        // Creo el título principal centrado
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

        // Creo el texto para iniciar la partida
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

        // Creo el rectángulo semitransparente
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

        // Al hacer clic, vuelvo a iniciar el nivel
        this.input.once('pointerdown', function () {
            this.scene.start('EscenaNivel1');
        }, this);

        // Al pulsar ESPACIO, vuelvo a iniciar el nivel
        this.input.keyboard.once('keydown-SPACE', function () {
            this.scene.start('EscenaNivel1');
        }, this);

    }
}
