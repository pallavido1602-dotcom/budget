import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { TrendingUp, Award, Info } from "lucide-react";

const COLORS = [
  "#3B82F6",
  "#10B981",
  "#F59E0B",
  "#EF4444",
  "#8B5CF6",
  "#06B6D4",
  "#84CC16",
  "#F97316",
];

export default function AllocationChart({ recommendations }) {
  const {
    allocations,
    confidence,
    insights,
    expectedROI,
    currencySymbol = "$",
  } = recommendations;

  const chartData = Object.entries(allocations).map(
    ([platform, data], index) => ({
      name: platform,
      value: data.percentage,
      amount: data.amount,
      color: COLORS[index % COLORS.length],
    }),
  );

  const barData = Object.entries(allocations).map(
    ([platform, data], index) => ({
      platform:
        platform.length > 10 ? platform.substring(0, 10) + "..." : platform,
      fullName: platform,
      amount: data.amount,
      percentage: data.percentage,
      color: COLORS[index % COLORS.length],
    }),
  );

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-medium text-gray-900">
            {data.fullName || data.name}
          </p>
          <p className="text-blue-600">
            {currencySymbol}
            {data.amount?.toLocaleString()} ({data.value || data.percentage}%)
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-green-100 rounded-lg">
          <TrendingUp className="w-6 h-6 text-green-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Budget Allocation
          </h2>
          <p className="text-gray-600">
            AI-optimized distribution across platforms
          </p>
        </div>
      </div>

      {/* Confidence Score */}
      <div className="flex items-center gap-2 mb-6 p-3 bg-blue-50 rounded-lg">
        <Award className="w-5 h-5 text-blue-600" />
        <span className="font-medium text-blue-900">
          Confidence Score: {confidence}%
        </span>
        <div className="flex-1 bg-blue-200 rounded-full h-2 ml-2">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all duration-500"
            style={{ width: `${confidence}%` }}
          />
        </div>
      </div>

      {/* Expected ROI */}
      <div className="mb-6 p-4 bg-green-50 rounded-lg">
        <div className="flex items-center gap-2 mb-2">
          <TrendingUp className="w-5 h-5 text-green-600" />
          <span className="font-medium text-green-900">Expected ROI</span>
        </div>
        <div className="text-2xl font-bold text-green-700">
          {expectedROI}x Return
        </div>
        <p className="text-sm text-green-600">
          Based on industry benchmarks and platform performance
        </p>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Pie Chart */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Distribution Overview
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bar Chart */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Budget Amounts
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={barData}
                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="platform"
                  angle={-45}
                  textAnchor="end"
                  height={80}
                  fontSize={12}
                />
                <YAxis
                  tickFormatter={(value) =>
                    `${currencySymbol}${value.toLocaleString()}`
                  }
                  fontSize={12}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="amount" fill="#3B82F6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Allocation Table */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Detailed Breakdown
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-50">
                <th className="text-left p-3 font-medium text-gray-900 border-b">
                  Platform
                </th>
                <th className="text-right p-3 font-medium text-gray-900 border-b">
                  Amount
                </th>
                <th className="text-right p-3 font-medium text-gray-900 border-b">
                  Percentage
                </th>
                <th className="text-center p-3 font-medium text-gray-900 border-b">
                  Priority
                </th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(allocations)
                .sort(([, a], [, b]) => b.percentage - a.percentage)
                .map(([platform, data], index) => (
                  <tr key={platform} className="hover:bg-gray-50">
                    <td className="p-3 border-b">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-4 h-4 rounded-full"
                          style={{
                            backgroundColor: COLORS[index % COLORS.length],
                          }}
                        />
                        <span className="font-medium text-gray-900">
                          {platform}
                        </span>
                      </div>
                    </td>
                    <td className="p-3 border-b text-right font-medium text-gray-900">
                      {currencySymbol}
                      {data.amount.toLocaleString()}
                    </td>
                    <td className="p-3 border-b text-right text-gray-600">
                      {data.percentage}%
                    </td>
                    <td className="p-3 border-b text-center">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          index === 0
                            ? "bg-green-100 text-green-800"
                            : index === 1
                              ? "bg-blue-100 text-blue-800"
                              : index === 2
                                ? "bg-yellow-100 text-yellow-800"
                                : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {index === 0
                          ? "High"
                          : index === 1
                            ? "Medium"
                            : index === 2
                              ? "Medium"
                              : "Low"}
                      </span>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* AI Insights */}
      <div className="bg-blue-50 rounded-lg p-4">
        <div className="flex items-center gap-2 mb-3">
          <Info className="w-5 h-5 text-blue-600" />
          <h3 className="font-semibold text-blue-900">AI Insights</h3>
        </div>
        <ul className="space-y-2">
          {insights.map((insight, index) => (
            <li key={index} className="flex items-start gap-2 text-blue-800">
              <span className="w-1.5 h-1.5 bg-blue-600 rounded-full mt-2 flex-shrink-0" />
              <span className="text-sm">{insight}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
