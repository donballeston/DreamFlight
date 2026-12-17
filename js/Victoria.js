//========================================================================================
//=========================== PUNTO DE VICTORIA (TILED) ==================================
//========================================================================================

// Defino la clase Victoria para detectar la zona de victoria en Tiled
class Victoria {
    //====================================================================
    //====================== SENSOR DESDE TILED ==========================
    //====================================================================

    // Recibo escena, jugador, mapa, capa, objeto y callback opcional
    constructor(escena, jugador, map, nombreCapa, nombreObjeto, onVictoria) {
        // Guardo escena, callback y estado inicial
        this.escena = escena;
        this.onVictoria = onVictoria;
        this.completado = false;
        this.propiedades = {};

        // Busco el objeto de victoria en la capa indicada
        var objetos = map.getObjectLayer(nombreCapa).objects;
        var objWin = objetos[0];
        for (var i = 0; i < objetos.length; i++) {
            if (objetos[i].name === nombreObjeto) {
                objWin = objetos[i];
                break;
            }
        }

        // Calculo tamaño y centro de la zona física
        var ancho = objWin.width || 64;
        var alto = objWin.height || 64;
        var centroX = objWin.x + ancho / 2;
        var centroY = objWin.y + alto / 2;

        // Creo la zona invisible con cuerpo físico estático
        this.zona = escena.add.zone(centroX, centroY, ancho, alto);
        escena.physics.add.existing(this.zona, true);

        // Copio las propiedades personalizadas del objeto en Tiled
        if (objWin.properties) {
            for (var j = 0; j < objWin.properties.length; j++) {
                var prop = objWin.properties[j];
                this.propiedades[prop.name] = prop.value;
            }
        }

        //================================================================
        //======================== DETECCIÓN CON LUA =====================
        //================================================================

        // Detecto cuando Lua entra en la zona de victoria
        var self = this;
        escena.physics.add.overlap(jugador, this.zona, function () {
            self.activarVictoria();
        });
    }

    //====================================================================
    //======================== LÓGICA DE VICTORIA ========================
    //====================================================================

    // Ejecuta la victoria una sola vez
    activarVictoria() {
        if (this.completado) {
            return;
        }
        this.completado = true;

        // Ejecuto el callback o cambio a siguienteEscena si existe
        if (this.onVictoria) {
            this.onVictoria(this.propiedades);
            return;
        }
        if (this.propiedades.siguienteEscena) {
            this.escena.scene.start(this.propiedades.siguienteEscena);
        }
    }
}