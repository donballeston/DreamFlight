//========================================================================================
//===================PANTALLA DE TÍTULO (ESCENATITULO)===================================
//========================================================================================

class EscenaTitulo extends Phaser.Scene {
    // Declara la clase "EscenaTitulo" heredando de "Phaser.Scene"
    constructor() {
        // Registra la clave 'EscenaTitulo' para que EscenaCarga pueda llamarla
        super({ key: 'EscenaTitulo' });
    }

    // Crea los elementos visuales y controles de la pantalla de título
    create() {
        // Guarda el ancho y el alto del lienzo
        const ancho = this.scale.width;
        const alto = this.scale.height;

        // Título principal centrado arriba
        this.add.text(ancho / 2, alto / 2 - 110, 'DREAM FLIGHT', {
            fontSize: '48px',
            color: '#ffffff'
        }).setOrigin(0.5);

        // Instrucciones de controles centradas
        this.add.text(ancho / 2, alto / 2 - 10, 'Controles:\nA / D : Correr izquierda / derecha\nSPACE : Volar', {
            fontSize: '20px',
            color: '#dddddd',
            align: 'center'
        }).setOrigin(0.5);

        // Texto interactivo para iniciar la partida
        const textoIniciar = this.add.text(ancho / 2, alto / 2 + 100, 'Pulsa ESPACIO o haz clic aquí para jugar', {
            fontSize: '22px',
            color: '#00d1ff'
        })
            .setOrigin(0.5)
            .setInteractive();

        // Salta a 'EscenaNivel1' al hacer clic
        textoIniciar.on('pointerdown', () => this.scene.start('EscenaNivel1'));

        // Salta a 'EscenaNivel1' al pulsar ESPACIO una vez
        this.input.keyboard.once('keydown-SPACE', () => this.scene.start('EscenaNivel1'));
    }
}