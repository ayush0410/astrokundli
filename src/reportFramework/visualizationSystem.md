# Reusable Visualization System Specification — AstroKundli AI

> **Technical Architecture**: Pure HTML5, CSS3, and scalable vector graphics (SVG) generated programmatically. Engineered specifically for seamless Puppeteer PDF printing and high-DPI web canvas rendering.

---

## Overview of the 16 Visualization Modules

Every visualization component in the AstroKundli AI ecosystem adheres to a standard specification:
1. **SVG Layout & Architecture**: Vector structure and elements used.
2. **Component Description**: Functional role and user experience.
3. **Color Coding**: Specific hex tokens mapped to states or metrics.
4. **Sizing**: Fixed or responsive print dimensions (width x height).
5. **Usage Context**: Target report section and domain.

---

### 1. Executive Career Trajectory Gauge
- **SVG Layout**: Semi-circular gauge arc (180°) with a central needle pointer and digital percentage overlay.
- **Description**: Displays career growth potential, executive ambition, and 10th-house planetary alignment.
- **Color Coding**:
  - Arc & Pointer: `#92400E` (Amber 800 - Leadership)
  - Background Track: `#E2E8F0` (Slate 200)
- **Sizing**: `320px × 140px`
- **Usage Context**: Placed at the top of Career & Profession Blueprint reports.

---

### 2. Marital Harmony & Stability Ring
- **SVG Layout**: Concentric circular progress ring with radial fill percentage and inner status text.
- **Description**: Quantifies marital harmony, 7th-house stability, and Venus-Jupiter benefic aspects.
- **Color Coding**:
  - Active Ring: `#BE123C` (Rose 700 - Devotion)
  - Track: `#FFE4E6` (Rose 100)
- **Sizing**: `150px × 150px`
- **Usage Context**: Placed in Marriage & Life Partner Kundli Analysis.

---

### 3. Ashtakoot 8-Pillar Radar Chart
- **SVG Layout**: Multi-axis radar polygon (8 axes: Varna, Vashya, Tara, Yoni, Maitri, Gana, Bhakoot, Nadi) with concentric dashed guide rings.
- **Description**: Displays the dimensional breakdown of Ashtakoot 36-Gun Milan matching.
- **Color Coding**:
  - Polygon Fill: `#B45309` (Amber 700, 25% opacity)
  - Grid & Axes: `#FDE68A` (Amber 200)
- **Sizing**: `240px × 240px`
- **Usage Context**: Kundli Matching & Relationship Compatibility Reports.

---

### 4. 12-Month Cosmic Energy Heatmap Grid
- **SVG / HTML Layout**: 6x2 grid matrix with colored score badges and focus keywords.
- **Description**: Illustrates month-by-month energetic favorability and peak opportunities across the year.
- **Color Coding**:
  - 5★ (Peak): `#D1FAE5` bg / `#065F46` text (Emerald)
  - 4★ (Good): `#FEF3C7` bg / `#92400E` text (Amber)
  - 3★ (Neutral): `#FFEDD5` bg / `#C2410C` text (Saffron)
  - 1–2★ (Caution): `#FEE2E2` bg / `#991B1B` text (Rose)
- **Sizing**: `100% width × 120px`
- **Usage Context**: Annual Varshphal & Yearly Forecast Reports.

---

### 5. Wealth & Liquid Assets Index
- **SVG / HTML Layout**: Stacked horizontal progress indicators measuring Inflow, Retention, and Volatility Risk.
- **Description**: Evaluates 2nd-house (wealth) and 11th-house (gains) strength versus speculative risks.
- **Color Coding**:
  - Inflow: `#10B981` (Emerald 500)
  - Retention: `#F59E0B` (Amber 500)
  - Volatility Risk: `#F97316` (Saffron 500)
- **Sizing**: `100% width × 110px`
- **Usage Context**: Wealth, Business & Financial Astrology Reports.

---

### 6. Ayurvedic Tridosha Constitutional Balance
- **SVG / HTML Layout**: Tri-part horizontal pill stack representing Vata (Air), Pitta (Fire), and Kapha (Earth) percentages.
- **Description**: Maps planetary positions to Ayurvedic body constitution and physical vitality.
- **Color Coding**:
  - Vata: `#E0E7FF` / `#3730A3` (Indigo)
  - Pitta: `#FFEDD5` / `#C2410C` (Saffron)
  - Kapha: `#D1FAE5` / `#065F46` (Emerald)
- **Sizing**: `180px × 50px`
- **Usage Context**: Medical Astrology & Health Consultation Reports.

---

