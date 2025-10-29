import { useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
import { Calendar, Clock, TrendingUp } from "lucide-react";
import { format, addDays, addWeeks, addMonths } from "date-fns";

export default function BudgetTimeline({ recommendations, budgetData }) {
  const [timeframe, setTimeframe] = useState("monthly");
  const { allocations, currencySymbol = "$" } = recommendations;

  const generateTimelineData = () => {
    const periods =
      timeframe === "daily" ? 30 : timeframe === "weekly" ? 12 : 6;
    const data = [];

    for (let i = 0; i < periods; i++) {
      let date;
      if (timeframe === "daily") {
        date = addDays(new Date(), i);
      } else if (timeframe === "weekly") {
        date = addWeeks(new Date(), i);
      } else {
        date = addMonths(new Date(), i);
      }

      const periodData = {
        period:
          timeframe === "daily"
            ? format(date, "MMM dd")
            : timeframe === "weekly"
              ? `Week ${i + 1}`
              : format(date, "MMM yyyy"),
        date: date.toISOString(),
        total: 0,
      };

      Object.entries(allocations).forEach(([platform, data]) => {
        const amount =
          timeframe === "daily"
            ? data.amount / 30
            : timeframe === "weekly"
              ? data.amount / 4
              : data.amount;
        periodData[platform] = Math.round(amount);
        periodData.total += Math.round(amount);
      });

      data.push(periodData);
    }

    return data;
  };

  const timelineData = generateTimelineData();
  const platforms = Object.keys(allocations);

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

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-medium text-gray-900 mb-2">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.dataKey}: {currencySymbol}
              {entry.value?.toLocaleString()}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Timeline Controls */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Calendar className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                Budget Timeline
              </h2>
              <p className="text-gray-600">Track spending over time</p>
            </div>
          </div>

          <div className="flex gap-2">
            {["daily", "weekly", "monthly"].map((period) => (
              <button
                key={period}
                onClick={() => setTimeframe(period)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  timeframe === period
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {period.charAt(0).toUpperCase() + period.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-5 h-5 text-blue-600" />
              <span className="font-medium text-blue-900">
                {timeframe === "daily"
                  ? "Daily"
                  : timeframe === "weekly"
                    ? "Weekly"
                    : "Monthly"}{" "}
                Budget
              </span>
            </div>
            <div className="text-2xl font-bold text-blue-700">
              {currencySymbol}
              {Math.round(
                budgetData.totalBudget /
                  (timeframe === "daily" ? 30 : timeframe === "weekly" ? 4 : 1),
              ).toLocaleString()}
            </div>
          </div>

          <div className="bg-green-50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-5 h-5 text-green-600" />
              <span className="font-medium text-green-900">Total Campaign</span>
            </div>
            <div className="text-2xl font-bold text-green-700">
              {currencySymbol}
              {budgetData.totalBudget.toLocaleString()}
            </div>
          </div>

          <div className="bg-purple-50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="w-5 h-5 text-purple-600" />
              <span className="font-medium text-purple-900">Duration</span>
            </div>
            <div className="text-2xl font-bold text-purple-700">
              {timeframe === "daily"
                ? "30 Days"
                : timeframe === "weekly"
                  ? "12 Weeks"
                  : "6 Months"}
            </div>
          </div>
        </div>
      </div>

      {/* Timeline Chart */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-6">
          Spending Timeline
        </h3>
        <div className="h-96">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={timelineData}
              margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="period" fontSize={12} />
              <YAxis
                tickFormatter={(value) =>
                  `${currencySymbol}${value.toLocaleString()}`
                }
                fontSize={12}
              />
              <Tooltip content={<CustomTooltip />} />
              {platforms.map((platform, index) => (
                <Line
                  key={platform}
                  type="monotone"
                  dataKey={platform}
                  stroke={COLORS[index % COLORS.length]}
                  strokeWidth={2}
                  dot={{
                    fill: COLORS[index % COLORS.length],
                    strokeWidth: 2,
                    r: 4,
                  }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Platform Breakdown */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-6">
          Platform Breakdown by Period
        </h3>
        <div className="h-96">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={timelineData}
              margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="period" fontSize={12} />
              <YAxis
                tickFormatter={(value) =>
                  `${currencySymbol}${value.toLocaleString()}`
                }
                fontSize={12}
              />
              <Tooltip content={<CustomTooltip />} />
              {platforms.map((platform, index) => (
                <Bar
                  key={platform}
                  dataKey={platform}
                  stackId="budget"
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Detailed Timeline Table */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-6">
          Detailed Timeline
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-50">
                <th className="text-left p-3 font-medium text-gray-900 border-b">
                  Period
                </th>
                {platforms.map((platform) => (
                  <th
                    key={platform}
                    className="text-right p-3 font-medium text-gray-900 border-b"
                  >
                    {platform}
                  </th>
                ))}
                <th className="text-right p-3 font-medium text-gray-900 border-b">
                  Total
                </th>
              </tr>
            </thead>
            <tbody>
              {timelineData.map((period, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="p-3 border-b font-medium text-gray-900">
                    {period.period}
                  </td>
                  {platforms.map((platform) => (
                    <td
                      key={platform}
                      className="p-3 border-b text-right text-gray-600"
                    >
                      {currencySymbol}
                      {period[platform]?.toLocaleString()}
                    </td>
                  ))}
                  <td className="p-3 border-b text-right font-medium text-gray-900">
                    {currencySymbol}
                    {period.total.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Budget Pacing Insights */}
      <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Budget Pacing Insights
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-lg p-4">
            <h4 className="font-medium text-gray-900 mb-2">
              Recommended Pacing
            </h4>
            <p className="text-sm text-gray-600">
              Spread your budget evenly across the {timeframe} periods to
              maintain consistent visibility and performance.
            </p>
          </div>
          <div className="bg-white rounded-lg p-4">
            <h4 className="font-medium text-gray-900 mb-2">Optimization Tip</h4>
            <p className="text-sm text-gray-600">
              Monitor performance weekly and adjust allocations based on which
              platforms are delivering the best results.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
