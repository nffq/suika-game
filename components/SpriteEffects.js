import { GameManager } from "./GameManager.js";
import { InputController } from "./InputController.js";

const SPLASH_PARTICLE_COUNT = 15;
const RIBBON_PARTICLE_COUNT = 70;

export class SpriteEffects extends cc.Component {
    static downEffect = cc.Node;
    static upEffect = cc.Node;
    static splash = cc.SpriteFrame;
    static ribbons = cc.SpriteFrame;

    splashNodePool = new cc.NodePool;
    ribbonNodePool = new cc.NodePool;

    onLoad() {
        this.constructor.instance = this;
    }

    start() {
        this.upEffect.children[0].opacity = 0;
        this.upEffect.children[1].scale = 0;
        cc.tween(this.upEffect.children[1].children[0])
            .by(5, { angle: 360 }).repeatForever().start();

        for (let i = 0; i < SPLASH_PARTICLE_COUNT * 10; i++)
            this.splashNodePool.put(this.getSplashNode());
        for (let i = 0; i < RIBBON_PARTICLE_COUNT; i++)
            this.ribbonNodePool.put(this.getRibbonNode());
    }

    getSplashNode() {
        if (this.splashNodePool.size() > 0)
            return this.splashNodePool.get();

        const node = new cc.Node;
        node.addComponent(cc.Sprite);
        node.getComponent(cc.Sprite).spriteFrame =
            this.splash[Math.floor(Math.random() * this.splash.length)];

        return node;
    }

    getRibbonNode() {
        if (this.ribbonNodePool.size() > 0)
            return this.ribbonNodePool.get();

        const node = new cc.Node;
        node.addComponent(cc.Sprite);
        node.getComponent(cc.Sprite).spriteFrame =
            this.ribbons[Math.floor(Math.random() * this.ribbons.length)];

        return node;
    }

    createSplash(fruitNum, position, width) {
        for (let i = 0; i < SPLASH_PARTICLE_COUNT + fruitNum; i++) {
            const node = this.getSplashNode();

            node.parent = this.downEffect;
            node.position = position;
            node.scale = 2 * Math.random() + width / 100;
            node.opacity = 255;

            this.runSplashAction(node, width);
        }
    }

    runSplashAction(node, width) {
        const angle = 6.2832 * Math.random();
        const distance = 30 * Math.random() + width / 2;
        const target = cc.v2(Math.cos(angle) * distance, Math.sin(angle) * distance);
        const duration = 0.5 * Math.random();
        const rotation = 720 * Math.random() - 360;

        node.runAction(
            cc.sequence(
                cc.spawn(
                    cc.moveBy(duration, target),
                    cc.scaleTo(duration + 0.5, 0.3),
                    cc.rotateBy(duration + 0.5, rotation)
                ),
                cc.fadeOut(0.1),
                cc.callFunc(() => this.splashNodePool.put(node))
            )
        );
    }

    createRibbons() {
        cc.tween(this.upEffect.children[0])
            .to(0.5, { opacity: 150 })
            .delay(2.5)
            .set({ opacity: 0 })
            .start();
        this.upEffect.children[1].runAction(
            cc.sequence(
                cc.callFunc(() => {
                    InputController.instance.isTouchEnabled = false;
                }),
                cc.place(cc.v2(0)),
                cc.spawn(cc.jumpBy(1, 0, 0, 300, 1), cc.scaleTo(1, 1)),
                cc.delayTime(1),
                cc.spawn(cc.moveTo(1, cc.v2(0, 1000)), cc.scaleTo(1, 0)),
                cc.callFunc(() => {
                    InputController.instance.isTouchEnabled = true;
                    GameManager.instance.addScore(100);
                })
            )
        );

        for (let i = 0; i < RIBBON_PARTICLE_COUNT; i++) {
            const node = this.getRibbonNode();

            node.parent = this.upEffect;
            node.position = cc.v2(0, 490);
            node.scale = Math.random() + 0.5;
            node.opacity = 255;

            this.runRibbonAction(node);
        }
    }

    runRibbonAction(node) {
        const angle = 6.2832 * Math.random();
        const distance = 360 * Math.random();
        const target = cc.v2(Math.cos(angle) * distance, Math.sin(angle) * distance + 640);
        const height = -1300 * Math.random() - 1000;
        const duration = 1.36 * Math.random() + 1.02;
        const delay = 0.765 * Math.random() + 3.4;

        const choice = Math.random() * 16;
        const rotation = (1200 + 1800 * Math.random()) * (choice & 1 ? 1 : -1);
        const width1 = (100 + 100 * Math.random()) * (choice & 2 ? 1 : -1);
        const width2 = (100 + 100 * Math.random()) * (choice & 4 ? 1 : -1);

        node.runAction(
            cc.spawn(
                cc.moveTo(0.255, target).easing(cc.easeCubicActionOut()),
                cc.moveBy(4.25, 0, height),
                cc.rotateBy(4.25, rotation),
                cc.sequence(
                    cc.moveBy(duration, width1, 0),
                    cc.moveBy(duration, width2, 0),
                    // cc.moveBy(duration, width3, 0)
                ),
                cc.sequence(
                    cc.delayTime(delay),
                    cc.fadeOut(0.17),
                    cc.callFunc(() => this.ribbonNodePool.put(node))
                )
            )
        );
    }
}