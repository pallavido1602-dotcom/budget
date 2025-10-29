import streamlit as st
import matplotlib.pyplot as plt
from fpdf import FPDF
import io
import pandas as pd
import plotly.express as px
import plotly.graph_objects as go
from datetime import datetime
from optimizer import (optimize_budget, simulate_what_if, forecast_performance,
                       get_ad_format_recommendations, get_seasonal_recommendations,
                       save_budget_history, PLATFORMS, INDUSTRY_BENCHMARKS)

# Custom CSS for unique and beautiful design
st.markdown("""
<style>
    .main {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
    }
    .stTitle {
        color: #FFD700;
        font-family: 'Arial Black', sans-serif;
        text-align: center;
        font-size: 3em;
        text-shadow: 2px 2px 4px #000000;
    }
    .stHeader {
        color: #FFFFFF;
        font-family: 'Arial', sans-serif;
        border-bottom: 2px solid #FFD700;
        padding-bottom: 10px;
    }
    .stSubheader {
        color: #FFD700;
        font-family: 'Arial', sans-serif;
    }
    .stButton>button {
        background: linear-gradient(45deg, #FF6B6B, #4ECDC4);
        color: white;
        border: none;
        border-radius: 10px;
        padding: 10px 20px;
        font-size: 16px;
        font-weight: bold;
        transition: all 0.3s ease;
    }
    .stButton>button:hover {
        transform: scale(1.05);
        box-shadow: 0 4px 8px rgba(0,0,0,0.3);
    }
    .stSlider {
        color: #FFD700;
    }
    .stNumberInput {
        color: #FFD700;
    }
    .pie-chart {
        background: rgba(255, 255, 255, 0.1);
        border-radius: 15px;
        padding: 20px;
        margin: 10px 0;
    }
    .allocation-card {
        background: rgba(255, 255, 255, 0.1);
        border-radius: 10px;
        padding: 15px;
        margin: 10px 0;
        border-left: 5px solid #FFD700;
    }
</style>
""", unsafe_allow_html=True)

# Initialize session state for goals
if 'goals' not in st.session_state:
    st.session_state.goals = {'reach': 0.5, 'engagement': 0.5, 'conversion': 0.5}

st.markdown('<h1 class="stTitle">🚀 Ad Budget Optimizer</h1>', unsafe_allow_html=True)
st.markdown('<p style="text-align: center; font-size: 1.2em; color: #E0E0E0;">Optimize your marketing budget across platforms with AI-powered recommendations</p>', unsafe_allow_html=True)
    
# Sidebar for advanced features
st.sidebar.header("🎯 Advanced Features")



# Audience Insights
st.sidebar.subheader("👥 Audience Insights")
audience_age = st.sidebar.slider("Target Age", 18, 65, 30)
audience_interests = st.sidebar.multiselect("Interests", ["business", "lifestyle", "tech", "fashion", "sports"], ["business"])
audience = {'age': audience_age, 'interests': audience_interests}
                
# Industry Selection
industry = st.sidebar.selectbox("Industry", ["retail", "b2b", "tech"], index=0)

# Season Selection
season = st.sidebar.selectbox("Season", ["none", "holiday", "summer", "back_to_school"], index=0)
if season != "none":
    st.sidebar.info(get_seasonal_recommendations(season))

# Currency Selection
currency = st.sidebar.selectbox("Currency", ["USD", "EUR", "GBP", "JPY"], index=0)
currency_symbols = {"USD": "$", "EUR": "€", "GBP": "£", "JPY": "¥"}
currency_symbol = currency_symbols[currency]

# Main Inputs
st.header("📊 Basic Inputs")
total_budget = st.number_input(f"Total Ad Budget ({currency_symbol})", min_value=0.0, value=1000.0, step=100.0)

st.subheader("🎯 Goals (0-1 scale)")
col1, col2, col3 = st.columns(3)
with col1:
    reach = st.slider("Reach", 0.0, 1.0, 0.5)
with col2:
    engagement = st.slider("Engagement", 0.0, 1.0, 0.5)
with col3:
    conversion = st.slider("Conversion", 0.0, 1.0, 0.5)
goals = {'reach': reach, 'engagement': engagement, 'conversion': conversion}

