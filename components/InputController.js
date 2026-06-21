import { GameManager } from "./GameManager.js";

const INITIAL_FRUIT_SEQUENCE = [0, 0, 1, 2, 2, 3];
const MAX_FRUITNUM = 5;

export class InputController extends cc.Component {
    createFruitCount = 0;
    targetFruit = null;
    isTouchEnabled = true;
    isMouseDown = false;

    onLoad() {
        this.constructor.instance = this;
    }

    start() {
        this.node.on(cc.Node.EventType.TOUCH_START, this.onTouchMove, this);
        this.node.on(cc.Node.EventType.TOUCH_MOVE, this.onTouchMove, this);
        this.node.on(cc.Node.EventType.TOUCH_END, this.onTouchEnd, this);
        this.node.on(cc.Node.EventType.TOUCH_CANCEL, this.onTouchEnd, this);
    }

    onTouchMove(event) {
        if (this.isTouchEnabled && this.targetFruit != null) {
            this.targetFruit.x = event.getLocation().x - cc.winSize.width / 2;
            this.isMouseDown = true;
        }
    }

    onTouchEnd(event) {
        if (this.isMouseDown && this.isTouchEnabled && this.targetFruit != null) {
            const body = this.targetFruit.getComponent(cc.RigidBody);

            body.type = cc.RigidBodyType.Dynamic;
            body.linearVelocity = cc.v2(0, -800);
            this.isMouseDown = false;
            this.targetFruit = null;

            this.scheduleOnce(this.spawnFruit, 0.5);
        }
    }

    spawnFruit() {
        GameManager.instance.createNewFruit(
            this.createFruitCount < INITIAL_FRUIT_SEQUENCE.length ?
            INITIAL_FRUIT_SEQUENCE[this.createFruitCount] :
            Math.floor(Math.random() * MAX_FRUITNUM));
        this.createFruitCount++;
    }
}