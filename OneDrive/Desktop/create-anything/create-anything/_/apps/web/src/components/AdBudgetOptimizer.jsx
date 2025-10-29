import { useState } from "react";
import BudgetForm from "./optimizer/BudgetForm";
import AllocationChart from "./optimizer/AllocationChart";
import ScenarioSimulator from "./optimizer/ScenarioSimulator";
import PerformanceMetrics from "./optimizer/PerformanceMetrics";
import BudgetTimeline from "./optimizer/BudgetTimeline";
import ROICalculator from "./optimizer/ROICalculator";
import RecommendationReport from "./optimizer/RecommendationReport";
import SavedRecommendations from "./optimizer/SavedRecommendations";

export default function AdBudgetOptimizer() {
  const [budgetData, setBudgetData] = useState(null);
  const [recommendations, setRecommendations] = useState(null);
  const [activeTab, setActiveTab] = useState("optimizer");

  const tabs = [
    { id: "optimizer", label: "Budget Optimizer", icon: "🎯" },
    { id: "performance", label: "Performance Metrics", icon: "📊" },
    { id: "timeline", label: "Budget Timeline", icon: "📅" },
    { id: "roi", label: "ROI Calculator", icon: "💰" },
    { id: "saved", label: "Saved Plans", icon: "💾" },
  ];

  return (
    <div className="max-w-7xl mx-auto">
      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-2 mb-8 bg-white rounded-lg p-2 shadow-sm">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-md font-medium transition-all ${
              activeTab === tab.id
                ? "bg-blue-600 text-white shadow-md"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            <span>{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === "optimizer" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <BudgetForm
              onSubmit={(data) => {
                setBudgetData(data);
                setRecommendations(generateRecommendations(data));
              }}
            />
            {recommendations && (
              <ScenarioSimulator
                recommendations={recommendations}
                budgetData={budgetData}
                onUpdate={setRecommendations}
              />
            )}
          </div>
          <div className="space-y-6">
            {recommendations && (
              <>
                <AllocationChart recommendations={recommendations} />
                <RecommendationReport
                  recommendations={recommendations}
                  budgetData={budgetData}
                />
              </>
            )}
          </div>
        </div>
      )}

      {activeTab === "performance" && recommendations && (
        <PerformanceMetrics
          recommendations={recommendations}
          budgetData={budgetData}
        />
      )}

      {activeTab === "timeline" && recommendations && (
        <BudgetTimeline
          recommendations={recommendations}
          budgetData={budgetData}
        />
      )}

      {activeTab === "roi" && <ROICalculator budgetData={budgetData} />}

      {activeTab === "saved" && <SavedRecommendations />}
    </div>
  );
}

function generateRecommendations(data) {
  const { totalBudget, currency, goals, industry, targetAudience, platforms } =
    data;

  // AI-powered allocation algorithm
  const platformWeights = {
    "Google Ads": { reach: 0.9, engagement: 0.7, conversion: 0.95 },
    Facebook: { reach: 0.95, engagement: 0.9, conversion: 0.8 },
    Instagram: { reach: 0.85, engagement: 0.95, conversion: 0.75 },
    LinkedIn: { reach: 0.6, engagement: 0.7, conversion: 0.85 },
    TikTok: { reach: 0.8, engagement: 0.95, conversion: 0.6 },
    Twitter: { reach: 0.7, engagement: 0.8, conversion: 0.65 },
    YouTube: { reach: 0.85, engagement: 0.8, conversion: 0.8 },
    Pinterest: { reach: 0.6, engagement: 0.75, conversion: 0.7 },
  };

  const industryMultipliers = {
    "E-commerce": { "Google Ads": 1.2, Facebook: 1.1, Instagram: 1.3 },
    "B2B Services": { LinkedIn: 1.4, "Google Ads": 1.1 },
    "Fashion & Beauty": { Instagram: 1.4, TikTok: 1.2, Pinterest: 1.3 },
    Technology: { LinkedIn: 1.2, "Google Ads": 1.1, YouTube: 1.1 },
    "Food & Beverage": { Instagram: 1.3, TikTok: 1.2, Facebook: 1.1 },
    Healthcare: { "Google Ads": 1.3, Facebook: 1.1 },
    Education: { YouTube: 1.3, LinkedIn: 1.2, "Google Ads": 1.1 },
    "Real Estate": { Facebook: 1.2, Instagram: 1.1, "Google Ads": 1.2 },
    "Travel & Tourism": { Instagram: 1.3, Facebook: 1.2, Pinterest: 1.1 },
    Finance: { LinkedIn: 1.3, "Google Ads": 1.2 },
    Entertainment: { TikTok: 1.4, YouTube: 1.3, Instagram: 1.2 },
    Automotive: { YouTube: 1.2, Facebook: 1.1, "Google Ads": 1.1 },
    "Non-profit": { Facebook: 1.2, Instagram: 1.1 },
    Other: {},
  };

  const ageMultipliers = {
    "18-24": { TikTok: 1.4, Instagram: 1.3, YouTube: 1.1 },
    "25-34": { Instagram: 1.2, Facebook: 1.1, LinkedIn: 1.1 },
    "35-44": { Facebook: 1.2, LinkedIn: 1.2, "Google Ads": 1.1 },
    "45-54": { Facebook: 1.3, LinkedIn: 1.1, "Google Ads": 1.2 },
    "55+": { Facebook: 1.4, "Google Ads": 1.2 },
  };

  // Calculate scores for each platform
  const scores = {};
  platforms.forEach((platform) => {
    let score = 0;

    // Goal-based scoring
    goals.forEach((goal) => {
      score += platformWeights[platform]?.[goal] || 0.5;
    });

    // Industry multiplier
    const industryMult = industryMultipliers[industry]?.[platform] || 1;
    score *= industryMult;

    // Age multiplier
    const ageMult = ageMultipliers[targetAudience.age]?.[platform] || 1;
    score *= ageMult;

    scores[platform] = score;
  });

  // Normalize scores to percentages
  const totalScore = Object.values(scores).reduce(
    (sum, score) => sum + score,
    0,
  );
  const allocations = {};

  Object.entries(scores).forEach(([platform, score]) => {
    const percentage = (score / totalScore) * 100;
    allocations[platform] = {
      percentage: Math.round(percentage * 10) / 10,
      amount: Math.round((percentage / 100) * totalBudget),
      currency,
    };
  });

  return {
    allocations,
    totalBudget,
    currency,
    confidence: Math.min(95, 70 + platforms.length * 5),
    insights: generateInsights(allocations, industry, goals),
    expectedROI: calculateExpectedROI(allocations, industry),
    performanceMetrics: generatePerformanceMetrics(allocations, totalBudget),
  };
}

