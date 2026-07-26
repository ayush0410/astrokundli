# Universal Scoring System Specification — AstroKundli AI Reports

> **Purpose**: A unified, standardized scoring methodology and visual system for all AstroKundli AI reports. Ensures mathematical consistency, intuitive visual rendering, and actionable advisory guidance across every Vedic report type.

---

## Universal Scoring System Framework Overview

Every score within the AstroKundli AI ecosystem complies with a standardized 9-point specification:
1. **Name**: Descriptive title and acronym.
2. **Scale**: Numerical bounds (e.g., 0–100%, 0–36, 1–5 Stars, -10 to +10).
3. **Visual Representation**: Rendered SVG/HTML element (Gauge, Progress Bar, Heatmap, Stars).
4. **Color Mapping**: Dynamic color codes tied to score bands.
5. **Meaning**: High-level interpretation of what the score measures.
6. **Thresholds & Tiers**: Strict mathematical cutoffs and tier labels.
7. **Suggested Wording**: Standardized editorial templates for each tier.
8. **Confidence Indicator**: Data accuracy badge based on birth time precision.
9. **Real-world Examples**: Concrete application cases.

---

## 1. Cosmic Alignment Index (CAI)

### Overview
- **Name**: Cosmic Alignment Index (CAI)
- **Scale**: `0%` to `100%`
- **Meaning**: Quantifies the overall energetic harmony and foundational strength of the natal chart based on planetary dignity, house lord placements, and beneficial yoga combinations.
- **Visual Representation**: `Circular Gauge SVG` (120px diameter) with central percentage display and outer colored ring.
- **Confidence Indicator**: Mandatory confidence badge attached (e.g., *High Confidence — Exact TOB*).

### Thresholds, Colors & Wording

| Range | Tier | Primary Color | Hex Code | Suggested Wording Template |
| :--- | :--- | :--- | :--- | :--- |
| **80% – 100%** | Exceptional Harmony | Royal Emerald | `#047857` | *"Your natal alignment exhibits exceptional cosmic strength, favoring leadership and organic success."* |
| **60% – 79%** | Strong Alignment | Amber Gold | `#B45309` | *"Your chart possesses a strong foundational alignment with well-supported planetary pillars."* |
| **40% – 59%** | Moderate Balance | Saffron Orange | `#C2410C` | *"Your cosmic chart displays balanced dynamics requiring targeted focus in specific life arenas."* |
| **0% – 39%** | Growth Focused | Deep Rose | `#BE123C` | *"Your alignment emphasizes high-growth learning lessons requiring intentional remedial grounding."* |

### Confidence Indicator Rules
- **High (95%–100%)**: Exact birth certificate time (within ±2 mins).
- **Medium (80%–94%)**: Hospital record or approximate window (within ±15 mins).
- **Moderate (60%–79%)**: General morning/evening estimate (rectification required).

### Example
- **Score**: `84%`
- **Visual**: Green-gold circular gauge.
- **Output**: *"Cosmic Alignment Index: 84% [High Confidence] — Exceptional natal harmony with strong 10th house Jupiter placement."*

---

## 2. Dasha Potential Index (DPI)

### Overview
- **Name**: Dasha Potential Index (DPI)
- **Scale**: `0%` to `100%`
- **Meaning**: Evaluates the opportunistic momentum and favorability of the active Mahadasha / Antardasha period for career, wealth, and life expansion.
- **Visual Representation**: `Linear Progress Bar` with animated gradient fill and text pill.
- **Confidence Indicator**: Included in tooltip/footer.

### Thresholds, Colors & Wording

| Range | Tier | Color | Hex Code | Suggested Wording Template |
| :--- | :--- | :--- | :--- | :--- |
| **85% – 100%** | Peak Golden Phase | Emerald Green | `#10B981` | *"You are currently in a golden acceleration window. Ideal for major initiatives and strategic expansion."* |
| **65% – 84%** | Favorable Momentum | Amber Gold | `#D97706` | *"Your active dasha supports steady growth. Focus on execution and strategic investments."* |
| **45% – 64%** | Steady Consolidation | Slate Blue | `#4338CA` | *"A period of consolidation. Focus on refining existing systems and internal preparation."* |
| **0% – 44%** | Reflective / Restructuring | Warm Rose | `#F43F5E` | *"Active dasha demands patient restructuring and risk mitigation. Avoid impulsive leaps."* |

### Example
- **Score**: `78%`
- **Visual**: Amber-gold progress bar with text pill *"Favorable Momentum"*.
- **Output**: *"Dasha Potential Index: 78% — Active Rahu-Mercury period supports tech expansion and strategic networking."*

---

## 3. Ashtakoot Compatibility Score (GMS)

### Overview
- **Name**: Ashtakoot Gun Milan Score (GMS)
- **Scale**: `0` to `36 Points`
- **Meaning**: Evaluates traditional 8-pillar relationship compatibility (Varna, Vashya, Tara, Yoni, Maitri, Gana, Bhakoot, Nadi) for Kundli Matching.
- **Visual Representation**: `Radar Chart SVG` (5-axis or 8-axis) + Numerical Score Card.
- **Confidence Indicator**: Tied to birth time accuracy of both partners.

### Thresholds, Colors & Wording

