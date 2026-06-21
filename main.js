import * as components from "./components/index.js";

// Register components
for (const cls of Object.values(components)) {
    cc._RF.push({ exports: {} }, cls.name, cls.name);

    for (const [field, type] of Object.entries(cls))
        cc._decorator.property(type)(cls.prototype, field);
    cc._decorator.ccclass(cls);

    cc._RF.pop();
}

// Setup UI
const gameAreaElement = document.getElementById("game-area");
const gameOverElement = document.getElementById("game-over");
const gameScoreElement = document.getElementById("game-score");
const reloadButton = document.getElementById("game-load");

cc.director.on(cc.Director.EVENT_AFTER_SCENE_LAUNCH, () => {
    gameOverElement.classList.add("hidden");
});
cc.director.on("EVENT_GAME_OVER", score => {
    gameScoreElement.innerText = score;
    gameOverElement.classList.remove("hidden");
});
reloadButton.addEventListener("click", () => {
    cc.director.loadScene("game-scene");
});

gameAreaElement.style.width = cc.sys.isMobile ? "100%" : "430px";
gameAreaElement.style.height = cc.sys.isMobile ? "100%" : "754px";
gameAreaElement.hidden = false;

// Managed assets
cc.AssetLibrary.getLibUrlNoExt =
    (file, raw) => (raw ? "assets/" : "imports/") + file;

cc.AssetLibrary.init({
    libraryPath: "/",
    packedAssets: {
        "scene-tree": ["scene"],
        "scene-textures": ["atlas"],
        "scene-sprites": [
            "qtaj", "mijz", "xvbv", "jdxr", "pnuj", "ycwt",
            "mybp", "trsu", "quoi", "zynl", "fvmn", "njyl",
            "atpo", "ksem", "yvnv", "iqov", "ctpn", "kucs",
            "yytm", "jzun", "ncjd", "ydyv", "ddtt", "tvtv",
            "cxet", "gfqt", "pptf", "nsvy", "zebn", "ivfi",
            "xwaj", "gmqp", "ycoe", "ajsy", "qgwf", "ypvb",
            "gzrj", "fsel", "vexg", "gktt", "rrwo", "umfu",
            "cfdh"
        ]
    }
});

// Run game
cc.game.run({
    id: "game-canvas",
    scenes: [{
        url: "db://game-scene.fire",
        uuid: "scene"
    }],
    renderMode: 1,
    frameRate: 60,
    groupList: ["default"],
    collisionMatrix: [[true]]
}, () => {
    cc.director.getCollisionManager().enabled = true;
    cc.director.getPhysicsManager().enabled = true;
    cc.director.getPhysicsManager().gravity = cc.v2(0, -300);

    cc.director.loadScene("game-scene");
});