import numpy as np
import pandas as pd
import random

# Define platforms
PLATFORMS = ['Google Ads', 'Instagram', 'LinkedIn', 'Facebook', 'Twitter']

# Weights for each platform based on goals (reach, engagement, conversion)
# Higher weight means better for that goal
PLATFORM_WEIGHTS = {
    'Google Ads': {'reach': 0.9, 'engagement': 0.7, 'conversion': 0.8},
    'Instagram': {'reach': 0.8, 'engagement': 0.9, 'conversion': 0.6},
    'LinkedIn': {'reach': 0.7, 'engagement': 0.8, 'conversion': 0.9},
    'Facebook': {'reach': 0.8, 'engagement': 0.8, 'conversion': 0.7},
    'Twitter': {'reach': 0.7, 'engagement': 0.9, 'conversion': 0.6}
}

# Platform performance data (simulated historical data)
PLATFORM_DATA = {
    'Google Ads': {'reach': 0.8, 'engagement': 0.6, 'conversion': 0.9, 'roi': 1.2, 'cost_per_impression': 0.5},
    'Instagram': {'reach': 0.9, 'engagement': 0.8, 'conversion': 0.5, 'roi': 1.1, 'cost_per_impression': 0.3},
    'LinkedIn': {'reach': 0.6, 'engagement': 0.7, 'conversion': 0.8, 'roi': 1.3, 'cost_per_impression': 0.8},
    'Facebook': {'reach': 0.7, 'engagement': 0.9, 'conversion': 0.6, 'roi': 1.0, 'cost_per_impression': 0.4},
    'Twitter': {'reach': 0.5, 'engagement': 0.8, 'conversion': 0.4, 'roi': 0.9, 'cost_per_impression': 0.2}
}

# Industry benchmarks
INDUSTRY_BENCHMARKS = {
    'retail': {'Google Ads': 0.6, 'Instagram': 0.2, 'LinkedIn': 0.05, 'Facebook': 0.1, 'Twitter': 0.05},
    'b2b': {'Google Ads': 0.4, 'Instagram': 0.1, 'LinkedIn': 0.3, 'Facebook': 0.15, 'Twitter': 0.05},
    'tech': {'Google Ads': 0.5, 'Instagram': 0.15, 'LinkedIn': 0.2, 'Facebook': 0.1, 'Twitter': 0.05}
}

# Seasonal multipliers
SEASONAL_MULTIPLIERS = {
    'holiday': {'Google Ads': 1.2, 'Instagram': 1.5, 'LinkedIn': 0.8, 'Facebook': 1.3, 'Twitter': 1.1},
    'summer': {'Google Ads': 1.0, 'Instagram': 1.2, 'LinkedIn': 0.9, 'Facebook': 1.1, 'Twitter': 1.0},
    'back_to_school': {'Google Ads': 1.1, 'Instagram': 1.3, 'LinkedIn': 1.0, 'Facebook': 1.2, 'Twitter': 0.9}
}

def optimize_budget(total_budget, goals, priorities, audience=None, season=None, industry=None):
    """
    Optimize budget allocation based on goals and priorities.

    Args:
        total_budget (float): Total ad budget
        goals (dict): Weights for reach, engagement, conversion (0-1)
        priorities (dict): User priorities for each platform (0-1)
        audience (dict): Audience demographics (optional)
        season (str): Current season (optional)
        industry (str): Industry type (optional)

    Returns:
        dict: Recommended allocation for each platform
    """
    # Normalize goals
    goal_sum = sum(goals.values())
    if goal_sum > 0:
        normalized_goals = {k: v / goal_sum for k, v in goals.items()}
    else:
        normalized_goals = {k: 1/3 for k in goals}  # Equal if no goals

    # Calculate combined score for each platform
    scores = {}
    for platform in PLATFORMS:
        score = 0
        for goal, weight in normalized_goals.items():
            score += PLATFORM_WEIGHTS[platform][goal] * weight
        # Incorporate user priorities
        score *= (1 + priorities.get(platform, 0.5))  # Boost by priority

        # Apply audience adjustments
        if audience:
            if audience.get('age', 30) < 25 and platform == 'Instagram':
                score *= 1.3
            elif audience.get('age', 30) > 35 and platform == 'LinkedIn':
                score *= 1.2
            if 'business' in audience.get('interests', []) and platform == 'LinkedIn':
                score *= 1.4

        # Apply seasonal adjustments
        if season and season in SEASONAL_MULTIPLIERS:
            score *= SEASONAL_MULTIPLIERS[season][platform]

        # Apply industry benchmarks
        if industry and industry in INDUSTRY_BENCHMARKS:
            benchmark_weight = INDUSTRY_BENCHMARKS[industry][platform]
            score = score * 0.7 + benchmark_weight * 0.3  # Blend with benchmarks

        scores[platform] = score

    # Normalize scores to sum to 1
    total_score = sum(scores.values())
    allocations = {platform: (score / total_score) * total_budget for platform, score in scores.items()}

    return allocations

