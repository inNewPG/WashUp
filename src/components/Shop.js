import React, { useEffect, useState } from 'react';
import './Shop.css';

function Shop() {
    const [productsByCategory, setProductsByCategory] = useState({});
    const [cart, setCart] = useState({});

    useEffect(() => {
        fetch('/productData.json')
            .then((res) => res.json())
            .then((data) => setProductsByCategory(data));
    }, []);

    const addToCart = (item) => {
        setCart(prevCart => {
            const updatedCart = { ...prevCart };
            if (updatedCart[item.name]) {
                updatedCart[item.name].quantity += 1;
            } else {
                updatedCart[item.name] = {
                    price: item.price,
                    quantity: 1
                };
            }
            return updatedCart;
        });
    };

    const getTotal = () =>
        Object.values(cart).reduce((sum, item) => sum + item.price * item.quantity, 0);

    return (
        <div className="shop-wrapper tab-section">

            {Object.entries(productsByCategory).map(([categoryKey, productList]) => (
                <div key={categoryKey} className="shop-category">
                    <h3 className="shop-category-title">{getCategoryName(categoryKey)}</h3>
                    <div className="shop-grid">
                        {productList.map((item, index) => (
                            <div key={index} className="shop-card">
                                <div
                                    className="shop-image"
                                    style={{ backgroundImage: `url(${item.image})` }}
                                ></div>
                                <div className="shop-info">
                                    <h4>{item.name}</h4>
                                    <p className="shop-price">{item.price.toLocaleString()}원</p>
                                    <div className="shop-rating">
                                        {"⭐".repeat(Math.round(item.rating))} ({item.reviews} 리뷰)
                                    </div>
                                    <button onClick={() => addToCart(item)}>장바구니에 담기</button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
}

function getCategoryName(key) {
    const names = {
        cleansing_oil: '클렌징 오일 / 워터',
        foam_cleanser: '폼 / 젤 클렌저',
        toner: '토너 / 스킨',
        serum: '세럼 / 에센스 / 앰플',
        lotion: '크림 / 로션'
    };
    return names[key] || key;
}

export default Shop;
