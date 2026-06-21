import { SpriteEffects } from "./SpriteEffects.js";
import { InputController } from "./InputController.js";

export class GameManager extends cc.Component {
    static downWall = cc.Node;
    static fruitNode = cc.Node;
    static lineNode = cc.Node;
    static fruitTargetNode = cc.Node;
    static scorePanel = cc.Node;
    static fruitPre = cc.Prefab;
    static fruits = cc.SpriteFrame;

    playerScore = 0;
    currentScore = 0;
    scoreChangeValue = 0;
    fruitSize = [52, 78, 108, 119, 152, 183, 186, 258, 308, 428, 404];

    onLoad() {
        this.constructor.instance = this;
    }

    start() {
        this.lineNode.y = cc.winSize.height / 2 - 190;
        this.scorePanel.y = cc.winSize.height / 2 - 70;
        this.downWall.y = -cc.winSize.height / 2 + 40;

        cc.tween(this.lineNode)
            .call(() => this.showLine())
            .to(0.3, { opacity: 255 })
            .to(0.3, { opacity: 0 })
            .union().repeatForever().start();

        this.createNewFruit(0);
    }

    update(dt) {
        if (this.playerScore > this.currentScore) {
            this.currentScore += dt * this.scoreChangeValue * 5;
            if (this.currentScore > this.playerScore)
                this.currentScore = this.playerScore;
            this.scorePanel.getComponent(cc.Label).string =
                Math.floor(this.currentScore).toString();
        }
    }

    showLine() {
        const fruitHeight = Math.max(...this.fruitNode.children.map(
            fruit => fruit.y + fruit.width / 2
        ));
        this.lineNode.scale = fruitHeight - this.lineNode.y > -100 ? 1 : 0;
    }

    addScore(value) {
        this.playerScore += value;
        this.scoreChangeValue = this.playerScore - this.currentScore;
    }

    clearFruits() {
        let i = 0;
        for (const fruit of this.fruitNode.children.toReversed()) {
            this.scheduleOnce(() => {
                SpriteEffects.instance.createSplash(fruit.fruitNum, fruit.position, fruit.width);
                this.addScore(fruit.fruitNum + 1);
                fruit.destroy();
            }, i += 0.1);
        }

        this.scheduleOnce(() => {
            cc.director.emit("EVENT_GAME_OVER", this.playerScore);
        }, i + 1.5);
    }

    setupFruit(fruit, fruitNum) {
        const sprite = fruit.getComponent(cc.Sprite);
        const collider = fruit.getComponent(cc.PhysicsCircleCollider);

        sprite.spriteFrame = this.fruits[fruitNum];
        collider.radius = this.fruitSize[fruitNum] / 2;
        collider.apply();

        fruit.fruitNum = fruitNum;
        fruit.width = fruit.height = this.fruitSize[fruitNum];
    }

    createNewFruit(fruitNum) {
        const fruit = cc.instantiate(this.fruitPre);
        const body = fruit.getComponent(cc.RigidBody);

        this.setupFruit(fruit, fruitNum);

        fruit.parent = this.fruitTargetNode;
        fruit.position = cc.v2(0, cc.winSize.height / 2 - 90);
        fruit.scale = 0;
        body.type = cc.RigidBodyType.Static;

        cc.tween(fruit)
            .to(0.5, { scale: 1 }, { easing: "backOut" })
            .call(() => { InputController.instance.targetFruit = fruit; })
            .start();
    }

    createLevelUpFruit(fruitNum, position) {
        const fruit = cc.instantiate(this.fruitPre);
        const body = fruit.getComponent(cc.RigidBody);

        this.setupFruit(fruit, fruitNum);

        fruit.parent = this.fruitNode;
        fruit.position = position;
        fruit.scale = 0;
        body.linearVelocity = cc.v2(0, -100);

        cc.tween(fruit)
            .to(0.5, { scale: 1 }, { easing: "backOut" })
            .start();
    }
}