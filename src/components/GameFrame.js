import React from 'react';

function GameFrame() {
    return (
        <div style={{ width: '100%', height: '650px' }}>
            <iframe
                src="/game/main.html"
                width="100%"
                height="100%"
                frameBorder="0"
                title="세안 순서 게임"
                allowFullScreen
            />
        </div>
    );
}

export default GameFrame;