def simulate_what_if(total_budget, goals, priorities, adjustments, audience=None, season=None, industry=None):
    """
    Simulate what-if scenarios by adjusting priorities.

    Args:
        total_budget (float): Total ad budget
        goals (dict): Goals
        priorities (dict): Base priorities
        adjustments (dict): Adjustments to priorities (e.g., {'Instagram': 0.2})
        audience (dict): Audience demographics (optional)
        season (str): Current season (optional)
        industry (str): Industry type (optional)

    Returns:
        dict: Adjusted allocations
    """
    adjusted_priorities = priorities.copy()
    for platform, adj in adjustments.items():
        adjusted_priorities[platform] = min(1.0, max(0.0, adjusted_priorities[platform] + adj))
    return optimize_budget(total_budget, goals, adjusted_priorities, audience, season, industry)

def forecast_performance(allocations, goals):
    """
    Forecast expected performance metrics based on allocations.

    Args:
        allocations (dict): Budget allocations per platform
        goals (dict): Goal weights

    Returns:
        dict: Forecasted metrics per platform
    """
    forecasts = {}
    for platform, budget in allocations.items():
        data = PLATFORM_DATA[platform]
        impressions = budget / data['cost_per_impression']
        reach = impressions * data['reach'] * goals['reach']
        engagement = reach * data['engagement'] * goals['engagement']
        conversions = engagement * data['conversion'] * goals['conversion']
        roi = conversions * data['roi'] * 100  # Assuming $100 value per conversion

        forecasts[platform] = {
            'impressions': impressions,
            'reach': reach,
            'engagement': engagement,
            'conversions': conversions,
            'roi': roi
        }
    return forecasts

def get_ad_format_recommendations(platform):
    """
    Get recommended ad formats for a platform.

    Args:
        platform (str): Platform name

    Returns:
        list: Recommended ad formats
    """
    recommendations = {
        'Google Ads': ['Search Ads', 'Display Ads', 'Video Ads', 'Shopping Ads'],
        'Instagram': ['Stories', 'Reels', 'Carousel Posts', 'IGTV'],
        'LinkedIn': ['Sponsored Content', 'InMail', 'Text Ads', 'Video Ads'],
        'Facebook': ['News Feed Ads', 'Stories', 'Messenger Ads', 'Marketplace Ads'],
        'Twitter': ['Promoted Tweets', 'Promoted Accounts', 'Promoted Trends', 'Video Ads']
    }
    return recommendations.get(platform, [])

def get_seasonal_recommendations(season):
    """
    Get seasonal recommendations.

    Args:
        season (str): Season name

    Returns:
        str: Recommendation text
    """
    if season == 'holiday':
        return "Increase Instagram and Facebook spend by 30-50% for holiday promotions. Focus on visual content and limited-time offers."
    elif season == 'summer':
        return "Boost Instagram content for outdoor and lifestyle campaigns. Consider video ads on all platforms."
    elif season == 'back_to_school':
        return "Target LinkedIn for B2B education services. Use Google Ads for academic searches."
    return "No specific seasonal recommendations."

def save_budget_history(allocations, goals, priorities, timestamp):
    """
    Save budget optimization to history.

    Args:
        allocations (dict): Allocations
        goals (dict): Goals
        priorities (dict): Priorities
        timestamp (str): Timestamp

    Returns:
        dict: History entry
    """
    # In a real app, this would save to a database
    history_entry = {
        'timestamp': timestamp,
        'allocations': allocations,
        'goals': goals,
        'priorities': priorities
    }
    # For demo, we'll just return it
    return history_entry
