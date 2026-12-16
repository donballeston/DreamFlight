// Defino la clase Pickups para crear recogibles desde Tiled y gestionarlos al tocarlos
class Pickups {
    // Recibo escena, jugador, mapa, nombre de capa, animación, vuelo y hud
    constructor(escena, jugador, map, nombreCapa, animKey, vuelo = null, hud = null) {
        // Guardo la referencia a la escena
        this.escena = escena;
        // Creo el grupo físico sin gravedad ni desplazamiento al chocar
        this.grupo = escena.physics.add.group({ allowGravity: false, immovable: true });
        // Obtengo la capa de objetos de pickups del mapa
        const capa = map.getObjectLayer(nombreCapa);
        // Recorro cada objeto colocado en Tiled
        capa.objects.forEach((obj) => {
            // Creo el sprite en las coordenadas de Tiled y reproduzco su animación
            this.grupo.create(obj.x, obj.y, 'pickup').play(animKey);
        });
        // Detecto cuando el jugador toca un pickup
        escena.physics.add.overlap(jugador, this.grupo, (lua, pickup) => {
            // Recargo la energía de vuelo si existe el sistema
            if (vuelo) vuelo.recargar();
            // Sumo el pickup al contador si existe el HUD
            if (hud) hud.sumarAurea();
            // Destruyo el pickup recogido
            pickup.destroy();
        });
    }
}