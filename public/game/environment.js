import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function createEnvironment(scene) {
    // === 세면대 ===
    const sinkGroup = new THREE.Group();
    const sinkMaterial = new THREE.MeshStandardMaterial({ color: "#ffffff", metalness: 0.1, roughness: 0.05 });

    const leftSink = new THREE.Mesh(new RoundedBoxGeometry(3.5, 0.8, 2.5, 4, 0.15), sinkMaterial);
    leftSink.position.set(-2.85, 0.35, -0.5);
    sinkGroup.add(leftSink);

    const rightSink = new THREE.Mesh(new RoundedBoxGeometry(3.5, 0.8, 2.5, 4, 0.15), sinkMaterial);
    rightSink.position.set(2.85, 0.35, -0.5);
    sinkGroup.add(rightSink);

    const frontSink = new THREE.Mesh(new RoundedBoxGeometry(7, 0.8, 0.4, 4, 0.1), sinkMaterial);
    frontSink.position.set(0, 0.35, 0.55);
    sinkGroup.add(frontSink);

    const backSink = new THREE.Mesh(new RoundedBoxGeometry(7, 0.8, 1, 4, 0.1), sinkMaterial);
    backSink.position.set(0, 0.35, -1.25);
    sinkGroup.add(backSink);

    const bottomSink = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.1, 1.25), sinkMaterial);
    bottomSink.position.set(0, 0.25, -0.125);
    sinkGroup.add(bottomSink);

    const stopper = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.05), sinkMaterial);
    stopper.position.set(0, 0.3, -0.45);
    sinkGroup.add(stopper);

    sinkGroup.traverse(obj => {
        if (obj.isMesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
        }
    });
    scene.add(sinkGroup);

    // === 수도꼭지 ===
    const faucetGroup = new THREE.Group();
    const faucetMaterial = new THREE.MeshStandardMaterial({ color: "#444444", metalness: 0.5, roughness: 0.1 });

    const faucetBase = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.5, 0.2), faucetMaterial);
    faucetBase.position.set(0, 1, -0.95);
    faucetGroup.add(faucetBase);

    const faucetArm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.1, 0.55), faucetMaterial);
    faucetArm.position.set(0, 1, -0.75);
    faucetGroup.add(faucetArm);

    const faucetHandle = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.05, 0.5), faucetMaterial);
    faucetHandle.position.set(0, 1.25, -0.8);
    faucetGroup.add(faucetHandle);

    faucetGroup.traverse(obj => {
        if (obj.isMesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
        }
    });
    scene.add(faucetGroup);

    // === 캐비넷 ===
    const cabinetGroup = new THREE.Group();
    const frameMaterial = new THREE.MeshStandardMaterial({ color: "#444444" });

    const left = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2, 1), frameMaterial);
    left.position.set(-1.9, 2.5, -1.2);
    cabinetGroup.add(left);

    const right = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2, 1), frameMaterial);
    right.position.set(1.9, 2.5, -1.2);
    cabinetGroup.add(right);

    const top = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.2, 1), frameMaterial);
    top.position.set(0, 3.4, -1.2);
    cabinetGroup.add(top);

    const bottom = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.2, 1), frameMaterial);
    bottom.position.set(0, 1.6, -1.2);
    cabinetGroup.add(bottom);

    const platform = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.1, 1), frameMaterial);
    platform.position.set(0, 2.5, -1.2);
    cabinetGroup.add(platform);

    const back = new THREE.Mesh(new THREE.BoxGeometry(4, 2, 0.1), frameMaterial);
    back.position.set(0, 2.5, -1.7);
    cabinetGroup.add(back);

    cabinetGroup.traverse(obj => {
        if (obj.isMesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
        }
    });
    scene.add(cabinetGroup);

    // === 벽과 바닥 ===
    const textureLoader = new THREE.TextureLoader();
    const wallTex = textureLoader.load('textures/wall.png');
    wallTex.wrapS = wallTex.wrapT = THREE.RepeatWrapping;
    wallTex.repeat.set(5, 5);

    const wallMaterial = new THREE.MeshStandardMaterial({
        map: wallTex,
        bumpMap: wallTex,
        bumpScale: 0.5,
        roughness: 0.7,
        metalness: 0.0
    });

    const wallGroup = new THREE.Group();
    const frontWall = new THREE.Mesh(new THREE.BoxGeometry(10, 10, 0.1), wallMaterial);
    frontWall.position.set(0, 2.5, -1.71);
    wallGroup.add(frontWall);

    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.1, 10, 10), wallMaterial);
    leftWall.position.set(-3, 2.5, 0);
    wallGroup.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.1, 10, 10), wallMaterial);
    rightWall.position.set(3, 2.5, 0);
    wallGroup.add(rightWall);

    scene.add(wallGroup);

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), new THREE.MeshStandardMaterial({ color: "#A0A0A0" }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.05;
    scene.add(floor);

    const ceiling = new THREE.Mesh(new THREE.BoxGeometry(10, 0.1, 10), new THREE.MeshStandardMaterial({ color: "#A0A0A0" }));
    ceiling.position.y = 5;
    scene.add(ceiling);

    // === 고인 물 ===
    const puddleMaterial = new THREE.MeshPhysicalMaterial({
        color: "#66CCFF",
        transmission: 0.6,
        roughness: 0.15,
        metalness: 0,
        thickness: 0.02,
        transparent: true,
        opacity: 0.6,
        side: THREE.DoubleSide
    });
    const puddle = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.7), puddleMaterial);
    puddle.rotation.x = -Math.PI / 2;
    puddle.position.set(0, 0.31, -0.125);
    scene.add(puddle);

    // === 물줄기 ===
    const flowTex = textureLoader.load('textures/water_flow.png');
    flowTex.wrapS = flowTex.wrapT = THREE.RepeatWrapping;
    flowTex.repeat.set(1, 0.1);

    const waterMaterial = new THREE.MeshBasicMaterial({
        map: flowTex,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        opacity: 0.8
    });
    const water = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.8), waterMaterial);
    water.position.set(0, 0.6, -0.5);
    water.rotation.x = Math.PI;
    scene.add(water);

    // 애니메이션 업데이트용 텍스처 반환
    return { waterTexture: flowTex };
}
