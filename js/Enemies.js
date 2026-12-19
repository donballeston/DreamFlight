//========================================================================================
//============================== ENEMIGOS DESDE TILED ====================================
//========================================================================================

class Enemies {
    //------------------------------------------------------------------------------------
    // Creación del grupo y colisiones
    //------------------------------------------------------------------------------------
    constructor(escena, jugador, map, capaNombre, animKey, gestorVidas, velImpulso, velPlaneo) {
        this.velImpulso = velImpulso || 600;
        this.velPlaneo = velPlaneo || 35;
        this.sueloMundo = escena.physics.world.bounds.bottom;

        // Grupo sin gravedad ni empuje al chocar con Lua
        this.grupo = escena.physics.add.group({ allowGravity: false, immovable: true });

        var capa = map.getObjectLayer(capaNombre);
        if (capa && capa.objects) {
            var ox = capa.offsetX || 0;
            var oy = capa.offsetY || 0;

            for (var i = 0; i < capa.objects.length; i++) {
                var obj = capa.objects[i];

                // Crea la medusa alineada a la base izquierda de Tiled
                var medusa = this.grupo.create(obj.x + ox, obj.y + oy, 'enemy');
                medusa.setOrigin(0, 1);
                medusa.play({ key: animKey, startFrame: Phaser.Math.Between(0, 5) });

                // Dirección vertical inicial (-1 sube, 1 baja) y hitbox ajustada
                medusa.dirY = Phaser.Math.RND.pick([-1, 1]);
                medusa.body.updateFromGameObject();
                medusa.body.setSize(100, 170, false);
                medusa.body.setOffset(12, 40);
                medusa.setCollideWorldBounds(true);
                medusa.setVelocityY(medusa.dirY * this.velPlaneo);
            }
        }

        // Daño al tocar a Lua
        escena.physics.add.overlap(jugador, this.grupo, function (lua, medusa) {
            gestorVidas.recibirMuerte(lua);
        });
    }

    //------------------------------------------------------------------------------------
    // Movimiento y rebotes por fotograma
    //------------------------------------------------------------------------------------
    actualizar() {
        var medusas = this.grupo.getChildren();

        for (var i = 0; i < medusas.length; i++) {
            var medusa = medusas[i];
            if (!medusa.body) continue;

            // Rebota en techo o borde inferior del mundo
            if (medusa.body.blocked.up) {
                medusa.dirY = 1;
            } else if (medusa.body.bottom >= this.sueloMundo) {
                medusa.y = this.sueloMundo;
                medusa.dirY = -1;
            }

            // Impulso en la segunda mitad de la animación; planeo en la primera
            var vel = this.velPlaneo;
            var anim = medusa.anims.currentAnim;
            var frame = medusa.anims.currentFrame;

            if (anim && frame && frame.index > anim.frames.length / 2) {
                vel = this.velImpulso;
            }

            medusa.setVelocityY(medusa.dirY * vel);
        }
    }
}