### 7. Shadbala Planetary Strength Spectrum
- **SVG / HTML Layout**: Vertical stack of 7 horizontal progress bars comparing actual Rupas against required thresholds.
- **Description**: Visualizes raw planetary potency (Shadbala) across Sun, Moon, Mars, Mercury, Jupiter, Venus, and Saturn.
- **Color Coding**:
  - Strong (≥ Required): `#10B981` (Emerald)
  - Afflicted (< Required): `#F97316` (Saffron)
- **Sizing**: `100% width × 180px`
- **Usage Context**: Deep Vedic Horoscope Analysis & Gemstone Selection.

---

### 8. Dosha Severity Meter
- **SVG / HTML Layout**: Card container with status badge, severity tag, and remedial guidance description.
- **Description**: Quantifies the presence and intensity of Manglik Dosha, Kaal Sarp Dosha, or Sade Sati.
- **Color Coding**:
  - None: `#ECFDF5` / `#10B981`
  - Mild: `#FEF3C7` / `#F59E0B`
  - High: `#FEE2E2` / `#EF4444`
- **Sizing**: `100% width × 80px`
- **Usage Context**: Astrological Remedial & Planetary Correction Sections.

---

### 9. Vimshottari Dasha Major Period Timeline
- **SVG / HTML Layout**: Multi-segment horizontal band with active Mahadasha highlighted in gold.
- **Description**: Displays the sequential timeline of major planetary periods across life.
- **Color Coding**:
  - Active Dasha: `#F59E0B` (Amber 500 fill with gold border)
  - Passive Periods: `#F1F5F9` (Slate 100)
- **Sizing**: `100% width × 50px`
- **Usage Context**: Dasha & Timing Analysis Sections.

---

### 10. 30-Day Transit Waveform Sparkline
- **SVG Layout**: Continuous sine-wave path SVG overlaying a central baseline.
- **Description**: Illustrates daily cosmic momentum and energetic fluctuations over a 30-day window.
- **Color Coding**:
  - Wave Path: `#D97706` (Amber 600)
  - Neutral Line: `#CBD5E1` (Slate 300)
- **Sizing**: `100% width × 40px`
- **Usage Context**: Monthly Transit Reports & Daily Guidance Calendars.

---

### 11. Planetary Energy Weight Donut
- **SVG Layout**: Segmented donut ring showing proportional energetic dominance of planetary elements.
- **Description**: Maps overall chart emphasis across Royal, Luminaries, and Malefic energy groupings.
- **Color Coding**:
  - Luminaries: `#F59E0B`
  - Mind & Intellect: `#6366F1`
  - Action & Structure: `#10B981`
- **Sizing**: `200px × 100px`
- **Usage Context**: Executive Summary & Personality Traits Sections.

---

### 12. Bhagya & Divine Fortune Index
- **SVG / HTML Layout**: Highlighted display card with large numerical score and divine blessing badge.
- **Description**: Measures 9th-house (Luck) and Purvapunya (Past Karmic Merit) strength.
- **Color Coding**: `#FFFDF5` bg with `#78350F` text and `#D97706` border.
- **Sizing**: `100% width × 90px`
- **Usage Context**: Executive Overview & General Luck Analysis.

---

### 13. Cosmic Stress & Pressure Dial
- **SVG / HTML Layout**: Horizontal gauge meter indicating mental friction and Saturn-Rahu pressure.
- **Description**: Monitors anxiety risk and mental load to prompt grounding exercises.
- **Color Coding**:
  - Optimal (<50%): `#10B981` (Emerald)
  - Elevated (>65%): `#E11D48` (Rose)
- **Sizing**: `100% width × 60px`
- **Usage Context**: Mind, Health & Wellness Sections.

---

### 14. Soul & Psychological Synergy Circles
- **SVG Layout**: Two overlapping translucent circles (Venn Diagram) with intersection score overlay.
- **Description**: Measures emotional and soul-level alignment between two individuals.
- **Color Coding**: Amber circle (`#F59E0B`) overlapping Rose circle (`#F43F5E`).
- **Sizing**: `180px × 70px`
- **Usage Context**: Partnership & Kundli Matching Reports.

---

### 15. Mercury Expressiveness & Speech Bar
- **SVG / HTML Layout**: Compact Indigo progress bar with clarity metrics.
- **Description**: Evaluates 2nd-house speech, Mercury dignity, and communication power.
- **Color Coding**: `#EEF2FF` bg with `#6366F1` progress bar.
- **Sizing**: `100% width × 50px`
- **Usage Context**: Media, Communication, Sales & Teaching Career Sections.

---

### 16. Decision Confidence Index
- **SVG / HTML Layout**: Green recommendation badge with confidence percentage and optimal window timing.
- **Description**: Guides high-stakes timing for launching businesses, signing contracts, or investing.
- **Color Coding**: `#ECFDF5` bg with `#064E3B` text and `#10B981` accent.
- **Sizing**: `100% width × 70px`
- **Usage Context**: Strategic Life Decisions & Muhurta Sections.
