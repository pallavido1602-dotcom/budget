import { useState, useEffect } from "react";
import {
  Save,
  Trash2,
  Eye,
  Calendar,
  DollarSign,
  TrendingUp,
} from "lucide-react";

export default function SavedRecommendations() {
  const [savedPlans, setSavedPlans] = useState([]);
  const [selectedPlan, setSelectedPlan] = useState(null);

  useEffect(() => {
    // Load saved plans from localStorage
    const saved = localStorage.getItem("adBudgetPlans");
    if (saved) {
      setSavedPlans(JSON.parse(saved));
    }
  }, []);

  const savePlan = (planData) => {
    const newPlan = {
      id: Date.now(),
      name: `Budget Plan ${new Date().toLocaleDateString()}`,
      createdAt: new Date().toISOString(),
      ...planData,
    };

    const updatedPlans = [newPlan, ...savedPlans];
    setSavedPlans(updatedPlans);
    localStorage.setItem("adBudgetPlans", JSON.stringify(updatedPlans));
  };

  const deletePlan = (planId) => {
    const updatedPlans = savedPlans.filter((plan) => plan.id !== planId);
    setSavedPlans(updatedPlans);
    localStorage.setItem("adBudgetPlans", JSON.stringify(updatedPlans));

    if (selectedPlan?.id === planId) {
      setSelectedPlan(null);
    }
  };

  const renamePlan = (planId, newName) => {
    const updatedPlans = savedPlans.map((plan) =>
      plan.id === planId ? { ...plan, name: newName } : plan,
    );
    setSavedPlans(updatedPlans);
    localStorage.setItem("adBudgetPlans", JSON.stringify(updatedPlans));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-purple-100 rounded-lg">
            <Save className="w-6 h-6 text-purple-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              Saved Budget Plans
            </h2>
            <p className="text-gray-600">
              Manage your saved budget recommendations
            </p>
          </div>
        </div>

        {savedPlans.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Save className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No Saved Plans
            </h3>
            <p className="text-gray-600 mb-4">
              Create budget recommendations in the optimizer to save them here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Plans List */}
            <div className="lg:col-span-1">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Your Plans
              </h3>
              <div className="space-y-3">
                {savedPlans.map((plan) => (
                  <div
                    key={plan.id}
                    className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                      selectedPlan?.id === plan.id
                        ? "border-purple-500 bg-purple-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                    onClick={() => setSelectedPlan(plan)}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-medium text-gray-900 truncate">
                        {plan.name}
                      </h4>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deletePlan(plan.id);
                        }}
                        className="text-red-500 hover:text-red-700 p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="space-y-1 text-sm text-gray-600">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        <span>
                          {new Date(plan.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <DollarSign className="w-4 h-4" />
                        <span>
                          {plan.currencySymbol || "$"}
                          {plan.totalBudget?.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-4 h-4" />
                        <span>{plan.expectedROI}x ROI</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Plan Details */}
            <div className="lg:col-span-2">
              {selectedPlan ? (
                <div className="bg-gray-50 rounded-lg p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <input
                        type="text"
                        value={selectedPlan.name}
                        onChange={(e) =>
                          renamePlan(selectedPlan.id, e.target.value)
                        }
                        className="text-xl font-bold text-gray-900 bg-transparent border-none p-0 focus:outline-none focus:ring-0"
                      />
                      <p className="text-gray-600">
                        Created on{" "}
                        {new Date(selectedPlan.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-medium">
                        {selectedPlan.confidence}% Confidence
                      </span>
                    </div>
                  </div>

                  {/* Budget Overview */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div className="bg-white rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <DollarSign className="w-5 h-5 text-blue-600" />
                        <span className="font-medium text-gray-900">
                          Total Budget
                        </span>
                      </div>
                      <div className="text-2xl font-bold text-blue-600">
                        {selectedPlan.currencySymbol || "$"}
                        {selectedPlan.totalBudget?.toLocaleString()}
                      </div>
                    </div>

                    <div className="bg-white rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <TrendingUp className="w-5 h-5 text-green-600" />
                        <span className="font-medium text-gray-900">
                          Expected ROI
                        </span>
                      </div>
                      <div className="text-2xl font-bold text-green-600">
                        {selectedPlan.expectedROI}x
                      </div>
                    </div>

                    <div className="bg-white rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Eye className="w-5 h-5 text-purple-600" />
                        <span className="font-medium text-gray-900">
                          Platforms
                        </span>
                      </div>
                      <div className="text-2xl font-bold text-purple-600">
                        {Object.keys(selectedPlan.allocations || {}).length}
                      </div>
                    </div>
                  </div>

                  {/* Allocation Details */}
                  {selectedPlan.allocations && (
                    <div className="bg-white rounded-lg p-4 mb-6">
                      <h4 className="font-semibold text-gray-900 mb-4">
                        Budget Allocation
                      </h4>
                      <div className="space-y-3">
                        {Object.entries(selectedPlan.allocations)
                          .sort(([, a], [, b]) => b.percentage - a.percentage)
                          .map(([platform, data]) => (
                            <div
                              key={platform}
                              className="flex items-center justify-between"
                            >
                              <span className="font-medium text-gray-900">
                                {platform}
                              </span>
                              <div className="flex items-center gap-4">
                                <div className="w-32 bg-gray-200 rounded-full h-2">
                                  <div
                                    className="bg-purple-600 h-2 rounded-full"
                                    style={{ width: `${data.percentage}%` }}
                                  />
                                </div>
                                <span className="text-sm text-gray-600 w-12 text-right">
                                  {data.percentage}%
                                </span>
                                <span className="font-medium text-gray-900 w-20 text-right">
                                  {selectedPlan.currencySymbol || "$"}
                                  {data.amount?.toLocaleString()}
                                </span>
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}

                  {/* Insights */}
                  {selectedPlan.insights && (
                    <div className="bg-white rounded-lg p-4">
                      <h4 className="font-semibold text-gray-900 mb-4">
                        AI Insights
                      </h4>
                      <ul className="space-y-2">
                        {selectedPlan.insights.map((insight, index) => (
                          <li
                            key={index}
                            className="flex items-start gap-2 text-sm text-gray-600"
                          >
                            <span className="w-1.5 h-1.5 bg-purple-600 rounded-full mt-2 flex-shrink-0" />
                            <span>{insight}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-gray-50 rounded-lg p-12 text-center">
                  <Eye className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Select a Plan
                  </h3>
                  <p className="text-gray-600">
                    Choose a saved plan from the list to view its details.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Quick Actions
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 border border-gray-200 rounded-lg">
            <h4 className="font-medium text-gray-900 mb-2">Export All Plans</h4>
            <p className="text-sm text-gray-600 mb-3">
              Download all your saved plans as a CSV file.
            </p>
            <button
              onClick={() => {
                const csvContent = [
                  [
                    "Plan Name",
                    "Created Date",
                    "Total Budget",
                    "Expected ROI",
                    "Confidence",
                  ],
                  ...savedPlans.map((plan) => [
                    plan.name,
                    new Date(plan.createdAt).toLocaleDateString(),
                    plan.totalBudget,
                    plan.expectedROI,
                    plan.confidence,
                  ]),
                ]
                  .map((row) => row.join(","))
                  .join("\n");

                const blob = new Blob([csvContent], { type: "text/csv" });
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = "saved-budget-plans.csv";
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                window.URL.revokeObjectURL(url);
              }}
              className="text-sm bg-blue-600 text-white px-3 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Export CSV
            </button>
          </div>

          <div className="p-4 border border-gray-200 rounded-lg">
            <h4 className="font-medium text-gray-900 mb-2">Clear All Plans</h4>
            <p className="text-sm text-gray-600 mb-3">
              Remove all saved plans from your account.
            </p>
            <button
              onClick={() => {
                if (
                  confirm(
                    "Are you sure you want to delete all saved plans? This cannot be undone.",
                  )
                ) {
                  setSavedPlans([]);
                  setSelectedPlan(null);
                  localStorage.removeItem("adBudgetPlans");
                }
              }}
              className="text-sm bg-red-600 text-white px-3 py-2 rounded-lg hover:bg-red-700 transition-colors"
            >
              Clear All
            </button>
          </div>

          <div className="p-4 border border-gray-200 rounded-lg">
            <h4 className="font-medium text-gray-900 mb-2">Create New Plan</h4>
            <p className="text-sm text-gray-600 mb-3">
              Go back to the optimizer to create a new budget plan.
            </p>
            <button
              onClick={() => {
                // This would typically navigate to the optimizer tab
                window.location.hash = "#optimizer";
              }}
              className="text-sm bg-green-600 text-white px-3 py-2 rounded-lg hover:bg-green-700 transition-colors"
            >
              New Plan
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
