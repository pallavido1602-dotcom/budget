import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";
import { Activity, Eye, MousePointer, Target, DollarSign } from "lucide-react";

export default function PerformanceMetrics({ recommendations, budgetData }) {
  const {
    performanceMetrics,
    allocations,
    currencySymbol = "$",
  } = recommendations;

  // Prepare data for charts
  const metricsData = Object.entries(performanceMetrics).map(
    ([platform, metrics]) => ({
      platform:
        platform.length > 8 ? platform.substring(0, 8) + "..." : platform,
      fullName: platform,
      reach: metrics.reach,
      clicks: metrics.clicks,
      conversions: metrics.conversions,
      ctr: metrics.ctr,
      cpc: metrics.cpc,
      conversionRate: metrics.conversionRate,
      budget: allocations[platform].amount,
    }),
  );

  // Calculate totals
  const totals = Object.values(performanceMetrics).reduce(
    (acc, metrics) => ({
      reach: acc.reach + metrics.reach,
      clicks: acc.clicks + metrics.clicks,
      conversions: acc.conversions + metrics.conversions,
    }),
    { reach: 0, clicks: 0, conversions: 0 },
  );

  const avgCTR =
    Object.values(performanceMetrics).reduce((sum, m) => sum + m.ctr, 0) /
    Object.keys(performanceMetrics).length;
  const avgCPC =
    Object.values(performanceMetrics).reduce((sum, m) => sum + m.cpc, 0) /
    Object.keys(performanceMetrics).length;
  const avgConversionRate =
    Object.values(performanceMetrics).reduce(
      (sum, m) => sum + m.conversionRate,
      0,
    ) / Object.keys(performanceMetrics).length;

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-medium text-gray-900">{data.fullName}</p>
          {payload.map((entry, index) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: {entry.value.toLocaleString()}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Eye className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Total Reach</h3>
              <p className="text-2xl font-bold text-blue-600">
                {totals.reach.toLocaleString()}
              </p>
            </div>
          </div>
          <p className="text-sm text-gray-600">Estimated audience exposure</p>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-green-100 rounded-lg">
              <MousePointer className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Total Clicks</h3>
              <p className="text-2xl font-bold text-green-600">
                {totals.clicks.toLocaleString()}
              </p>
            </div>
          </div>
          <p className="text-sm text-gray-600">Expected click-throughs</p>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Target className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Conversions</h3>
              <p className="text-2xl font-bold text-purple-600">
                {totals.conversions.toLocaleString()}
              </p>
            </div>
          </div>
          <p className="text-sm text-gray-600">Projected conversions</p>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-orange-100 rounded-lg">
              <DollarSign className="w-6 h-6 text-orange-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Avg CPC</h3>
              <p className="text-2xl font-bold text-orange-600">
                {currencySymbol}
                {avgCPC.toFixed(2)}
              </p>
            </div>
          </div>
          <p className="text-sm text-gray-600">Cost per click</p>
        </div>
      </div>

      {/* Performance Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Reach & Clicks Chart */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Activity className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900">
              Reach & Clicks by Platform
            </h3>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={metricsData}
                margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="platform"
                  angle={-45}
                  textAnchor="end"
                  height={80}
                  fontSize={12}
                />
                <YAxis fontSize={12} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="reach" fill="#3B82F6" name="Reach" />
                <Bar dataKey="clicks" fill="#10B981" name="Clicks" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Conversion Rates Chart */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Target className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900">
              Conversion Rates
            </h3>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={metricsData}
                margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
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
                  label={{
                    value: "Rate (%)",
                    angle: -90,
                    position: "insideLeft",
                  }}
                  fontSize={12}
                />
                <Tooltip
                  formatter={(value, name) => [`${value}%`, name]}
                  content={<CustomTooltip />}
                />
                <Line
                  type="monotone"
                  dataKey="ctr"
                  stroke="#8B5CF6"
                  strokeWidth={3}
                  name="CTR"
                  dot={{ fill: "#8B5CF6", strokeWidth: 2, r: 6 }}
                />
                <Line
                  type="monotone"
                  dataKey="conversionRate"
                  stroke="#F59E0B"
                  strokeWidth={3}
                  name="Conversion Rate"
                  dot={{ fill: "#F59E0B", strokeWidth: 2, r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Detailed Metrics Table */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-gray-100 rounded-lg">
            <Activity className="w-6 h-6 text-gray-600" />
          </div>
          <h3 className="text-xl font-bold text-gray-900">
            Detailed Performance Metrics
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-50">
                <th className="text-left p-3 font-medium text-gray-900 border-b">
                  Platform
                </th>
                <th className="text-right p-3 font-medium text-gray-900 border-b">
                  Budget
                </th>
                <th className="text-right p-3 font-medium text-gray-900 border-b">
                  Reach
                </th>
                <th className="text-right p-3 font-medium text-gray-900 border-b">
                  Clicks
                </th>
                <th className="text-right p-3 font-medium text-gray-900 border-b">
                  CTR
                </th>
                <th className="text-right p-3 font-medium text-gray-900 border-b">
                  CPC
                </th>
                <th className="text-right p-3 font-medium text-gray-900 border-b">
                  Conversions
                </th>
                <th className="text-right p-3 font-medium text-gray-900 border-b">
                  Conv. Rate
                </th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(performanceMetrics).map(([platform, metrics]) => (
                <tr key={platform} className="hover:bg-gray-50">
                  <td className="p-3 border-b font-medium text-gray-900">
                    {platform}
                  </td>
                  <td className="p-3 border-b text-right text-gray-900">
                    {currencySymbol}
                    {allocations[platform].amount.toLocaleString()}
                  </td>
                  <td className="p-3 border-b text-right text-gray-600">
                    {metrics.reach.toLocaleString()}
                  </td>
                  <td className="p-3 border-b text-right text-gray-600">
                    {metrics.clicks.toLocaleString()}
                  </td>
                  <td className="p-3 border-b text-right text-gray-600">
                    {metrics.ctr}%
                  </td>
                  <td className="p-3 border-b text-right text-gray-600">
                    {currencySymbol}
                    {metrics.cpc}
                  </td>
                  <td className="p-3 border-b text-right text-gray-600">
                    {metrics.conversions.toLocaleString()}
                  </td>
                  <td className="p-3 border-b text-right">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        metrics.conversionRate >= 4
                          ? "bg-green-100 text-green-800"
                          : metrics.conversionRate >= 2
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-red-100 text-red-800"
                      }`}
                    >
                      {metrics.conversionRate}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-gray-100 font-medium">
                <td className="p-3 border-t text-gray-900">Total</td>
                <td className="p-3 border-t text-right text-gray-900">
                  {currencySymbol}
                  {budgetData.totalBudget.toLocaleString()}
                </td>
                <td className="p-3 border-t text-right text-gray-900">
                  {totals.reach.toLocaleString()}
                </td>
                <td className="p-3 border-t text-right text-gray-900">
                  {totals.clicks.toLocaleString()}
                </td>
                <td className="p-3 border-t text-right text-gray-900">
                  {avgCTR.toFixed(1)}%
                </td>
                <td className="p-3 border-t text-right text-gray-900">
                  {currencySymbol}
                  {avgCPC.toFixed(2)}
                </td>
                <td className="p-3 border-t text-right text-gray-900">
                  {totals.conversions.toLocaleString()}
                </td>
                <td className="p-3 border-t text-right text-gray-900">
                  {avgConversionRate.toFixed(1)}%
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Performance Insights */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Performance Insights
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-lg p-4">
            <h4 className="font-medium text-gray-900 mb-2">
              Best Performing Platform
            </h4>
            <p className="text-sm text-gray-600">
              {
                Object.entries(performanceMetrics).reduce(
                  (best, [platform, metrics]) =>
                    metrics.conversionRate >
                    (performanceMetrics[best[0]]?.conversionRate || 0)
                      ? [platform, metrics]
                      : best,
                )[0]
              }{" "}
              has the highest conversion rate at{" "}
              {
                Object.entries(performanceMetrics).reduce(
                  (best, [platform, metrics]) =>
                    metrics.conversionRate >
                    (performanceMetrics[best[0]]?.conversionRate || 0)
                      ? [platform, metrics]
                      : best,
                )[1].conversionRate
              }
              %
            </p>
          </div>
          <div className="bg-white rounded-lg p-4">
            <h4 className="font-medium text-gray-900 mb-2">Cost Efficiency</h4>
            <p className="text-sm text-gray-600">
              {
                Object.entries(performanceMetrics).reduce(
                  (best, [platform, metrics]) =>
                    metrics.cpc < (performanceMetrics[best[0]]?.cpc || Infinity)
                      ? [platform, metrics]
                      : best,
                )[0]
              }{" "}
              offers the lowest cost per click at {currencySymbol}
              {
                Object.entries(performanceMetrics).reduce(
                  (best, [platform, metrics]) =>
                    metrics.cpc < (performanceMetrics[best[0]]?.cpc || Infinity)
                      ? [platform, metrics]
                      : best,
                )[1].cpc
              }
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
