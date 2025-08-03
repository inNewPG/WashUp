import * as THREE from 'three';

export class GameManager {
    constructor(productManager, productData, sounds) {
        // === 외부 참조 및 상태 변수 초기화 ===
        this.productManager = productManager;
        this.productData = productData;
        this.sounds = sounds;

        this.useOrder = [];
        this.usedProducts = new Set();
        this.prevSteps = [];

        // === 세안 순서 정의 ===
        this.stepOrder = {
            "cleansing1": 1,
            "cleansing2": 2,
            "toner": 3,
            "serum": 4,
            "moisturizer": 5
        };

        this.selectedProduct = null;
        this.rotateAxis = new THREE.Vector3(0.1, 1, 0.1).normalize();

        // === UI 요소 참조 ===
        this.infoBox = document.getElementById("infoBox");
        this.orderDisplay = document.getElementById("orderDisplay");
        this.successOverlay = document.getElementById("successOverlay");
        this.retryBtn = document.getElementById("retryBtn");

        // === 다시하기 버튼 이벤트 등록 ===
        this.retryBtn.onclick = () => this.retry();
    }

    // === 제품 클릭 시 처리 ===
    handleProductClick(productName) {
        if (this.successOverlay.style.display === "flex") return;

        const data = this.productData[productName];
        const group = this.productManager.getGroupByName(productName);
        if (!group || this.usedProducts.has(group)) return;

        this.sounds.select?.stop();
        this.sounds.select?.play();

        // 이전 선택 제품 복귀
        if (this.selectedProduct && this.selectedProduct !== group) {
            const prev = this.productManager.getOriginalTransform(this.selectedProduct.name);
            gsap.to(this.selectedProduct.position, { x: prev.position.x, y: prev.position.y, z: prev.position.z, duration: 0.5 });
            this.selectedProduct.rotation.copy(prev.rotation);
        }

        // 선택 제품 중앙으로 이동
        gsap.to(group.position, { x: -0.6, y: 2.25, z: 0, duration: 0.5 });

        // === 설명창 표시 및 버튼 이벤트 등록 ===
        this.infoBox.innerHTML = `
      <b>${data.name}</b><br>${data.description}<br><br>
      <button id="useBtn">사용</button>
      <button id="cancelBtn">취소</button>
    `;
        this.infoBox.style.display = "block";

        document.getElementById("useBtn").onclick = () => {
            this.handleUse(group, productName);
        };
        document.getElementById("cancelBtn").onclick = () => {
            const prev = this.productManager.getOriginalTransform(productName);
            gsap.to(group.position, { x: prev.position.x, y: prev.position.y, z: prev.position.z, duration: 0.5 });
            group.rotation.copy(prev.rotation);
            this.infoBox.style.display = "none";
            this.selectedProduct = null;
            this.sounds.cancle?.play();
        };

        this.selectedProduct = group;
    }

    // === 제품 사용 처리 ===
    handleUse(group, productName) {
        const category = this.productData[productName].category;

        if (this.isValidNextStep(category)) {
            this.sounds.accept?.stop();
            this.sounds.accept?.play();

            // 순서 저장 및 UI 갱신
            this.prevSteps.push(category);
            this.useOrder.push(this.productData[productName].name);
            this.orderDisplay.innerText = this.useOrder.join(" > ");

            this.productManager.setVisibility(group.name, false);
            this.usedProducts.add(group);
            this.selectedProduct = null;
            this.infoBox.style.display = "none";

            // 최종 단계 도달 시 성공 처리
            if (category === "moisturizer") {
                this.sounds.success?.play();
                this.sounds.water?.stop();
                this.sounds.water2?.stop();
                this.successOverlay.style.display = "flex";
            }
        } else {
            this.sounds.fail?.stop();
            this.sounds.fail?.play();
            this.showWarning("올바른 세안 순서가 아닙니다!");
            this.reset();
        }
    }

    // === 순서 유효성 검사 ===
    isValidNextStep(nextCategory) {
        const nextStep = this.stepOrder[nextCategory];
        if (!nextStep) return false;

        // 중복 불가 조건 (serum 제외)
        if (nextCategory !== "serum" && this.prevSteps.includes(nextCategory)) return false;

        // 선행 클렌징 확인
        const requiresCleansing = ["toner", "serum", "moisturizer"];
        const hasCleansing = this.prevSteps.includes("cleansing1") || this.prevSteps.includes("cleansing2");
        if (requiresCleansing.includes(nextCategory) && !hasCleansing) return false;

        // 이전 단계보다 먼저일 경우 불가
        for (let prev of this.prevSteps) {
            if (this.stepOrder[prev] > nextStep) return false;
        }

        return true;
    }

    // === 경고 메시지 표시 ===
    showWarning(message) {
        const warning = document.createElement("div");
        warning.innerText = message;
        warning.style.position = "absolute";
        warning.style.bottom = "25%";
        warning.style.left = "50%";
        warning.style.transform = "translate(-50%, -50%)";
        warning.style.padding = "10px 20px";
        warning.style.background = "#ffcccc";
        warning.style.border = "1px solid red";
        warning.style.zIndex = 999;
        warning.style.fontSize = "18px";
        document.body.appendChild(warning);
        setTimeout(() => warning.remove(), 2000);
    }

    // === 다시하기 (성공 이후 재시작) ===
    retry() {
        this.sounds.success?.stop();
        this.sounds.water?.play();
        this.sounds.water2?.play();
        this.orderDisplay.innerText = "";
        this.successOverlay.style.display = "none";
        this.reset();
    }

    // === 전체 상태 초기화 ===
    reset() {
        this.productManager.resetAll();
        this.usedProducts.clear();
        this.prevSteps = [];
        this.useOrder = [];
        this.selectedProduct = null;
        this.orderDisplay.innerText = "";
        this.infoBox.style.display = "none";
    }

    // === 선택된 제품 회전 애니메이션 ===
    update() {
        if (this.selectedProduct) {
            this.selectedProduct.rotateOnAxis(this.rotateAxis, 0.01);
        }
    }
}