| Range | Tier | Color | Hex Code | Suggested Wording Template |
| :--- | :--- | :--- | :--- | :--- |
| **28 – 36 Pts** | Excellent Harmony | Emerald Green | `#047857` | *"Exceptional mutual compatibility with natural emotional, mental, and physical alignment."* |
| **18 – 27 Pts** | Good Compatibility | Amber Gold | `#B45309` | *"Strong foundational match. minor differences easily navigated through open communication."* |
| **12 – 17 Pts** | Moderate Alignment | Saffron Orange | `#C2410C` | *"Average compatibility. Specific planetary remedies recommended to foster lasting harmony."* |
| **0 – 11 Pts** | Remedy Recommended | Deep Rose | `#BE123C` | *"High complementary differences requiring intentional understanding and Vedic remedies."* |

### Example
- **Score**: `29.5 / 36 Points`
- **Visual**: 8-axis Radar Chart + Emerald Badge.
- **Output**: *"Ashtakoot Compatibility: 29.5/36 [Excellent Harmony] — Outstanding Nadi and Maitri scores."*

---

## 4. Transit Impact Score (TIS)

### Overview
- **Name**: Real-time Transit Impact Score (TIS)
- **Scale**: `-10` to `+10` (Bipolar scale with 0 as neutral baseline)
- **Meaning**: Measures short-term cosmic weather volatility or favorability caused by major planetary transits (Saturn, Jupiter, Rahu/Ketu) over natal positions.
- **Visual Representation**: Bipolar Horizontal Bar Indicator (Negative = Left/Rose, Positive = Right/Emerald).
- **Confidence Indicator**: High precision (transits rely on ephemeris data).

### Thresholds, Colors & Wording

| Score Range | Tier | Color | Hex Code | Suggested Wording Template |
| :--- | :--- | :--- | :--- | :--- |
| **+6 to +10** | High Catalyst Window | Bright Emerald | `#10B981` | *"Strong positive transit surge favoring key decisions and breakthroughs."* |
| **+1 to +5** | Mild Positive Support | Soft Green | `#A7F3D0` | *"Supportive transit background. Smooth progress for routine endeavors."* |
| **0** | Neutral Weather | Slate Gray | `#94A3B8` | *"Balanced transit background with neutral impact."* |
| **-1 to -5** | Cautionary Resistance | Saffron Orange | `#F97316` | *"Mild transit friction. Exercise extra diligence in contractual details."* |
| **-6 to -10** | Heavy Remedial Transit | Rose Red | `#F43F5E` | *"Challenging transit weather. Postpone major risky moves and practice grounding remedies."* |

### Example
- **Score**: `+7.5`
- **Visual**: Right-facing green indicator bar.
- **Output**: *"Transit Impact Score: +7.5 [High Catalyst Window] — Jupiter transiting 11th house of gains."*

---

## 5. Remedial Receptivity Score (RRS)

### Overview
- **Name**: Remedial Receptivity Score (RRS)
- **Scale**: `1` to `5 Stars` (★☆☆☆☆ to ★★★★★)
- **Meaning**: Measures how effectively an individual's chart responds to remedies (mantras, gemstones, charity, lifestyle adjustments).
- **Visual Representation**: `5-Star Graphic Rating` with primary color fill.
- **Confidence Indicator**: High.

### Thresholds, Colors & Wording

| Rating | Tier | Color | Hex Code | Suggested Wording Template |
| :--- | :--- | :--- | :--- | :--- |
| **5 Stars (★★★★★)** | Prime Receptivity | Royal Gold | `#D97706` | *"Your chart shows immediate responsiveness to gemstones and mantra practices."* |
| **4 Stars (★★★★☆)** | High Receptivity | Amber Gold | `#B45309` | *"Remedies produce steady, visible improvements when practiced consistently."* |
| **3 Stars (★★★☆☆)** | Balanced Receptivity | Saffron | `#C2410C` | *"Remedies work best when paired with direct physical action and discipline."* |
| **1–2 Stars (★★☆☆☆)** | Subtle Receptivity | Slate Blue | `#4338CA` | *"Focus primary effort on practical habits; use remedies for subtle background peace."* |

---

## 6. Universal Confidence Indicator Standard

Every score rendered in an AstroKundli AI report must include a **Confidence Badge**:

```
[ 🛡️ High Confidence • Exact Birth Time (±2m) ]
[ ⚠️ Moderate Confidence • Birth Time Approx (±15m) ]
[ ❓ Low Confidence • Rectification Recommended ]
```

### Purpose
Guarantees transparency regarding how birth time precision influences divisional chart calculations (D9, D10) and dasha timing accuracy.

---

## 7. Master Summary Matrix

| Score Name | Scale | Default Visual | Primary Use Case |
| :--- | :--- | :--- | :--- |
| **Cosmic Alignment Index (CAI)** | `0 - 100%` | Circular Gauge SVG | Natal Blueprint, General Horoscope |
| **Dasha Potential Index (DPI)** | `0 - 100%` | Progress Bar | Yearly Forecasts, Dasha Analysis |
| **Ashtakoot Score (GMS)** | `0 - 36` | Radar Chart SVG | Kundli Matching & Marriage Reports |
| **Transit Impact Score (TIS)** | `-10 to +10` | Bipolar Indicator | Monthly & Daily Transits |
| **Remedial Receptivity (RRS)** | `1 - 5 Stars` | Star Rating | Gemstone & Remedy Reports |