st.subheader("📱 Platform Priorities (0-1 scale)")
priorities = {}
cols = st.columns(3)
for i, platform in enumerate(PLATFORMS):
    with cols[i % 3]:
        priorities[platform] = st.slider(f"{platform}", 0.0, 1.0, 0.5, key=f"priority_{platform}")

# Optimize
if st.button("Optimize Budget"):
    allocations = optimize_budget(total_budget, goals, priorities, audience, season, industry)

    st.header("💡 Recommended Allocation")
    col1, col2 = st.columns([1, 2])
    with col1:
        st.markdown('<div class="allocation-card">', unsafe_allow_html=True)
        for platform, amount in allocations.items():
            st.write(f"**{platform}**: {currency_symbol}{amount:.2f}")
        st.markdown('</div>', unsafe_allow_html=True)

    with col2:
        st.markdown('<div class="pie-chart">', unsafe_allow_html=True)
        # Pie chart with custom colors
        colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7']
        fig, ax = plt.subplots(figsize=(8, 6))
        ax.pie(allocations.values(), labels=allocations.keys(), autopct='%1.1f%%', colors=colors, startangle=90)
        ax.set_title("Budget Allocation", fontsize=16, fontweight='bold', color='white')
        ax.axis('equal')
        st.pyplot(fig)
        st.markdown('</div>', unsafe_allow_html=True)

    # Performance Forecasting
    st.header("🔮 Performance Forecasting")
    forecasts = forecast_performance(allocations, goals)
    forecast_df = pd.DataFrame.from_dict(forecasts, orient='index')
    st.dataframe(forecast_df.style.format({'impressions': '{:.0f}', 'reach': '{:.0f}', 'engagement': '{:.0f}', 'conversions': '{:.0f}', 'roi': '{:.2f}'}))

    # Ad Format Recommendations
    st.header("📢 Ad Format Recommendations")
    for platform in PLATFORMS:
        with st.expander(f"{platform} Formats"):
            formats = get_ad_format_recommendations(platform)
            for fmt in formats:
                st.write(f"• {fmt}")

    # Competitor Benchmarking
    st.header("🏆 Competitor Benchmarking")
    industry_allocations = INDUSTRY_BENCHMARKS.get(industry, {})
    bench_df = pd.DataFrame({
        'Your Allocation (%)': {p: (allocations[p]/total_budget)*100 for p in PLATFORMS},
        'Industry Average (%)': {p: industry_allocations.get(p, 0)*100 for p in PLATFORMS}
    })
    st.bar_chart(bench_df)

    # Store in session state for what-if and export
    st.session_state.allocations = allocations
    st.session_state.goals = goals
    st.session_state.priorities = priorities
    st.session_state.total_budget = total_budget
    st.session_state.audience = audience
    st.session_state.season = season
    st.session_state.industry = industry
    st.session_state.currency_symbol = currency_symbol
    st.session_state.currency = currency
    st.session_state.forecast_df = forecast_df

# What-if scenarios
st.header("What-If Scenarios")
adjustments = {}
for platform in PLATFORMS:
    adjustments[platform] = st.slider(f"Adjust {platform} Priority", -0.5, 0.5, 0.0, key=f"adj_{platform}")

if st.button("Simulate What-If"):
    if 'allocations' in st.session_state:
        adjusted_allocations = simulate_what_if(st.session_state.total_budget, st.session_state.goals, st.session_state.priorities, adjustments, st.session_state.audience, st.session_state.season, st.session_state.industry)

        st.subheader("Adjusted Allocation")
        for platform, amount in adjusted_allocations.items():
            st.write(f"{platform}: {st.session_state.currency_symbol}{amount:.2f}")

        # Pie chart for adjusted
        fig, ax = plt.subplots()
        ax.pie(adjusted_allocations.values(), labels=adjusted_allocations.keys(), autopct='%1.1f%%')
        ax.set_title("Adjusted Budget Allocation")
        st.pyplot(fig)
    else:
        st.error("Please optimize budget first.")

