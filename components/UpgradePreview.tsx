import React, { useState } from 'react';
import { useUpgradeState } from '../state/upgradeState';
import { useGemini } from '../hooks/useGemini';
import { applyUpgrade } from '../utils/applyUpgrade';

const UpgradePreview: React.FC = () => {
  const { upgrades, addUpgrade } = useUpgradeState();
  const [loading, setLoading] = useState<{ id: string, progress: number } | null>(null);
  const [wallpaperPrompt, setWallpaperPrompt] = useState('A vibrant coral reef with tropical fish swimming');
  const [isGeneratingWallpaper, setIsGeneratingWallpaper] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState('');
  const [recommendations, setRecommendations] = useState<{ id: string, name: string }[]>([]);
  const [isFindingUpgrades, setIsFindingUpgrades] = useState(false);

  const { generateContent, generateImage, analyzeDesign, getUpgradeRecommendations } = useGemini();

  const handleFindUpgrades = async () => {
    setIsFindingUpgrades(true);
    setRecommendations([]);
    try {
      const installedUpgradeNames = upgrades.map(u => u.name);
      const newRecommendations = await getUpgradeRecommendations(installedUpgradeNames);
      setRecommendations(newRecommendations);
    } catch (error) {
      console.error('Failed to get upgrade recommendations:', error);
      alert('Failed to get upgrade recommendations. Please check the console.');
    } finally {
      setIsFindingUpgrades(false);
    }
  };

  const handleUpgrade = async (upgradeId: string, upgradeName: string) => {
    setLoading({ id: upgradeId, progress: 0 });

    const interval = setInterval(() => {
      setLoading(prev => {
        if (!prev || prev.id !== upgradeId) {
          clearInterval(interval);
          return null;
        }
        const newProgress = prev.progress + 10;
        if (newProgress >= 100) {
          clearInterval(interval);
          return { ...prev, progress: 100 };
        }
        return { ...prev, progress: newProgress };
      });
    }, 150);

    await new Promise(resolve => setTimeout(resolve, 1500));

    try {
      const prompt = `Generate the necessary code changes to implement the following feature in a React application: ${upgradeName}. The current application is a static smartphone frame. The changes should be provided as a JSON object with file paths as keys and the new file content as values.`;
      const result = await generateContent(prompt);
      
      const newUpgrade = { id: upgradeId, name: upgradeName, applied: true };
      
      applyUpgrade(upgradeId, result);
      addUpgrade(newUpgrade);
      setRecommendations([]); // Clear recommendations after applying one

    } catch (error) {
      console.error('Failed to apply upgrade:', error);
      alert('Failed to apply upgrade. Please check the console for details.');
    } finally {
      setLoading(null);
    }
  };
  
  const handleGenerateWallpaper = async () => {
    if (!wallpaperPrompt.trim()) {
      alert('Please enter a description for the wallpaper.');
      return;
    }
    setIsGeneratingWallpaper(true);
    try {
      const imageUrl = await generateImage(wallpaperPrompt);
      if (imageUrl) {
        const newUpgrade = { id: 'wallpaper', name: 'Add wallpaper', applied: true, data: imageUrl };
        addUpgrade(newUpgrade);
      } else {
        throw new Error("Image generation did not return an image.");
      }
    } catch (error) {
      console.error('Failed to generate wallpaper:', error);
      alert('Failed to generate wallpaper. Please check the console for details.');
    } finally {
      setIsGeneratingWallpaper(false);
    }
  };

  const handleAnalyzeDesign = async () => {
    setIsAnalyzing(true);
    setAnalysisResult('');
    try {
        const phoneDescription = `A static smartphone frame with a black, glossy finish (bg-zinc-900), rounded corners (rounded-3xl), and thin bezels created by padding (p-3). The dimensions are 360x760 pixels. It includes non-functional hardware buttons (volume up, volume down, power) on the side as simple divs.`;
        const prompt = `You are a world-class UI/UX design expert specializing in mobile hardware aesthetics. Analyze the following description of a smartphone's visual design, which is implemented in React and Tailwind CSS.

        Current Design Description:
        "${phoneDescription}"

        Your task is to:
        1. Compare this design to the latest trends in modern flagship smartphones (e.g., iPhone, Pixel, Galaxy).
        2. Provide detailed feedback on its visual accuracy and realism.
        3. Suggest specific, actionable improvements to enhance its realism. For example, mention subtle gradients, material textures, screen-to-body ratio, button placement and style, or reflections. Keep suggestions concise and in bullet points.
        `;
        const result = await analyzeDesign(prompt);
        setAnalysisResult(result);
    } catch (error) {
        console.error('Failed to analyze design:', error);
        setAnalysisResult('An error occurred during analysis. Please try again.');
    } finally {
        setIsAnalyzing(false);
    }
  };

  const isUpgraded = (upgradeId: string) => upgrades.some(u => u.id === upgradeId);
  const isWallpaperApplied = isUpgraded('wallpaper');
  const isAnyTaskRunning = loading !== null || isGeneratingWallpaper || isAnalyzing || isFindingUpgrades;

  return (
    <div className="p-6 bg-white rounded-xl shadow-lg w-full max-w-sm text-zinc-800">
      <h1 className="text-xl font-bold mb-4">Upgrade Your Phone</h1>
      <p className="text-sm text-zinc-600 mb-6">Use AI to analyze your phone and recommend the next software upgrades.</p>
      
      <div className="mb-6">
        <h2 className="text-lg font-semibold mb-3">Software Upgrades</h2>
        {recommendations.length === 0 ? (
          <button
            onClick={handleFindUpgrades}
            disabled={isAnyTaskRunning}
            className="w-full p-3 bg-fuchsia-600 text-white rounded-lg hover:bg-fuchsia-700 disabled:bg-fuchsia-400 disabled:cursor-wait transition-colors font-semibold flex items-center justify-center"
          >
            {isFindingUpgrades ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Finding new upgrades...
              </>
            ) : 'Find New Upgrades'}
          </button>
        ) : (
          <ul className="space-y-3">
            {recommendations.map(upgrade => (
              <li key={upgrade.id}>
                <button
                  onClick={() => handleUpgrade(upgrade.id, upgrade.name)}
                  disabled={isAnyTaskRunning || isUpgraded(upgrade.id)}
                  className="w-full text-left p-3 bg-gray-100 rounded-lg hover:bg-gray-200 disabled:bg-gray-200 disabled:cursor-not-allowed transition-colors font-medium overflow-hidden relative"
                >
                  {loading && loading.id === upgrade.id ? (
                    <>
                      <div 
                        className="absolute top-0 left-0 h-full bg-blue-500/30 rounded-lg"
                        style={{ width: `${loading.progress}%`, transition: 'width 0.15s linear' }}
                      ></div>
                      <span className="relative z-10 text-blue-800">Upgrading... ({loading.progress}%)</span>
                    </>
                  ) : isUpgraded(upgrade.id) ? (
                    <span className="text-green-600">{upgrade.name} (Applied)</span>
                  ) : (
                    <span>{upgrade.name}</span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="pt-6 border-t border-gray-200">
        <h2 className="text-lg font-semibold mb-3">AI Wallpaper</h2>
        {isWallpaperApplied ? (
            <p className="text-green-600 font-medium text-center p-4 bg-green-50 rounded-lg">Wallpaper successfully applied!</p>
        ) : (
            <>
                <p className="text-sm text-zinc-600 mb-3">Describe the wallpaper you want to generate.</p>
                <textarea
                    value={wallpaperPrompt}
                    onChange={(e) => setWallpaperPrompt(e.target.value)}
                    placeholder="e.g., A serene beach at sunset with a dolphin jumping"
                    className="w-full p-2 bg-gray-100 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow"
                    rows={3}
                    disabled={isAnyTaskRunning}
                />
                <button
                    onClick={handleGenerateWallpaper}
                    disabled={isAnyTaskRunning}
                    className="w-full mt-3 p-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-wait transition-colors font-semibold flex items-center justify-center"
                >
                    {isGeneratingWallpaper ? (
                        <>
                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Generating...
                        </>
                    ) : (
                        'Generate & Apply'
                    )}
                </button>
            </>
        )}
      </div>
      
      <div className="mt-6 pt-6 border-t border-gray-200">
        <h2 className="text-lg font-semibold mb-3">Design Analysis</h2>
        <p className="text-sm text-zinc-600 mb-3">Get AI feedback on the current phone design for potential improvements.</p>
        <button
            onClick={handleAnalyzeDesign}
            disabled={isAnyTaskRunning}
            className="w-full p-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-indigo-400 disabled:cursor-wait transition-colors font-semibold flex items-center justify-center"
        >
            {isAnalyzing ? (
                <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Analyzing...
                </>
            ) : (
                'Analyze Design with AI'
            )}
        </button>
        {analysisResult && (
            <div className="mt-4 p-3 bg-gray-50 rounded-lg border border-gray-200 text-sm text-zinc-700 whitespace-pre-wrap">
                {analysisResult}
            </div>
        )}
      </div>

    </div>
  );
};

export default UpgradePreview;