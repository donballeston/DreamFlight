//========================================================================================
//======================================== PICKUPS =======================================
//========================================================================================

// Clase Pickups para crear las áureas desde Tiled y recogerlas
class Pickups {
    // Recibe escena, jugador, mapa, capa, animación, vuelo, hud y victoria
    constructor(escena, jugador, map, nombreCapa, animKey, vuelo, hud, victoria) {
        // Guardo la escena
        this.escena = escena;

        // Creo el grupo sin gravedad y sin que se muevan al chocar
        this.grupo = escena.physics.add.group({ allowGravity: false, immovable: true });

        // Busco los objetos de la capa en Tiled
        var capa = map.getObjectLayer(nombreCapa);
        var objetos = (capa && capa.objects) ? capa.objects : [];

        // Paso al HUD el total de auras del nivel
        if (hud) {
            hud.setTotalAureas(objetos.length);
        }

        // Creo cada pickup/aura en su sitio y reproduzco su animación
        for (var i = 0; i < objetos.length; i++) {
            var obj = objetos[i];
            var item = this.grupo.create(obj.x, obj.y, 'pickupAura');
            if (animKey && escena.anims.exists(animKey)) {
                item.play(animKey);
            }
        }

        // Cuando Lua toca un Aura
        escena.physics.add.overlap(jugador, this.grupo, function (lua, pickupAura) {
            // Recargo vuelo
            vuelo.recargar();

            // Sumo 1 punto en el HUD
            hud.sumarAurea(1);

            // Borro el pickup recogido
            pickupAura.destroy();

            // Si ya se han recogido todos, desbloqueo la meta
            if (hud.totalAureas > 0 && hud.aureas >= hud.totalAureas) {
                if (victoria) {
                    victoria.desbloquear();
                }
            }
        });
    }
}