# PDF Export
if st.button("Export as PDF"):
    if 'total_budget' in st.session_state:
        # Recalculate data to ensure freshness
        allocations = optimize_budget(st.session_state.total_budget, st.session_state.goals, st.session_state.priorities, st.session_state.audience, st.session_state.season, st.session_state.industry)
        forecasts = forecast_performance(allocations, st.session_state.goals)
        forecast_df = pd.DataFrame.from_dict(forecasts, orient='index')
        currency_symbol_pdf = st.session_state.currency

        try:
            pdf = FPDF()
            pdf.add_page()

            # Set colors and fonts
            pdf.set_fill_color(102, 126, 234)  # Blue header
            pdf.set_text_color(255, 255, 255)
            pdf.set_font("Helvetica", 'B', 16)
            pdf.cell(0, 15, "Ad Budget Optimizer Report", ln=True, align='C', fill=True)

            # Reset colors
            pdf.set_fill_color(255, 255, 255)
            pdf.set_text_color(0, 0, 0)
            pdf.set_font("Helvetica", size=12)
            pdf.cell(0, 10, "", ln=True)  # Spacer

            # Total Budget
            pdf.set_fill_color(240, 240, 240)
            pdf.cell(0, 10, f"Total Budget: {currency_symbol_pdf}{st.session_state.total_budget}", ln=True, fill=True)
            pdf.cell(0, 5, "", ln=True)  # Spacer

            # Allocations Table
            pdf.set_font("Helvetica", 'B', 12)
            pdf.set_fill_color(255, 215, 0)  # Gold header
            pdf.set_text_color(0, 0, 0)
            pdf.cell(60, 10, "Platform", border=1, fill=True)
            pdf.cell(40, 10, "Amount", border=1, fill=True)
            pdf.cell(40, 10, "Percentage", border=1, fill=True, ln=True)

            pdf.set_font("Helvetica", size=12)
            pdf.set_fill_color(255, 255, 255)
            for platform, amount in allocations.items():
                percentage = (amount / st.session_state.total_budget) * 100
                pdf.cell(60, 10, platform, border=1, fill=True)
                pdf.cell(40, 10, f"{currency_symbol_pdf}{amount:.2f}", border=1, fill=True)
                pdf.cell(40, 10, f"{percentage:.1f}%", border=1, fill=True, ln=True)
    
            pdf.cell(0, 10, "", ln=True)  # Spacer

            # Performance Forecasting Table
            pdf.set_font("Helvetica", 'B', 12)
            pdf.set_fill_color(255, 215, 0)
            pdf.cell(0, 10, "Performance Forecasting", ln=True, fill=True)
            pdf.cell(0, 5, "", ln=True)  # Spacer

            # Table headers
            pdf.set_fill_color(255, 215, 0)
            pdf.cell(30, 10, "Platform", border=1, fill=True)
            pdf.cell(25, 10, "Impressions", border=1, fill=True)
            pdf.cell(25, 10, "Reach", border=1, fill=True)
            pdf.cell(25, 10, "Engagement", border=1, fill=True)
            pdf.cell(25, 10, "Conversions", border=1, fill=True)
            pdf.cell(25, 10, "ROI", border=1, fill=True, ln=True)

            pdf.set_font("Helvetica", size=10)
            pdf.set_fill_color(255, 255, 255)
            for index, row in forecast_df.iterrows():
                pdf.cell(30, 10, str(index), border=1, fill=True)
                pdf.cell(25, 10, f"{row['impressions']:.0f}", border=1, fill=True)
                pdf.cell(25, 10, f"{row['reach']:.0f}", border=1, fill=True)
                pdf.cell(25, 10, f"{row['engagement']:.0f}", border=1, fill=True)
                pdf.cell(25, 10, f"{row['conversions']:.0f}", border=1, fill=True)
                pdf.cell(25, 10, f"{row['roi']:.2f}", border=1, fill=True, ln=True)

            pdf_bytes = pdf.output(dest='S')
        except Exception as e:
            pdf = FPDF()
            pdf.add_page()
            pdf.cell(0, 10, "Error generating PDF: " + str(e), ln=True)
            pdf_bytes = pdf.output(dest='S')

        st.download_button("Download PDF", pdf_bytes, "budget_report.pdf", "application/pdf")
    else:
        st.error("Please optimize budget first.")
