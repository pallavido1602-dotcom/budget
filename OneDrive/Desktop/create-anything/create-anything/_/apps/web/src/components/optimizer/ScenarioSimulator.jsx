import { useState } from "react";
import { Sliders, RotateCcw, Play } from "lucide-react";

export default function ScenarioSimulator({
  recommendations,
  budgetData,
  onUpdate,
}) {
  const [adjustments, setAdjustments] = useState({});
  const [isSimulating, setIsSimulating] = useState(false);

  const handleSliderChange = (platform, value) => {
    setAdjustments((prev) => ({
      ...prev,
      [platform]: value,
    }));
  };

  const resetAdjustments = () => {
    setAdjustments({});
  };

  const runSimulation = () => {
    setIsSimulating(true);

    // Calculate new allocations based on adjustments
    const originalAllocations = recommendations.allocations;
    const platforms = Object.keys(originalAllocations);

    // Apply adjustments
    const adjustedPercentages = {};
    let totalAdjusted = 0;

    platforms.forEach((platform) => {
      const originalPercentage = originalAllocations[platform].percentage;
      const adjustment = adjustments[platform] || 0;
      adjustedPercentages[platform] = Math.max(
        0,
        originalPercentage + adjustment,
      );
      totalAdjusted += adjustedPercentages[platform];
    });

    // Normalize to 100%
    const normalizedAllocations = {};
    platforms.forEach((platform) => {
      const normalizedPercentage =
        (adjustedPercentages[platform] / totalAdjusted) * 100;
      normalizedAllocations[platform] = {
        percentage: Math.round(normalizedPercentage * 10) / 10,
        amount: Math.round(
          (normalizedPercentage / 100) * budgetData.totalBudget,
        ),
        currency: originalAllocations[platform].currency,
      };
    });

    // Generate new insights for the simulation
    const newInsights = generateSimulationInsights(
      normalizedAllocations,
      adjustments,
    );

    // Update recommendations
    const updatedRecommendations = {
      ...recommendations,
      allocations: normalizedAllocations,
      insights: newInsights,
      isSimulation: true,
    };

    setTimeout(() => {
      onUpdate(updatedRecommendations);
      setIsSimulating(false);
    }, 1000);
  };

  const generateSimulationInsights = (allocations, adjustments) => {
    const insights = [];

    Object.entries(adjustments).forEach(([platform, adjustment]) => {
      if (adjustment > 0) {
        insights.push(
          `Increased ${platform} budget by ${adjustment}% - expect higher ${getPlatformStrength(platform)}.`,
        );
      } else if (adjustment < 0) {
        insights.push(
          `Decreased ${platform} budget by ${Math.abs(adjustment)}% - reallocated to other platforms.`,
        );
      }
    });

    if (insights.length === 0) {
      insights.push(
        "No adjustments made - showing original AI recommendations.",
      );
    }

    return insights;
  };

  const getPlatformStrength = (platform) => {
    const strengths = {
      "Google Ads": "conversion rates",
      Facebook: "reach and engagement",
      Instagram: "visual engagement",
      LinkedIn: "B2B conversions",
      TikTok: "viral engagement",
      Twitter: "real-time engagement",
      YouTube: "video engagement",
      Pinterest: "discovery and inspiration",
    };
    return strengths[platform] || "performance";
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-purple-100 rounded-lg">
          <Sliders className="w-6 h-6 text-purple-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            What-If Simulator
          </h2>
          <p className="text-gray-600">
            Adjust allocations to see different scenarios
          </p>
        </div>
      </div>

      <div className="space-y-4 mb-6">
        {Object.entries(recommendations.allocations).map(([platform, data]) => {
          const currentAdjustment = adjustments[platform] || 0;
          const newPercentage = data.percentage + currentAdjustment;

          return (
            <div
              key={platform}
              className="p-4 border border-gray-200 rounded-lg"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="font-medium text-gray-900">{platform}</span>
                <div className="text-right">
                  <div className="text-sm text-gray-500">
                    Original: {data.percentage}%
                  </div>
                  <div
                    className={`font-medium ${
                      currentAdjustment > 0
                        ? "text-green-600"
                        : currentAdjustment < 0
                          ? "text-red-600"
                          : "text-gray-900"
                    }`}
                  >
                    New: {Math.max(0, newPercentage).toFixed(1)}%
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm text-gray-600">
                  <span>Adjustment</span>
                  <span>
                    {currentAdjustment > 0 ? "+" : ""}
                    {currentAdjustment}%
                  </span>
                </div>

                <input
                  type="range"
                  min="-20"
                  max="20"
                  step="1"
                  value={currentAdjustment}
                  onChange={(e) =>
                    handleSliderChange(platform, parseInt(e.target.value))
                  }
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                />

                <div className="flex justify-between text-xs text-gray-400">
                  <span>-20%</span>
                  <span>0%</span>
                  <span>+20%</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex gap-3">
        <button
          onClick={resetAdjustments}
          className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          Reset
        </button>

        <button
          onClick={runSimulation}
          disabled={isSimulating || Object.keys(adjustments).length === 0}
          className="flex items-center gap-2 px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <Play className="w-4 h-4" />
          {isSimulating ? "Simulating..." : "Run Simulation"}
        </button>
      </div>

      {recommendations.isSimulation && (
        <div className="mt-4 p-3 bg-purple-50 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <Sliders className="w-4 h-4 text-purple-600" />
            <span className="font-medium text-purple-900">
              Simulation Results
            </span>
          </div>
          <p className="text-sm text-purple-700">
            This allocation is based on your adjustments. The AI confidence may
            vary from the original recommendation.
          </p>
        </div>
      )}

      <style jsx>{`
        .slider::-webkit-slider-thumb {
          appearance: none;
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: #8B5CF6;
          cursor: pointer;
          border: 2px solid #ffffff;
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
        }
        
        .slider::-moz-range-thumb {
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: #8B5CF6;
          cursor: pointer;
          border: 2px solid #ffffff;
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
        }
      `}</style>
    </div>
  );
}
