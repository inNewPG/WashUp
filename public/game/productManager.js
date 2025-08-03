import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export class ProductManager {
    constructor(scene, productData, productMeshes, onProductClicked) {
        // === 제품 관련 데이터 및 초기 상태 저장 ===
        this.scene = scene;
        this.productData = productData;
        this.productMeshes = productMeshes;
        this.onProductClicked = onProductClicked;
        this.productGroup = new THREE.Group();
        this.originalPositions = new Map();
        this.originalRotations = new Map();

        // === 클릭 판별용 Raycaster 설정 ===
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();

        this.scene.add(this.productGroup);
    }

    // === 제품 배치 초기화 ===
    init() {
        const z = -1.1;
        const xPositions = [-1.5, -0.9, -0.3, 0.3, 0.9, 1.5];
        const shuffledTop = this.shuffle([...this.productMeshes]).slice(0, 6);
        const shuffledBottom = this.shuffle([...this.productMeshes].filter(p => !shuffledTop.includes(p))).slice(0, 6);

        this.placeRow(shuffledTop, 2.55, xPositions);
        this.placeRow(shuffledBottom, 1.7, xPositions);
    }

    // === 배열 무작위 섞기 ===
    shuffle(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }

    // === mesh의 높이 계산 ===
    getGeometryHeight(geometry) {
        if (!geometry) return 0;
        geometry.computeBoundingBox();
        return geometry.boundingBox.max.y - geometry.boundingBox.min.y;
    }

    placeRow(rowMeshes, yTarget, xPositions) {
        const shuffledX = this.shuffle([...xPositions]);
        rowMeshes.forEach((meshInfo, index) => {
            const data = this.productData[meshInfo.id];
            if (!data) return;

            const group = new THREE.Group();
            let yMin = Infinity;
            const textureLoader = new THREE.TextureLoader();

            meshInfo.parts.forEach(part => {
                let geom, material, mesh;
                const partStyle = data.partStyles?.[part.shape];

                // === 파트별 Geometry 생성 ===
                if (part.shape === "cylinder" || part.shape === "cylinderB" || part.shape === "cylinderC") {
                    geom = new THREE.CylinderGeometry(part.radiusTop, part.radiusBottom, part.height, 32, 1, false);
                } else if (part.shape === "rounded_box") {
                    geom = new RoundedBoxGeometry(part.width, part.height, part.depth, part.segments || 4, part.radius || 0.05);
                } else if (part.shape === "box") {
                    geom = new THREE.BoxGeometry(part.width, part.height, part.depth);
                } else if (part.shape === "cap" || part.shape === "cap_round") {
                    geom = new THREE.CylinderGeometry(part.radius || part.radiusTop, part.radius || part.radiusBottom, part.height, 32);
                } else if (part.shape === "pump") {
                    geom = new THREE.BoxGeometry(part.width, part.height, part.depth);
                } else if (part.shape === "half_sphere") {
                    geom = new THREE.SphereGeometry(part.radius, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2);
                }

                // === 파트별 Material 생성 ===
                if (part.shape === "cylinder" && data.texture) {
                    const tex = textureLoader.load(data.texture);
                    tex.wrapS = THREE.RepeatWrapping;
                    tex.wrapT = THREE.RepeatWrapping;
                    tex.repeat.set(2, 1);

                    const uniforms = {
                        map: { value: tex }
                    };

                    const vertexShader = `
                        varying vec2 vUv;
                        void main() {
                            vUv = uv;
                            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                        }
                    `;

                    const fragmentShader = `
                        uniform sampler2D map;
                        varying vec2 vUv;
                        void main() {
                            vec4 texColor = texture2D(map, vec2(vUv.x * 2.0, vUv.y));
                            gl_FragColor = texColor;
                        }
                    `;

                    const sideMaterial = new THREE.ShaderMaterial({
                        uniforms,
                        vertexShader,
                        fragmentShader,
                        transparent: false
                    });

                    const topMaterial = new THREE.MeshStandardMaterial({
                        color: new THREE.Color(partStyle?.topColor || "#ffffff")
                    });

                    const bottomMaterial = new THREE.MeshStandardMaterial({
                        color: new THREE.Color(partStyle?.bottomColor || "#ffffff")
                    });

                    mesh = new THREE.Mesh(geom, [sideMaterial, topMaterial, bottomMaterial]);
                } else if (part.shape === "rounded_box" && data.texture) {
                    const bump = textureLoader.load('textures/soap.png');
                    material = new THREE.MeshStandardMaterial({
                        map: textureLoader.load(data.texture),
                        bumpMap: bump,
                        bumpScale: 0.1,
                        roughness: 0.5,
                        metalness: 0.1
                    });
                    mesh = new THREE.Mesh(geom, material);
                } else {
                    material = new THREE.MeshStandardMaterial({
                        color: new THREE.Color(partStyle?.color || "#ffffff"),
                        transparent: partStyle?.opacity < 1.0,
                        opacity: partStyle?.opacity ?? 1.0,
                        roughness: 0.3,
                        metalness: 0.2
                    });
                    mesh = new THREE.Mesh(geom, material);
                }

                mesh.castShadow = true;
                // 제품이 명확하게 보이게 하기 위해 receive 삭ㅈㅔ함

                if (part.scaleX || part.scaleY || part.scaleZ) {
                    mesh.scale.set(
                        part.scaleX || 1,
                        part.scaleY || 1,
                        part.scaleZ || 1
                    );
                }

                mesh.position.set(
                    part.offsetX || 0,
                    part.offsetY || 0,
                    part.offsetZ || 0
                );

                const partBottom = mesh.position.y - this.getGeometryHeight(geom) / 2;
                yMin = Math.min(yMin, partBottom);

                group.add(mesh);
            });

            // === 그룹 위치 및 정보 저장 ===
            const yOffset = yTarget - yMin;
            const x = shuffledX[index];
            group.position.set(x, yOffset, -1.1);
            group.name = meshInfo.id;

            this.originalPositions.set(group.name, group.position.clone());
            this.originalRotations.set(group.name, group.rotation.clone());

            this.productGroup.add(group);
        });
    }

    // === 클릭 위치로부터 제품 판별 후 콜백 호출 ===
    handleClick(event, camera) {
        this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
        this.raycaster.setFromCamera(this.mouse, camera);

        const intersects = this.raycaster.intersectObjects(this.productGroup.children, true);
        if (intersects.length > 0) {
            const group = intersects[0].object.parent;
            if (this.onProductClicked) {
                this.onProductClicked(group.name);
            }
        }
    }

    // === 그룹 이름으로 오브젝트 참조 ===
    getGroupByName(name) {
        return this.productGroup.children.find(g => g.name === name);
    }

    // === 그룹 원래 위치/회전 반환 ===
    getOriginalTransform(name) {
        return {
            position: this.originalPositions.get(name),
            rotation: this.originalRotations.get(name)
        };
    }

    // === 특정 제품 표시 여부 제어 ===
    setVisibility(name, visible) {
        const group = this.getGroupByName(name);
        if (group) group.visible = visible;
    }

    // === 전체 제품 상태 초기화 ===
    resetAll() {
        this.productGroup.children.forEach(group => {
            const originalPos = this.originalPositions.get(group.name);
            const originalRot = this.originalRotations.get(group.name);
            if (originalPos && originalRot) {
                group.position.copy(originalPos);
                group.rotation.copy(originalRot);
                group.visible = true;
            }
        });
    }
}
