//========================================================================================
//=========================== HUD DE ÁUREAS Y VIDAS =====================================
//========================================================================================

// Clase HUD para mostrar puntos con icono y corazones arriba a la izquierda
class HUD {
    // Recibe la escena, el total de áureas, la posición (x, y) y el máximo de vidas
    constructor(escena, totalAureas, x, y, maxVidas) {
        // Guardo la escena
        this.escena = escena;
        // Total de áureas del nivel (empieza en 0 y luego Pickups pone el total real)
        this.totalAureas = totalAureas || 0;
        // Áureas recogidas hasta ahora
        this.aureas = 0;

        // Posición base en pantalla
        this.x = x || 20;
        this.y = y || 20;

        // Vidas máximas y vidas actuales
        this.maxVidas = maxVidas || 5;
        this.vidasActuales = this.maxVidas;

        // Saco el zoom de la cámara para ajustar tamaños y posiciones igual que en VueloImpulso
        var zoom = this.escena.cameras.main.zoom;
        // Como los PNG son de 128x128 px, 0.25 los deja sobre los 32 px en pantalla
        var escalaIcono = 0.25 / zoom;
        var escalaTexto = 1 / zoom;

        //================================================================
        //=================== PUNTUACIÓN (ICONO + 12/66) =================
        //================================================================

        // Calculo la posición un poco más abajo de la barra de vuelo
        var posPuntos = this.calcularPosicion(this.x, this.y + 45);

        // Creo el icono de la áurea fijo en la cámara
        this.iconoAura = escena.add.image(posPuntos.x, posPuntos.y, 'aura');
        this.iconoAura.setOrigin(0, 0.5);
        this.iconoAura.setScrollFactor(0);
        this.iconoAura.setDepth(100);
        this.iconoAura.setScale(escalaIcono);

        // Calculo dónde empieza el texto justo a la derecha del icono de áurea
        var textoX = posPuntos.x + this.iconoAura.displayWidth + (12 / zoom);

        // Creo el texto de los puntos (por ejemplo 0/66)
        this.textoAureas = escena.add.text(textoX, posPuntos.y, this.formatearTexto(), {
            fontFamily: 'monospace',
            fontSize: '28px',
            color: '#fff3a1',
            stroke: '#000000',
            strokeThickness: 5
        });
        this.textoAureas.setOrigin(0, 0.5);
        this.textoAureas.setScrollFactor(0);
        this.textoAureas.setDepth(100);
        this.textoAureas.setScale(escalaTexto);

        //================================================================
        //=================== 5 CORAZONES DE VIDA ========================
        //================================================================

        // Calculo la posición de la fila de corazones, debajo de los puntos
        var posCorazones = this.calcularPosicion(this.x, this.y + 90);
        // Ancho real de un corazón ya escalado más un pequeño hueco entre ellos
        var anchoCorazon = 128 * escalaIcono;
        var separacion = anchoCorazon + (8 / zoom);

        // Guardo aquí los sprites de los corazones
        this.corazones = [];

        // Creo tantos corazones como vidas máximas (5)
        for (var i = 0; i < this.maxVidas; i++) {
            var corazonX = posCorazones.x + (i * separacion);
            var corazon = escena.add.image(corazonX, posCorazones.y, 'corazon');
            corazon.setOrigin(0, 0.5);
            corazon.setScrollFactor(0);
            corazon.setDepth(100);
            corazon.setScale(escalaIcono);

            // Meto el corazón en el array
            this.corazones.push(corazon);
        }
    }

    // Convierte coordenadas de pantalla a las de la cámara con zoom y scrollFactor(0)
    calcularPosicion(pantallaX, pantallaY) {
        var cam = this.escena.cameras.main;
        var zoom = cam.zoom;
        var centroX = cam.width / 2;
        var centroY = cam.height / 2;

        return {
            x: centroX + (pantallaX - centroX) / zoom,
            y: centroY + (pantallaY - centroY) / zoom
        };
    }

    // Pone el total de pickups del nivel (el número de la derecha en 12/66)
    setTotalAureas(total) {
        this.totalAureas = total;
        this.textoAureas.setText(this.formatearTexto());
    }

    // Devuelve el texto en formato recogidas/total (ej. 12/66)
    formatearTexto() {
        return this.aureas + '/' + this.totalAureas;
    }

    // Suma una áurea (o la cantidad que le pases) y actualiza el texto
    sumarAurea(cantidad) {
        if (!cantidad) {
            cantidad = 1;
        }
        this.aureas = this.aureas + cantidad;
        this.textoAureas.setText(this.formatearTexto());
    }

    // Reinicia las áureas a 0
    resetear() {
        this.aureas = 0;
        this.textoAureas.setText(this.formatearTexto());
    }

    // Muestra solo los corazones que corresponden a las vidas que quedan
    actualizarVidas(vidasRestantes) {
        // Evito números negativos o mayores que el máximo
        if (vidasRestantes < 0) {
            vidasRestantes = 0;
        }
        if (vidasRestantes > this.maxVidas) {
            vidasRestantes = this.maxVidas;
        }

        this.vidasActuales = vidasRestantes;

        // Recorro los corazones: si su posición es menor que las vidas que quedan, se ve; si no, se oculta
        for (var i = 0; i < this.corazones.length; i++) {
            if (i < this.vidasActuales) {
                this.corazones[i].setVisible(true);
            } else {
                this.corazones[i].setVisible(false);
            }
        }
    }
}