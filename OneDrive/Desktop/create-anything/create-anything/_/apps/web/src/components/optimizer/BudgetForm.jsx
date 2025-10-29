import { useState } from "react";
import { useForm } from "react-hook-form";
import { DollarSign, Target, Users, Building2 } from "lucide-react";

const currencies = [
  { code: "USD", symbol: "$", name: "US Dollar" },
  { code: "EUR", symbol: "€", name: "Euro" },
  { code: "GBP", symbol: "£", name: "British Pound" },
  { code: "INR", symbol: "₹", name: "Indian Rupee" },
  { code: "AUD", symbol: "A$", name: "Australian Dollar" },
  { code: "CAD", symbol: "C$", name: "Canadian Dollar" },
  { code: "JPY", symbol: "¥", name: "Japanese Yen" },
  { code: "CNY", symbol: "¥", name: "Chinese Yuan" },
  { code: "AED", symbol: "د.إ", name: "UAE Dirham" },
];

const platforms = [
  "Google Ads",
  "Facebook",
  "Instagram",
  "LinkedIn",
  "TikTok",
  "Twitter",
  "YouTube",
  "Pinterest",
];

const industries = [
  "E-commerce",
  "B2B Services",
  "Fashion & Beauty",
  "Technology",
  "Food & Beverage",
  "Healthcare",
  "Education",
  "Real Estate",
  "Travel & Tourism",
  "Finance",
  "Entertainment",
  "Automotive",
  "Non-profit",
  "Other",
];

const goals = [
  {
    id: "reach",
    label: "Brand Reach",
    description: "Maximize audience exposure",
  },
  {
    id: "engagement",
    label: "Engagement",
    description: "Increase likes, shares, comments",
  },
  {
    id: "conversion",
    label: "Conversions",
    description: "Drive sales and leads",
  },
];

const ageGroups = ["18-24", "25-34", "35-44", "45-54", "55+"];

export default function BudgetForm({ onSubmit }) {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      totalBudget: 5000,
      currency: "USD",
      goals: ["conversion"],
      industry: "E-commerce",
      platforms: ["Google Ads", "Facebook", "Instagram"],
      targetAudience: {
        age: "25-34",
        gender: "all",
        location: "global",
      },
    },
  });

  const selectedCurrency = watch("currency");
  const currencySymbol =
    currencies.find((c) => c.code === selectedCurrency)?.symbol || "$";

  const onFormSubmit = (data) => {
    onSubmit({
      ...data,
      currencySymbol,
    });
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-blue-100 rounded-lg">
          <DollarSign className="w-6 h-6 text-blue-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900">
          Budget Configuration
        </h2>
      </div>

      <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
        {/* Budget and Currency */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Total Budget
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                {currencySymbol}
              </span>
              <input
                type="number"
                {...register("totalBudget", {
                  required: "Budget is required",
                  min: { value: 100, message: "Minimum budget is 100" },
                })}
                className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="5000"
              />
            </div>
            {errors.totalBudget && (
              <p className="text-red-500 text-sm mt-1">
                {errors.totalBudget.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Currency
            </label>
            <select
              {...register("currency")}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {currencies.map((currency) => (
                <option key={currency.code} value={currency.code}>
                  {currency.symbol} {currency.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Goals */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            <Target className="w-4 h-4 inline mr-2" />
            Marketing Goals
          </label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {goals.map((goal) => (
              <label
                key={goal.id}
                className="flex items-start gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer"
              >
                <input
                  type="checkbox"
                  value={goal.id}
                  {...register("goals", {
                    required: "Select at least one goal",
                  })}
                  className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <div>
                  <div className="font-medium text-gray-900">{goal.label}</div>
                  <div className="text-sm text-gray-500">
                    {goal.description}
                  </div>
                </div>
              </label>
            ))}
          </div>
          {errors.goals && (
            <p className="text-red-500 text-sm mt-1">{errors.goals.message}</p>
          )}
        </div>

        {/* Industry */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Building2 className="w-4 h-4 inline mr-2" />
            Industry
          </label>
          <select
            {...register("industry")}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {industries.map((industry) => (
              <option key={industry} value={industry}>
                {industry}
              </option>
            ))}
          </select>
        </div>

        {/* Target Audience */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            <Users className="w-4 h-4 inline mr-2" />
            Target Audience
          </label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm text-gray-600 mb-1">
                Age Group
              </label>
              <select
                {...register("targetAudience.age")}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {ageGroups.map((age) => (
                  <option key={age} value={age}>
                    {age}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Gender</label>
              <select
                {...register("targetAudience.gender")}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">
                Location
              </label>
              <select
                {...register("targetAudience.location")}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="global">Global</option>
                <option value="north-america">North America</option>
                <option value="europe">Europe</option>
                <option value="asia">Asia</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>
        </div>

        {/* Platforms */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Advertising Platforms
          </label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {platforms.map((platform) => (
              <label
                key={platform}
                className="flex items-center gap-2 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer"
              >
                <input
                  type="checkbox"
                  value={platform}
                  {...register("platforms", {
                    required: "Select at least one platform",
                  })}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="text-sm font-medium text-gray-900">
                  {platform}
                </span>
              </label>
            ))}
          </div>
          {errors.platforms && (
            <p className="text-red-500 text-sm mt-1">
              {errors.platforms.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-blue-700 transition-colors focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          Generate AI Recommendations
        </button>
      </form>
    </div>
  );
}
