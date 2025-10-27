
import React from 'react';
import Screen from './Screen';
import HardwareButtons from './HardwareButtons';
import { Upgrade } from '../state/upgradeState';

interface PhoneShellProps {
  upgrades: Upgrade[];
}

const PhoneShell: React.FC<PhoneShellProps> = ({ upgrades }) => {
  return (
    <div className="relative w-[360px] h-[760px] bg-zinc-900 rounded-3xl shadow-2xl p-3">
      <Screen upgrades={upgrades} />
      <HardwareButtons upgrades={upgrades} />
    </div>
  );
};

export default PhoneShell;
