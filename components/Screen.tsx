
import React, { useState, useEffect, useRef } from 'react';
import { Upgrade } from '../state/upgradeState';

interface ScreenProps {
  upgrades: Upgrade[];
}

const Screen: React.FC<ScreenProps> = ({ upgrades }) => {
  const wallpaperUpgrade = upgrades.find(upgrade => upgrade.id === 'wallpaper' && upgrade.data);
  const hasWallpaper = !!wallpaperUpgrade;

  const hasBootAnimationUpgrade = upgrades.some(upgrade => upgrade.id === 'boot-animation');
  const [isBooting, setIsBooting] = useState(false);
  const hasBooted = useRef(false);

  useEffect(() => {
    if (hasBootAnimationUpgrade && !hasBooted.current) {
      hasBooted.current = true;
      setIsBooting(true);
      const timer = setTimeout(() => {
        setIsBooting(false);
      }, 3000); // Animation duration
      return () => clearTimeout(timer);
    }
  }, [hasBootAnimationUpgrade]);

  if (isBooting) {
    return (
      <div className="w-full h-full bg-black rounded-2xl flex items-center justify-center overflow-hidden">
        <style>{`
          @keyframes pulse {
            0% { transform: scale(1); opacity: 1; }
            50% { transform: scale(1.2); opacity: 0.7; }
            100% { transform: scale(1); opacity: 1; }
          }
        `}</style>
        <div style={{ animation: 'pulse 2s infinite', fontSize: '48px', color: 'white' }}>
          🚀
        </div>
      </div>
    );
  }

  return (
    <div
      className={`w-full h-full bg-black rounded-2xl overflow-hidden flex items-center justify-center text-center transition-all duration-500 ${hasWallpaper ? 'bg-cover bg-center' : ''}`}
      style={hasWallpaper ? { backgroundImage: `url(${wallpaperUpgrade.data})` } : {}}
    >
      {!hasWallpaper && (
        <div className="text-zinc-500 p-4">
          <h2 className="text-lg font-medium">Phone is ready for upgrades.</h2>
          <p className="text-sm">Select an option from the panel to begin.</p>
        </div>
      )}
    </div>
  );
};

export default Screen;
