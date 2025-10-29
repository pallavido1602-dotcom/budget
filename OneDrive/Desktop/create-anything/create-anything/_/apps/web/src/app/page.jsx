import AdBudgetOptimizer from "../components/AdBudgetOptimizer";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Ad Budget Optimizer
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Optimize your marketing budget across platforms with AI-powered
            recommendations
          </p>
        </div>
        <AdBudgetOptimizer />
      </div>
    </div>
  );
}