function generateInsights(allocations, industry, goals) {
  const insights = [];
  const topPlatform = Object.entries(allocations).reduce((a, b) =>
    allocations[a[0]].percentage > allocations[b[0]].percentage ? a : b,
  )[0];

  insights.push(
    `${topPlatform} is recommended as your primary platform based on your goals and industry.`,
  );

  if (goals.includes("conversion")) {
    insights.push(
      "Google Ads allocation is optimized for high conversion rates.",
    );
  }

  if (goals.includes("engagement")) {
    insights.push(
      "Instagram and TikTok allocations focus on maximizing engagement.",
    );
  }

  if (industry === "B2B Services") {
    insights.push(
      "LinkedIn allocation is increased for B2B targeting effectiveness.",
    );
  }

  return insights;
}

function calculateExpectedROI(allocations, industry) {
  const baseROI = {
    "E-commerce": 4.2,
    "B2B Services": 3.8,
    "Fashion & Beauty": 3.5,
    Technology: 4.0,
    "Food & Beverage": 3.2,
    Healthcare: 3.9,
    Education: 3.6,
    "Real Estate": 4.1,
    "Travel & Tourism": 3.4,
    Finance: 4.3,
    Entertainment: 3.1,
    Automotive: 3.7,
    "Non-profit": 2.8,
    Other: 3.5,
  };

  return baseROI[industry] || 3.5;
}

function generatePerformanceMetrics(allocations, totalBudget) {
  const metrics = {};

  Object.entries(allocations).forEach(([platform, data]) => {
    const platformMetrics = {
      "Google Ads": { cpc: 2.5, ctr: 3.2, conversionRate: 4.8 },
      Facebook: { cpc: 1.8, ctr: 2.8, conversionRate: 3.2 },
      Instagram: { cpc: 2.1, ctr: 2.5, conversionRate: 2.8 },
      LinkedIn: { cpc: 5.2, ctr: 1.8, conversionRate: 6.1 },
      TikTok: { cpc: 1.2, ctr: 4.1, conversionRate: 2.1 },
      Twitter: { cpc: 2.8, ctr: 2.1, conversionRate: 2.5 },
      YouTube: { cpc: 1.9, ctr: 3.5, conversionRate: 3.8 },
      Pinterest: { cpc: 1.5, ctr: 2.2, conversionRate: 2.9 },
    };

    const base = platformMetrics[platform] || {
      cpc: 2.0,
      ctr: 2.5,
      conversionRate: 3.0,
    };
    const clicks = Math.round(data.amount / base.cpc);
    const reach = Math.round(clicks / (base.ctr / 100));
    const conversions = Math.round(clicks * (base.conversionRate / 100));

    metrics[platform] = {
      reach,
      clicks,
      conversions,
      ctr: base.ctr,
      cpc: base.cpc,
      conversionRate: base.conversionRate,
    };
  });

  return metrics;
}
