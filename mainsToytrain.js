import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

// シーン、カメラ、レンダラーを作成
let scene = new THREE.Scene();
let camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
let renderer = new THREE.WebGLRenderer();
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// カメラの位置を設定
camera.position.set(5, 5, 5);
camera.lookAt(0, 0, 0);

// ライトを追加
const light = new THREE.PointLight(0xffffff, 50, 1000);
light.position.set(3, 3, 3);
scene.add(light);

const ambientLight =new THREE.AmbientLight( 0xffffff, 1 );
scene.add(ambientLight);

// 座標軸を表示
const axesHelper = new THREE.AxesHelper(20);
scene.add(axesHelper);

// テクスチャを読み込む
const textureLoader = new THREE.TextureLoader();
const wheelTexture = textureLoader.load("./texture.png");


// 車輪クラス
class wheel extends THREE.Object3D {
    constructor(radius, width, segments, color, x, y, z, materialType = "standard", texture = null) {
        super(); //子クラスでconstructor定義の際、thisを使用する前に呼び出す必要あり​
        //メッシュにはgeometryとmaterialが必要​
        this.geometry = new THREE.CylinderGeometry( radius, radius, width, segments );
        
        // テクスチャ・マテリアル
        if (materialType === "wireframe") {
            this.material = new THREE.MeshPhongMaterial({
                color: color,
                wireframe: true
            });
        }
        else if (texture !== null) {
            this.material = new THREE.MeshStandardMaterial({
                map: texture
            });
        }
        else {
            this.material = new THREE.MeshStandardMaterial({
                color: color,
                flatShading: true
            });
        }
        
        this.mesh = new THREE.Mesh( this.geometry, this.material );
        this.position.set(x, y, z); // 内部の自分の位置を移動させる
        this.mesh.rotation.x = Math.PI / 2; // 回転させて横向きにする
        // 自分自身（Group）にメッシュを追加する
        this.add(this.mesh);
    }
    rotateWheel(speed) {
        this.rotation.z += speed;
    }
}

// ToyTrainクラス
class ToyTrain extends THREE.Object3D {

    constructor(texture) {

        super();

        // 円筒
        const cylinderGeometry =
            new THREE.CylinderGeometry(1, 1, 2.5, 32);

        const cylinderMaterial =
            new THREE.MeshPhongMaterial({
                color: 0x00ff00
            });

        const cylinder =
            new THREE.Mesh(
                cylinderGeometry,
                cylinderMaterial
            );

        cylinder.rotation.z = Math.PI / 2;
        cylinder.position.x = 1;

        // コーン
        const coneGeometry =
            new THREE.ConeGeometry(0.3, 0.5, 25);

        const coneMaterial =
            new THREE.MeshPhongMaterial({
                color: 0x663333
            });

        const cone =
            new THREE.Mesh(
                coneGeometry,
                coneMaterial
            );

        cone.rotation.x = Math.PI;
        cone.position.y = 1;

        // 車体
        const cubeGeometry =
            new THREE.BoxGeometry(1.5, 3, 2);

        const cubeMaterial =
            new THREE.MeshPhongMaterial({
                color: 0x0000ff
            });

        const cube =
            new THREE.Mesh(
                cubeGeometry,
                cubeMaterial
            );

        cube.position.x = 3;

        // 大車輪
        this.bigWheel1 =
            new wheel(
                0.9, 0.3, 32,
                0xff0000,
                3, -1.3, 1.2,
                "wireframe"
            );

        this.bigWheel2 =
            new wheel(
                0.9, 0.3, 32,
                0xff0000,
                3, -1.3, -1.2,
                "wireframe"
            );

        // 小車輪
        this.smallWheel1 =
            new wheel(
                0.5, 0.3, 32,
                0xffff00,
                0.2, -1.1, -1
            );

        this.smallWheel2 =
            new wheel(
                0.5, 0.3, 32,
                0xffff00,
                0.2, -1.1, 1
            );

        this.smallWheel3 =
            new wheel(
                0.5, 0.3, 32,
                0xffff00,
                1.5, -1.1, -1,
                "standard",
                texture
            );

        this.smallWheel4 =
            new wheel(
                0.5, 0.3, 32,
                0xffff00,
                1.5, -1.1, 1,
                "standard",
                texture
            );

        // ToyTrainに部品追加
        this.add(cylinder);
        this.add(cone);
        this.add(cube);

        this.add(this.bigWheel1);
        this.add(this.bigWheel2);

        this.add(this.smallWheel1);
        this.add(this.smallWheel2);
        this.add(this.smallWheel3);
        this.add(this.smallWheel4);

        // 自転中心
        const customPivot =
            new THREE.Vector3(2.0, 0, 0);

        this.children.forEach((child) => {

            child.position.sub(customPivot);

        });

    }

    update() {

        this.bigWheel1.rotateWheel(0.05);
        this.bigWheel2.rotateWheel(0.05);

        this.smallWheel1.rotateWheel(0.05);
        this.smallWheel2.rotateWheel(0.05);
        this.smallWheel3.rotateWheel(0.05);
        this.smallWheel4.rotateWheel(0.05);

        this.rotation.y += 0.01;
    }
}

// グループを作成 
const group = new THREE.Group();

const train1 = new ToyTrain(wheelTexture);
const train2 = new ToyTrain(wheelTexture);
const train3 = new ToyTrain(wheelTexture);
const train4 = new ToyTrain(wheelTexture);
const train5 = new ToyTrain(wheelTexture);

train1.position.set(0, 0, 8);
train2.position.set(-8, 0, 0);
train3.position.set(0, 0, 0);
train4.position.set(8, 0, 0);
train5.position.set(0, 0, -8);

group.add(train1);
group.add(train2);
group.add(train3);
group.add(train4);
group.add(train5);

scene.add(group);

// アニメーション 
function animate() {

    requestAnimationFrame(animate);

    train1.update();
    train2.update();
    train3.update();
    train4.update();
    train5.update();

    controls.update();

    renderer.render(scene, camera);
}

// OrbitControlsを追加​

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;

animate();
