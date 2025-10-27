
import React from 'react';
import { Upgrade } from '../state/upgradeState';

interface HardwareButtonsProps {
    upgrades: Upgrade[];
}

const HardwareButtons: React.FC<HardwareButtonsProps> = ({ upgrades }) => {
    const areButtonsWorkable = upgrades.some(upgrade => upgrade.id === 'workable-buttons');

    const buttonClasses = `absolute w-1 bg-zinc-700 rounded-l-full ${areButtonsWorkable ? 'cursor-pointer hover:bg-zinc-600 active:bg-zinc-500' : ''}`;

    const handleClick = (buttonName: string) => {
        if (areButtonsWorkable) {
            alert(`${buttonName} button clicked!`);
        }
    };

    return (
        <>
            {/* Volume Up */}
            <div
                className={`${buttonClasses} top-[120px] -right-[2px] h-8`}
                onClick={() => handleClick('Volume Up')}
                aria-label="Volume Up"
                role={areButtonsWorkable ? 'button' : undefined}
            />

            {/* Volume Down */}
            <div
                className={`${buttonClasses} top-[165px] -right-[2px] h-8`}
                onClick={() => handleClick('Volume Down')}
                aria-label="Volume Down"
                role={areButtonsWorkable ? 'button' : undefined}
            />

            {/* Power Button */}
            <div
                className={`${buttonClasses} top-[230px] -right-[2px] h-16`}
                onClick={() => handleClick('Power')}
                aria-label="Power"
                role={areButtonsWorkable ? 'button' : undefined}
            />
        </>
    );
};

export default HardwareButtons;
