import React from 'react';
import './ProductInfo.css';

const categories = [

    {
        title: "1차 세안제 (클렌징 오일/워터)",
        description: "피부 위의 메이크업, 피지, 자외선 차단제를 부드럽게 제거하는 단계입니다.",
        youtube: "https://www.youtube.com/embed/avF4cTYTS8s"
    },
    {
        title: "2차 세안제 (클렌징 폼/비누)",
        description: "모공 속의 노폐물을 씻어내는 물 세안 단계로, 피부 타입에 따라 선택할 수 있습니다.",
        youtube: "https://www.youtube.com/embed/9rSS2QHvphk"
    },
    {
        title: "스킨 / 토너",
        description: "세안 후 피부결을 정돈하고 수분을 빠르게 공급하는 첫 번째 기초 단계입니다.",
        youtube: "https://www.youtube.com/embed/LEU9mcS04gI"
    },
    {
        title: "세럼 / 앰플 / 에센스",
        description: "피부 고민(미백, 주름 등)에 따라 고농축 성분을 집중 공급하는 단계입니다.",
        youtube: "https://www.youtube.com/embed/_9hDGZrUUqE"
    },
    {
        title: "로션 / 크림",
        description: "피부에 유분막을 형성하여 수분을 보호하고, 마지막 마무리 단계입니다.",
        youtube: "https://www.youtube.com/embed/MbfNKocP-3Y"
    }
];

function ProductInfo() {
    return (
        <div className="info-section">
            {categories.map((cat, index) => (
                <div key={index} className="info-category-block">
                    <h2 className="category-title">{cat.title}</h2>
                    <p className="category-desc">{cat.description}</p>
                    <div className="youtube-wrapper">
                        <iframe
                            width="560"
                            height="315"
                            src={cat.youtube}
                            title={`YouTube video for ${cat.title}`}
                            frameBorder="0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                        ></iframe>
                    </div>
                </div>
            ))}
        </div>
    );
}

export default ProductInfo;
