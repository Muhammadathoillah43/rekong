import React from 'react';

const SpaceBackground = () => {
  return (
    <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden space-stars">
      {/* Meteor 1 */}
      <div className="meteor-fire" style={{ top: '10%', right: '10%', animationDelay: '0s' }}></div>
      {/* Meteor 2 */}
      <div className="meteor-fire" style={{ top: '40%', right: '30%', animationDelay: '4s', transform: 'rotate(-45deg) scale(0.7)' }}></div>

      {/* UFO Emas */}
      <div className="ufo-fly text-gold-500">
        <i className="ph-fill ph-flying-saucer text-6xl"></i>
      </div>

      {/* Satelit */}
      <div className="satellite-orbit text-zinc-500">
        <i className="ph-fill ph-satellite text-4xl"></i>
      </div>

      {/* Gradasi Hitam di bawah agar tidak menabrak Navigasi */}
      <div className="absolute bottom-0 left-0 w-full h-40 bg-gradient-to-t from-zinc-950 to-transparent"></div>
    </div>
  );
};

export default SpaceBackground;
