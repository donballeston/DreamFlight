//========================================================================================
//======================================== PICKUPS =======================================
//========================================================================================

// Defino la clase Pickups para crear recogibles desde Tiled y recogerlos al tocarlos
class Pickups {
    //====================================================================
    //======================= GRUPO Y OBJETOS TILED ======================
    //====================================================================

    // Recibo escena, jugador, mapa, capa, animación, vuelo y hud
    constructor(escena, jugador, map, nombreCapa, animKey, vuelo, hud) {
        // Guardo la referencia a la escena
        this.escena = escena;

        // Creo el grupo físico sin gravedad y sin desplazamiento al chocar
        this.grupo = escena.physics.add.group({ allowGravity: false, immovable: true });

        // Recorro los objetos de la capa indicada en Tiled y creo cada pickup
        var objetos = map.getObjectLayer(nombreCapa).objects;
        for (var i = 0; i < objetos.length; i++) {
            var obj = objetos[i];
            var item = this.grupo.create(obj.x, obj.y, 'pickup');
            item.play(animKey);
        }

        //================================================================
        //======================= RECOGIDA CON JUGADOR ===================
        //================================================================

        // Detecto cuando Lua toca un pickup
        escena.physics.add.overlap(jugador, this.grupo, function (lua, pickup) {
            // Recargo la energía de vuelo
            vuelo.recargar();
            // Sumo 1 áurea en el HUD
            hud.sumarAurea();
            // Destruyo el pickup recogido
            pickup.destroy();
        });
    }
}