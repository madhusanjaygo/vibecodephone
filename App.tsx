
import React from 'react';
import PhoneShell from './components/PhoneShell';
import UpgradePreview from './components/UpgradePreview';
import { useUpgradeState } from './state/upgradeState';

const App: React.FC = () => {
  const { upgrades } = useUpgradeState();

  return (
    <main className="bg-gray-100 min-h-screen flex items-center justify-center p-4 font-sans">
      <div className="flex flex-col md:flex-row items-center justify-center gap-8">
        <PhoneShell upgrades={upgrades} />
        <UpgradePreview />
      </div>
    </main>
  );
};

export default App;
