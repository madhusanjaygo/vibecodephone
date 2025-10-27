
import { useState, useEffect, Dispatch, SetStateAction } from 'react';

export interface Upgrade {
  id: string;
  name: string;
  applied: boolean;
  data?: any; // For wallpaper URL or other dynamic data
}

interface UpgradeState {
  upgrades: Upgrade[];
  addUpgrade: (upgrade: Upgrade) => void;
}

let upgrades: Upgrade[] = [];
// Fix: Import Dispatch and SetStateAction from React to correctly type the listeners array.
let listeners: Dispatch<SetStateAction<Upgrade[]>>[] = [];

const broadcast = () => {
    listeners.forEach(listener => listener(upgrades));
}

export const useUpgradeState = (): UpgradeState => {
  const setState = useState(upgrades)[1];
  
  useEffect(() => {
    listeners.push(setState);
    return () => {
      listeners = listeners.filter(l => l !== setState);
    };
  }, [setState]);

  const addUpgrade = (upgrade: Upgrade) => {
    if (!upgrades.some(u => u.id === upgrade.id)) {
        upgrades = [...upgrades, upgrade];
        broadcast();
    }
  };

  return { upgrades, addUpgrade };
};
