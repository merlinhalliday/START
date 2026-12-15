function preload() {
    const scene = this;
    scene.load.image('bg', 'assets/starfield.jpg');
    scene.load.image('mask', 'assets/mask.png');
    scene.load.spritesheet('cannon', 'assets/cannon.png', { frameWidth: 25, frameHeight: 150 });
    scene.load.spritesheet('bomb', 'assets/bomb.png', { frameWidth: 22, frameHeight: 22 });
    scene.load.image('bullet', 'assets/bullet.png');
    scene.load.atlas('flares', 'assets/flares.png', 'assets/flares.json');
}
function create() {
    const scene = this;
    scene.add.image(0, 0, 'bg').setOrigin(0);
    scene.add.image(0, 0, 'mask').setOrigin(0);
    const cannon = scene.add.image(600, 700, 'cannon', 7).setOrigin(0.5, 1);
    const score = scene.add.text(36, 32, 'Score  0', {fontSize: '40px'});
    const countdown = scene.add.text(1010, 32, '45s', {fontSize: '40px'});
    let points = 0;
    let seconds = 45;
    //bullets
    const bullets = scene.physics.add.group();
    //bombs
    const bombs = scene.physics.add.group({
        maxSize: 10,
    });

    if (!scene.anims.exists('pulse')) {
        scene.anims.create({
            key: 'pulse', frames: scene.anims.generateFrameNumbers('bomb'),
            frameRate: 20, repeat: -1
        });
    }
    const particles = scene.add.particles(0, 0, 'flares', {
        frame: ['red', 'yellow'], lifespan: 500, speed: 150,
        scale: {start: .35, end: 0}, emitting: false
    });

    function aim(pointer) {
        cannon.rotation = -Math.atan2(600 - pointer.x, 700 - pointer.y);
    }

    scene.input.on('pointermove', aim);
    scene.input.on('pointerdown', pointer => {
        if (seconds === 0) {
            scene.scene.restart();
            return;
        }
        aim(pointer);
        const charge = Number(cannon.frame.name);
        if (charge === 0) return;
        const dx = Math.sin(cannon.rotation);
        const dy = -Math.cos(cannon.rotation);
        const spark = bullets.create(600 + 150*dx, 700 + 150*dy, 'bullet');
        spark.setVelocity(dx*500, dy*500);
        cannon.setFrame(charge - 1);
    });

    scene.physics.add.overlap(bullets, bombs, (spark, bomb) => {
        particles.explode(12, bomb.x, bomb.y);
        spark.destroy();
        bomb.destroy();
        points++;
        score.setText('Score  ' + points);
    });

    scene.time.addEvent({delay: 1000, loop: true, callback() {
        seconds--;
        countdown.setText(seconds + 's');
        if (seconds === 0) {
            scene.physics.pause();
            scene.time.removeAllEvents();
            scene.add.text(640, 340, 'Score ' + points + '  /  Tap to replay',
                {fontSize: '48px', backgroundColor: '#161531', padding: {x:20,y:15}}).setOrigin(.5);
            return;
        }
        cannon.setFrame(Math.min(7, Number(cannon.frame.name) + 1));
        const bomb = bombs.get(Phaser.Math.Between(45,1235), -20, 'bomb');
        if (bomb) bomb.play('pulse').setVelocity(0, 110);
    }});

    scene.events.on('update', () => {
        for (const spark of bullets.getChildren().slice()) {
            if (spark.x < 0 || spark.x > 1280 || spark.y < 0 || spark.y > 720) spark.destroy();
        }
        for (const bomb of bombs.getChildren().slice()) {
            if (bomb.y > 720) {
                bomb.destroy();
                points--;
                score.setText('Score  ' + points);
            }
        }
    });
}

new Phaser.Game({
    type: Phaser.CANVAS, width: 1280, height: 720,
    physics: {default:'arcade'},
    scale: {mode:Phaser.Scale.FIT, autoCenter:Phaser.Scale.CENTER_BOTH},
    scene: {preload, create}
});
