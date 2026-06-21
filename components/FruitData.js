import { GameManager } from "./GameManager.js";
import { SpriteEffects } from "./SpriteEffects.js";

const GAME_OVER_DELAY = 3;

export class FruitData extends cc.Component {
    static downWall = cc.Node;
    static fruitNode = cc.Node;
    static lineNode = cc.Node;
    static fruitTargetNode = cc.Node;

    testEndDJS = 0;

    start() {
        this.range = (cc.winSize.width - this.node.width) / 2;
    }

    update(dt) {
        if (this.node.x > this.range)
            this.node.x = this.range;
        if (this.node.x < -this.range)
            this.node.x = -this.range;
        if (this.node.parent === this.fruitNode) {
            this.testEndDJS += dt;
            if (this.node.y + this.node.width / 2 > this.lineNode.y &&
                this.testEndDJS > GAME_OVER_DELAY)
                this.endGame();
        }
    }

    endGame() {
        this.enabled = false;
        this.fruitTargetNode.active = false;

        for (const fruit of this.fruitNode.children) {
            fruit.removeComponent(cc.RigidBody);
            fruit.removeComponent(cc.PhysicsCircleCollider);
        }

        cc.tween(this.node)
            .to(0.3, { opacity: 0, color: cc.Color.RED })
            .to(0.3, { opacity: 255, color: cc.Color.WHITE })
            .union().repeat(3)
            .call(() => {
                if (this.lineNode.active) {
                    this.lineNode.active = false;
                    GameManager.instance.clearFruits();
                }
            })
            .start();
    }

    onBeginContact(contact, selfCollider, otherCollider) {
        const selfNode = selfCollider.node;
        const otherNode = otherCollider.node;

        if (otherNode === this.downWall)
            selfNode.parent = this.fruitNode;
        if (otherNode.parent === this.fruitNode) {
            selfNode.parent = this.fruitNode;
            if (selfNode.y < otherNode.y ||
                selfNode.y == otherNode.y && selfNode.x < otherNode.x)
                return;

            selfNode.getComponent(cc.RigidBody).angularVelocity = 0;
            if (selfNode.fruitNum == otherNode.fruitNum &&
                selfNode.fruitNum < 10 && selfCollider.enabled && otherCollider.enabled)
                this.mergeFruit(selfCollider, otherCollider);
        }
    }

    mergeFruit(selfCollider, otherCollider) {
        const selfNode = selfCollider.node;
        const otherNode = otherCollider.node;
        const fruitNum = selfNode.fruitNum;

        selfNode.getComponent(FruitData).testEndDJS = 0;
        otherNode.getComponent(FruitData).testEndDJS = 0;
        selfCollider.enabled = false;
        otherCollider.enabled = false;

        GameManager.instance.addScore(fruitNum + 1);

        cc.tween(selfNode)
            .to(.1, { position: otherNode.position })
            .call(() => {
                if (!this.fruitTargetNode.active)
                    return;

                GameManager.instance.createLevelUpFruit(fruitNum + 1, otherNode.position);
                SpriteEffects.instance.createSplash(fruitNum, otherNode.position, otherNode.width);
                if (fruitNum == 9)
                    SpriteEffects.instance.createRibbons();

                selfNode.destroy();
                otherNode.destroy();
            })
            .start();
    }
}