import React from 'react';
import './Navbar.css';

function Navbar({ setActiveTab }) {
    return (
        <nav className="tab-nav">
            <button onClick={() => setActiveTab('home')}>메인</button>
            <button onClick={() => setActiveTab('info')}>설명</button>
            <button onClick={() => setActiveTab('shop')}>쇼핑몰</button>
            <button onClick={() => setActiveTab('game')}>활용</button>
        </nav>
    );
}

export default Navbar;
