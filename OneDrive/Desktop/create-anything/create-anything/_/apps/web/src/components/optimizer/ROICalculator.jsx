import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  Calculator,
  TrendingUp,
  DollarSign,
  Target,
  Percent,
} from "lucide-react";

export default function ROICalculator({ budgetData }) {
  const [results, setResults] = useState(null);
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      averageOrderValue: 50,
      conversionRate: 2.5,
      profitMargin: 30,
      customerLifetimeValue: 150,
      calculationType: "basic",
    },
  });

  const calculationType = watch("calculationType");
  const currencySymbol = budgetData?.currencySymbol || "$";

  const calculateROI = (data) => {
    const budget = budgetData?.totalBudget || 5000;
    const {
      averageOrderValue,
      conversionRate,
      profitMargin,
      customerLifetimeValue,
      calculationType,
    } = data;

    // Basic calculations
    const estimatedClicks = budget / 2.5; // Average CPC
    const estimatedConversions = (estimatedClicks * conversionRate) / 100;
    const revenue = estimatedConversions * averageOrderValue;
    const profit = revenue * (profitMargin / 100);
    const basicROI = ((profit - budget) / budget) * 100;
    const roas = revenue / budget;

    let results = {
      budget,
      estimatedClicks: Math.round(estimatedClicks),
      estimatedConversions: Math.round(estimatedConversions),
      revenue: Math.round(revenue),
      profit: Math.round(profit),
      roi: Math.round(basicROI * 10) / 10,
      roas: Math.round(roas * 100) / 100,
      costPerAcquisition: Math.round(budget / estimatedConversions),
      breakEvenPoint: Math.round(
        budget / (averageOrderValue * (profitMargin / 100)),
      ),
    };

    if (calculationType === "advanced") {
      const lifetimeValue = estimatedConversions * customerLifetimeValue;
      const lifetimeProfit = lifetimeValue * (profitMargin / 100);
      const lifetimeROI = ((lifetimeProfit - budget) / budget) * 100;

      results = {
        ...results,
        lifetimeValue: Math.round(lifetimeValue),
        lifetimeProfit: Math.round(lifetimeProfit),
        lifetimeROI: Math.round(lifetimeROI * 10) / 10,
        paybackPeriod: Math.round((budget / profit) * 30), // in days
      };
    }

    setResults(results);
  };

  const getROIColor = (roi) => {
    if (roi >= 100) return "text-green-600";
    if (roi >= 50) return "text-yellow-600";
    return "text-red-600";
  };

  const getROIBadge = (roi) => {
    if (roi >= 100) return "bg-green-100 text-green-800";
    if (roi >= 50) return "bg-yellow-100 text-yellow-800";
    return "bg-red-100 text-red-800";
  };

  return (
    <div className="space-y-6">
      {/* Calculator Form */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-green-100 rounded-lg">
            <Calculator className="w-6 h-6 text-green-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">ROI Calculator</h2>
            <p className="text-gray-600">
              Calculate expected return on investment
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit(calculateROI)} className="space-y-6">
          {/* Calculation Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Calculation Type
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <label className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                <input
                  type="radio"
                  value="basic"
                  {...register("calculationType")}
                  className="w-4 h-4 text-green-600 border-gray-300 focus:ring-green-500"
                />
                <div>
                  <div className="font-medium text-gray-900">Basic ROI</div>
                  <div className="text-sm text-gray-500">
                    Simple profit calculation
                  </div>
                </div>
              </label>
              <label className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                <input
                  type="radio"
                  value="advanced"
                  {...register("calculationType")}
                  className="w-4 h-4 text-green-600 border-gray-300 focus:ring-green-500"
                />
                <div>
                  <div className="font-medium text-gray-900">
                    Lifetime Value
                  </div>
                  <div className="text-sm text-gray-500">
                    Include customer LTV
                  </div>
                </div>
              </label>
            </div>
          </div>

          {/* Input Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Average Order Value
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                  {currencySymbol}
                </span>
                <input
                  type="number"
                  step="0.01"
                  {...register("averageOrderValue", {
                    required: "AOV is required",
                    min: { value: 1, message: "AOV must be positive" },
                  })}
                  className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
              {errors.averageOrderValue && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.averageOrderValue.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Conversion Rate (%)
              </label>
              <div className="relative">
                <input
                  type="number"
                  step="0.1"
                  {...register("conversionRate", {
                    required: "Conversion rate is required",
                    min: { value: 0.1, message: "Must be at least 0.1%" },
                    max: { value: 50, message: "Must be less than 50%" },
                  })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
                <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                  %
                </span>
              </div>
              {errors.conversionRate && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.conversionRate.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Profit Margin (%)
              </label>
              <div className="relative">
                <input
                  type="number"
                  step="1"
                  {...register("profitMargin", {
                    required: "Profit margin is required",
                    min: { value: 1, message: "Must be at least 1%" },
                    max: { value: 100, message: "Must be less than 100%" },
                  })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
                <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                  %
                </span>
              </div>
              {errors.profitMargin && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.profitMargin.message}
                </p>
              )}
            </div>

            {calculationType === "advanced" && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Customer Lifetime Value
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                    {currencySymbol}
                  </span>
                  <input
                    type="number"
                    step="0.01"
                    {...register("customerLifetimeValue", {
                      required:
                        calculationType === "advanced"
                          ? "CLV is required"
                          : false,
                      min: { value: 1, message: "CLV must be positive" },
                    })}
                    className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>
                {errors.customerLifetimeValue && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.customerLifetimeValue.message}
                  </p>
                )}
              </div>
            )}
          </div>

          <button
            type="submit"
            className="w-full bg-green-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-green-700 transition-colors focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
          >
            Calculate ROI
          </button>
        </form>
      </div>

      {/* Results */}
      {results && (
        <div className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Percent className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">ROI</h3>
                  <p
                    className={`text-2xl font-bold ${getROIColor(results.roi)}`}
                  >
                    {results.roi}%
                  </p>
                </div>
              </div>
              <span
                className={`px-2 py-1 rounded-full text-xs font-medium ${getROIBadge(results.roi)}`}
              >
                {results.roi >= 100
                  ? "Excellent"
                  : results.roi >= 50
                    ? "Good"
                    : "Poor"}
              </span>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-green-100 rounded-lg">
                  <DollarSign className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">ROAS</h3>
                  <p className="text-2xl font-bold text-green-600">
                    {results.roas}x
                  </p>
                </div>
              </div>
              <p className="text-sm text-gray-600">Return on Ad Spend</p>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Target className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">CPA</h3>
                  <p className="text-2xl font-bold text-purple-600">
                    {currencySymbol}
                    {results.costPerAcquisition}
                  </p>
                </div>
              </div>
              <p className="text-sm text-gray-600">Cost per Acquisition</p>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <TrendingUp className="w-6 h-6 text-orange-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Revenue</h3>
                  <p className="text-2xl font-bold text-orange-600">
                    {currencySymbol}
                    {results.revenue.toLocaleString()}
                  </p>
                </div>
              </div>
              <p className="text-sm text-gray-600">Projected Revenue</p>
            </div>
          </div>

          {/* Detailed Results */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-6">
              Detailed Analysis
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h4 className="font-semibold text-gray-900">
                  Campaign Metrics
                </h4>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total Budget:</span>
                    <span className="font-medium">
                      {currencySymbol}
                      {results.budget.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Estimated Clicks:</span>
                    <span className="font-medium">
                      {results.estimatedClicks.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">
                      Estimated Conversions:
                    </span>
                    <span className="font-medium">
                      {results.estimatedConversions.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Break-even Point:</span>
                    <span className="font-medium">
                      {results.breakEvenPoint} conversions
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-semibold text-gray-900">
                  Financial Results
                </h4>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total Revenue:</span>
                    <span className="font-medium">
                      {currencySymbol}
                      {results.revenue.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total Profit:</span>
                    <span
                      className={`font-medium ${results.profit > 0 ? "text-green-600" : "text-red-600"}`}
                    >
                      {currencySymbol}
                      {results.profit.toLocaleString()}
                    </span>
                  </div>
                  {calculationType === "advanced" && (
                    <>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Lifetime Value:</span>
                        <span className="font-medium">
                          {currencySymbol}
                          {results.lifetimeValue.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Lifetime ROI:</span>
                        <span
                          className={`font-medium ${getROIColor(results.lifetimeROI)}`}
                        >
                          {results.lifetimeROI}%
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Payback Period:</span>
                        <span className="font-medium">
                          {results.paybackPeriod} days
                        </span>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Recommendations */}
          <div className="bg-gradient-to-r from-blue-50 to-green-50 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Recommendations
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-2">
                  {results.roi >= 100
                    ? "Excellent Performance"
                    : results.roi >= 50
                      ? "Good Performance"
                      : "Needs Optimization"}
                </h4>
                <p className="text-sm text-gray-600">
                  {results.roi >= 100
                    ? "Your campaign is performing excellently. Consider scaling up your budget."
                    : results.roi >= 50
                      ? "Good performance. Look for opportunities to optimize conversion rates."
                      : "Consider improving your conversion rate or reducing costs to improve ROI."}
                </p>
              </div>
              <div className="bg-white rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-2">Next Steps</h4>
                <p className="text-sm text-gray-600">
                  {results.roi >= 100
                    ? "Test higher budgets and expand to similar audiences."
                    : "Focus on A/B testing landing pages and ad creatives to improve conversion rates."}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
