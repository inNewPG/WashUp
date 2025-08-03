import React, { useState } from 'react';
import './App.css';
import Navbar from './components/Navbar';
import ProductInfo from './components/ProductInfo';
import Shop from './components/Shop';
import GameFrame from './components/GameFrame';

function App() {
  const [activeTab, setActiveTab] = useState('home');

  const renderSection = () => {
    switch (activeTab) {
      case 'home':
        return (
          <section
            className="tab-section home-section"
            style={{ backgroundImage: "url('/assets/facewash_banner.png')" }}
          >
            <h1>남자들을 위한 세안 쇼핑몰, <br />Wash Up</h1>
            <p>
              남성을 위한 세안 제품 정보 및 쇼핑몰 입니다.<br />
              올바른 세안 정보를 학습하고, <br />제품의 특징을 익히고, <br />추천 제품을 구매해 보세요.
            </p>
          </section >
        );
      case 'info':
        return (
          <section className="tab-section">
            <h2>제품 설명</h2>
            <ProductInfo />
          </section>
        );
      case 'shop':
        return (
          <section className="tab-section">
            <h2>쇼핑몰</h2>
            <Shop />
          </section>
        );
      case 'game':
        return (
          <section className="tab-section">
            <GameFrame />
            <h2>세안 순서 게임</h2>
          </section>
        );
      default:
        return null;
    }
  };

  return (
    <div className="App">
      <Navbar setActiveTab={setActiveTab} />
      {renderSection()}
    </div>
  );
}

export default App;
