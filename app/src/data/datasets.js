export const MACRO_ANNUAL = [
  { year: 2016, gdpB: 21.7, gdpGrowth: 3.2, cpiPct: 0.1, cpiIndex: 100.1, avgWage: 1146, realWagePct: 7.5, unempPct: 6.8, debtPct: 10.0, source: 'Statistics Estonia / Eurostat, 2024' },
  { year: 2017, gdpB: 23.8, gdpGrowth: 5.8, cpiPct: 3.4, cpiIndex: 103.5, avgWage: 1221, realWagePct: 3.0, unempPct: 5.8, debtPct: 9.1, source: 'Statistics Estonia / Eurostat, 2024' },
  { year: 2018, gdpB: 25.9, gdpGrowth: 3.8, cpiPct: 3.4, cpiIndex: 107.0, avgWage: 1310, realWagePct: 3.7, unempPct: 5.4, debtPct: 8.2, source: 'Statistics Estonia / Eurostat, 2024' },
  { year: 2019, gdpB: 27.8, gdpGrowth: 4.0, cpiPct: 2.3, cpiIndex: 109.5, avgWage: 1407, realWagePct: 5.0, unempPct: 4.4, debtPct: 8.5, source: 'Statistics Estonia / Eurostat, 2024' },
  { year: 2020, gdpB: 27.4, gdpGrowth: -1.0, cpiPct: -0.4, cpiIndex: 109.1, avgWage: 1448, realWagePct: 3.3, unempPct: 6.8, debtPct: 18.6, source: 'Statistics Estonia / Eurostat, 2024' },
  { year: 2021, gdpB: 31.4, gdpGrowth: 7.2, cpiPct: 4.6, cpiIndex: 114.1, avgWage: 1548, realWagePct: 2.2, unempPct: 6.2, debtPct: 17.8, source: 'Statistics Estonia / Eurostat, 2024' },
  { year: 2022, gdpB: 36.2, gdpGrowth: 0.1, cpiPct: 19.4, cpiIndex: 136.2, avgWage: 1685, realWagePct: -8.8, unempPct: 5.6, debtPct: 18.5, source: 'Statistics Estonia / Eesti Pank, 2024' },
  { year: 2023, gdpB: 38.1, gdpGrowth: -3.0, cpiPct: 9.2, cpiIndex: 148.7, avgWage: 1832, realWagePct: -0.4, unempPct: 6.4, debtPct: 19.6, source: 'Statistics Estonia / Eesti Pank, 2024' },
  { year: 2024, gdpB: 39.5, gdpGrowth: -0.3, cpiPct: 3.5, cpiIndex: 153.9, avgWage: 1981, realWagePct: 4.5, unempPct: 7.5, debtPct: 23.6, source: 'Statistics Estonia / Eurostat, 2025' },
  { year: 2025, gdpB: 41.2, gdpGrowth: 1.6, cpiPct: 4.1, cpiIndex: 160.2, avgWage: 2072, realWagePct: 0.5, unempPct: 7.1, debtPct: 24.4, source: 'Statistics Estonia / IMF WEO, 2025 Est.' },
];

export const EU27_ANNUAL = [
  { year: 2016, gdpGrowth: 2.1, cpiPct: 0.2 },
  { year: 2017, gdpGrowth: 2.8, cpiPct: 1.7 },
  { year: 2018, gdpGrowth: 2.1, cpiPct: 1.9 },
  { year: 2019, gdpGrowth: 1.8, cpiPct: 1.5 },
  { year: 2020, gdpGrowth: -5.6, cpiPct: 0.7 },
  { year: 2021, gdpGrowth: 5.4, cpiPct: 2.9 },
  { year: 2022, gdpGrowth: 3.4, cpiPct: 9.2 },
  { year: 2023, gdpGrowth: 0.5, cpiPct: 6.4 },
  { year: 2024, gdpGrowth: 1.1, cpiPct: 2.6 },
  { year: 2025, gdpGrowth: 1.5, cpiPct: 2.5 },
];

export const MACRO_QUARTERLY = [
  { label: '23 Q1', gdpGrowth: -3.2, cpiPct: 16.4, realWagePct: -2.8, source: 'Statistics Estonia, 2023' },
  { label: '23 Q2', gdpGrowth: -3.1, cpiPct: 11.2, realWagePct: -1.1, source: 'Statistics Estonia, 2023' },
  { label: '23 Q3', gdpGrowth: -3.0, cpiPct: 5.1, realWagePct: 2.4, source: 'Statistics Estonia, 2023' },
  { label: '23 Q4', gdpGrowth: -2.6, cpiPct: 4.3, realWagePct: 3.1, source: 'Statistics Estonia, 2024' },
  { label: '24 Q1', gdpGrowth: -1.8, cpiPct: 4.1, realWagePct: 4.2, source: 'Statistics Estonia, 2024' },
  { label: '24 Q2', gdpGrowth: -0.9, cpiPct: 3.0, realWagePct: 4.8, source: 'Statistics Estonia, 2024' },
  { label: '24 Q3', gdpGrowth: 0.2, cpiPct: 3.2, realWagePct: 4.6, source: 'Statistics Estonia, 2024' },
  { label: '24 Q4', gdpGrowth: 1.1, cpiPct: 3.8, realWagePct: 4.1, source: 'Statistics Estonia, 2025' },
  { label: '25 Q1', gdpGrowth: 1.3, cpiPct: 4.3, realWagePct: 0.4, source: 'Statistics Estonia, 2025' },
  { label: '25 Q2', gdpGrowth: 1.7, cpiPct: 4.0, realWagePct: 0.6, source: 'Statistics Estonia, 2025' },
  { label: '25 Q3', gdpGrowth: 1.9, cpiPct: 3.9, realWagePct: 0.7, source: 'Statistics Estonia / Eesti Pank, 2025' },
];

export const SECTOR_GVA = [
  { sector: 'Manufacturing & Wood/Tech', sharePct: 14.8, yoyPct: 2.1, gvaEurM: 5190, source: 'Statistics Estonia National Accounts, 2024' },
  { sector: 'Wholesale, Retail & Hospitality', sharePct: 13.6, yoyPct: -0.4, gvaEurM: 4770, source: 'Statistics Estonia National Accounts, 2024' },
  { sector: 'Information & Communication (ICT)', sharePct: 10.8, yoyPct: 5.4, gvaEurM: 3790, source: 'Statistics Estonia National Accounts, 2024' },
  { sector: 'Public Admin, Education & Health', sharePct: 16.9, yoyPct: 1.8, gvaEurM: 5930, source: 'Statistics Estonia National Accounts, 2024' },
  { sector: 'Real Estate & Financial Services', sharePct: 14.2, yoyPct: 0.9, gvaEurM: 4980, source: 'Statistics Estonia National Accounts, 2024' },
  { sector: 'Transport, Storage & Energy', sharePct: 10.5, yoyPct: -1.7, gvaEurM: 3685, source: 'Statistics Estonia National Accounts, 2024' },
  { sector: 'Construction & Infrastructure', sharePct: 6.4, yoyPct: -2.3, gvaEurM: 2245, source: 'Statistics Estonia National Accounts, 2024' },
  { sector: 'Professional & Scientific Services', sharePct: 6.1, yoyPct: 3.2, gvaEurM: 2140, source: 'Statistics Estonia National Accounts, 2024' },
];

export const AGE_PYRAMID = [
  { group: '85+', male: 8780, female: 29671 },
  { group: '80–84', male: 12100, female: 26800 },
  { group: '75–79', male: 19400, female: 33900 },
  { group: '70–74', male: 27900, female: 41200 },
  { group: '65–69', male: 34800, female: 45400 },
  { group: '60–64', male: 40100, female: 46700 },
  { group: '55–59', male: 42300, female: 45800 },
  { group: '50–54', male: 45600, female: 46900 },
  { group: '45–49', male: 47900, female: 46800 },
  { group: '40–44', male: 50200, female: 47600 },
  { group: '35–39', male: 53400, female: 49900 },
  { group: '30–34', male: 49800, female: 46400 },
  { group: '25–29', male: 41600, female: 38700 },
  { group: '20–24', male: 35900, female: 33800 },
  { group: '15–19', male: 38100, female: 36200 },
  { group: '10–14', male: 39400, female: 37500 },
  { group: '5–9', male: 36800, female: 34900 },
  { group: '0–4', male: 31200, female: 29650 },
];

// Year 2000 Census / UN WPP cohort distribution (Total 1,370,052; Median age 38.0; 65+ ~15.0%)
export const AGE_PYRAMID_2000 = [
  { group: '85+', male: 3400, female: 11800 },
  { group: '80–84', male: 6100, female: 17900 },
  { group: '75–79', male: 12200, female: 29400 },
  { group: '70–74', male: 21500, female: 39600 },
  { group: '65–69', male: 25400, female: 38200 },
  { group: '60–64', male: 32900, female: 45100 },
  { group: '55–59', male: 34100, female: 42400 },
  { group: '50–54', male: 41500, female: 43200 },
  { group: '45–49', male: 44800, female: 46700 },
  { group: '40–44', male: 47200, female: 44600 },
  { group: '35–39', male: 49500, female: 46200 },
  { group: '30–34', male: 53200, female: 47600 },
  { group: '25–29', male: 40100, female: 38588 },
  { group: '20–24', male: 32100, female: 30685 },
  { group: '15–19', male: 32600, female: 31013 },
  { group: '10–14', male: 38800, female: 36874 },
  { group: '5–9', male: 37000, female: 35135 },
  { group: '0–4', male: 36300, female: 34478 },
];

export const DEMOGRAPHIC_KPI = [
  { label: 'Total Population (Jan 2025)', value: '1,373,101', detail: '655,280 Male · 717,821 Female', source: 'Statistics Estonia Population Register, 2025' },
  { label: 'Median Age', value: '42.4 yrs', detail: 'Up from 38.0 yrs in 2000 Census', source: 'Eurostat / Statistics Estonia, 2025' },
  { label: 'Old-Age Dependency (65+ / 15–64)', value: '32.6%', detail: '20.4% aged 65+ (vs 15.0% in 2000)', source: 'Statistics Estonia Demographic Yearbook, 2025' },
  { label: 'Life Expectancy at Birth', value: '79.0 yrs', detail: '74.5 yrs Male · 83.2 yrs Female', source: 'Statistics Estonia Vital Stats, 2024' },
  { label: 'Total Fertility Rate', value: '1.31', detail: '9,690 live births vs 15,750 deaths (2024)', source: 'Statistics Estonia Vital Stats, 2024' },
  { label: 'OECD PISA 2022 (#1 in EU)', value: '510 / 526', detail: '510 Math · 511 Reading · 526 Science', source: 'OECD PISA 2022 Estonia Report' },
];

export const COUNTIES = [
  { id: 'harju', code: 'HRJ', name: 'Harju', seat: 'Tallinn', population: 645277, wageEur: 2310, unempPct: 6.2, gdpIndex: 141, areaKm2: 4327, industries: 'ICT, Finance, Logistics, Port Trade', source: 'Statistics Estonia, 2025' },
  { id: 'tartu', code: 'TRT', name: 'Tartu', seat: 'Tartu', population: 164890, wageEur: 2045, unempPct: 5.9, gdpIndex: 103, areaKm2: 3349, industries: 'Higher Education, Biotech, Software, Timber', source: 'Statistics Estonia, 2025' },
  { id: 'ida-viru', code: 'IDV', name: 'Ida-Viru', seat: 'Jõhvi', population: 131913, wageEur: 1590, unempPct: 11.4, gdpIndex: 58, areaKm2: 2972, industries: 'Oil Shale Transition, Energy, Chemicals, Metals', source: 'Statistics Estonia, 2025' },
  { id: 'parnu', code: 'PRN', name: 'Pärnu', seat: 'Pärnu', population: 87418, wageEur: 1740, unempPct: 6.8, gdpIndex: 74, areaKm2: 5419, industries: 'Tourism, Wood Processing, Electronics', source: 'Statistics Estonia, 2025' },
  { id: 'laane-viru', code: 'LVR', name: 'Lääne-Viru', seat: 'Rakvere', population: 59608, wageEur: 1675, unempPct: 6.5, gdpIndex: 69, areaKm2: 3696, industries: 'Food Processing, Cement, Forestry', source: 'Statistics Estonia, 2025' },
  { id: 'viljandi', code: 'VLJ', name: 'Viljandi', seat: 'Viljandi', population: 45637, wageEur: 1650, unempPct: 6.4, gdpIndex: 66, areaKm2: 3420, industries: 'Metalwork, Agriculture, Textiles', source: 'Statistics Estonia, 2025' },
  { id: 'rapla', code: 'RPL', name: 'Rapla', seat: 'Rapla', population: 34038, wageEur: 1765, unempPct: 6.1, gdpIndex: 64, areaKm2: 2765, industries: 'Dairy, Glassware, Commuter Services', source: 'Statistics Estonia, 2025' },
  { id: 'voru', code: 'VRU', name: 'Võru', seat: 'Võru', population: 34180, wageEur: 1575, unempPct: 7.9, gdpIndex: 61, areaKm2: 2773, industries: 'Furniture, Forestry, Rural Tourism', source: 'Statistics Estonia, 2025' },
  { id: 'saare', code: 'SAR', name: 'Saare', seat: 'Kuressaare', population: 32021, wageEur: 1680, unempPct: 5.5, gdpIndex: 71, areaKm2: 2938, industries: 'Shipbuilding, Electronics, Spa Tourism', source: 'Statistics Estonia, 2025' },
  { id: 'jarva', code: 'JRV', name: 'Järva', seat: 'Paide', population: 29814, wageEur: 1640, unempPct: 6.6, gdpIndex: 65, areaKm2: 2674, industries: 'Agri-food, Dairy, Precision Machinery', source: 'Statistics Estonia, 2025' },
  { id: 'jogeva', code: 'JGV', name: 'Jõgeva', seat: 'Jõgeva', population: 27719, wageEur: 1560, unempPct: 7.4, gdpIndex: 57, areaKm2: 2545, industries: 'Arable Farming, Wood Products', source: 'Statistics Estonia, 2025' },
  { id: 'valga', code: 'VLG', name: 'Valga', seat: 'Valga', population: 27651, wageEur: 1535, unempPct: 9.2, gdpIndex: 55, areaKm2: 1917, industries: 'Cross-border Rail, Timber, Footwear', source: 'Statistics Estonia, 2025' },
  { id: 'polva', code: 'PLV', name: 'Põlva', seat: 'Põlva', population: 24036, wageEur: 1545, unempPct: 8.4, gdpIndex: 54, areaKm2: 1823, industries: 'Wood Processing, Pharmaceuticals, Farming', source: 'Statistics Estonia, 2025' },
  { id: 'laane', code: 'LNE', name: 'Lääne', seat: 'Haapsalu', population: 20425, wageEur: 1630, unempPct: 6.3, gdpIndex: 62, areaKm2: 1816, industries: 'Health Tourism, Fisheries, Light Plastics', source: 'Statistics Estonia, 2025' },
  { id: 'hiiu', code: 'HIU', name: 'Hiiu', seat: 'Kärdla', population: 8474, wageEur: 1615, unempPct: 5.1, gdpIndex: 60, areaKm2: 1032, industries: 'Plastics Molding, Maritime, Eco-Tourism', source: 'Statistics Estonia, 2025' },
];

export const RELEASES = [
  { date: '2025-11-14', code: 'NA-Q3-25', domain: 'Economy', title: 'Flash GDP Estimate Q3 2025 (+1.9% YoY)', detail: 'Information & communication services and net exports led the fourth consecutive quarterly expansion.', source: 'Statistics Estonia, 2025', status: 'Published' },
  { date: '2025-11-07', code: 'CPI-10-25', domain: 'Prices', title: 'Consumer Price Index, October 2025 (4.1% YoY)', detail: 'Food & non-alcoholic beverages (+6.9% annual avg) and motor tax offset lower retail fuel (-6.7%).', source: 'Statistics Estonia, 2025', status: 'Published' },
  { date: '2025-10-29', code: 'WGS-Q3-25', domain: 'Labour', title: 'Average Monthly Gross Wages Q3 2025 (€2,072)', detail: 'Nominal pay grew 4.6% year-on-year; ICT sector topped €3,540 monthly average.', source: 'Statistics Estonia, 2025', status: 'Published' },
  { date: '2025-10-15', code: 'NRG-24-FIN', domain: 'Energy', title: 'Renewable Electricity Share Reaches 38.4%', detail: 'Wind and solar capacity additions lifted clean generation share by 6.1 pp over 2023.', source: 'Elering / Environment Agency, 2025', status: 'Published' },
  { date: '2025-09-30', code: 'GOV-DEB-25', domain: 'Public Finance', title: 'General Government Debt & Deficit Notification', detail: 'Gross public debt held at 24.4% est. (23.6% in 2024), remaining lowest in the European Union.', source: 'Eurostat / Ministry of Finance, 2025', status: 'Published' },
  { date: '2025-12-05', code: 'LFS-Q3-25', domain: 'Labour', title: 'Estonian Labour Force Survey Q3 Final', detail: 'Scheduled quarterly unemployment and employment rate breakdown by county and age group.', source: 'Statistics Estonia, 2025', status: 'Upcoming' },
  { date: '2025-12-18', code: 'POP-REV-26', domain: 'Demographics', title: 'Preliminary Population Estimate 1 Jan 2026', detail: 'Annual population register reconciliation with vital events and external migration.', source: 'Statistics Estonia, 2025', status: 'Upcoming' },
];

export const INDICATORS_CATALOG = [
  { code: 'EE-POP-01', name: 'Resident Population (1 January)', value: '1,373,101', unit: 'Persons', year: '2025', freq: 'Annual', source: 'Statistics Estonia & Population Register' },
  { code: 'EE-GDP-01', name: 'Nominal GDP (Annualized)', value: '€41.2B', unit: 'EUR Billions', year: '2025 Est.', freq: 'Quarterly', source: 'Statistics Estonia / IMF WEO' },
  { code: 'EE-GDP-02', name: 'Real GDP Volume Growth', value: '+1.6%', unit: 'YoY %', year: '2025 Est.', freq: 'Quarterly', source: 'Statistics Estonia / Eesti Pank' },
  { code: 'EE-CPI-01', name: 'Consumer Price Index (2015 = 100)', value: '160.2', unit: 'Index', year: '2025 Avg.', freq: 'Monthly', source: 'Statistics Estonia / Eurostat HICP' },
  { code: 'EE-LAB-01', name: 'Average Monthly Gross Wage', value: '€2,072', unit: 'EUR / Month', year: '2025 Q1–Q3', freq: 'Quarterly', source: 'Statistics Estonia Wage Survey' },
  { code: 'EE-LAB-02', name: 'ILO Unemployment Rate (15–74)', value: '7.1%', unit: '% Labour Force', year: '2025', freq: 'Quarterly', source: 'Estonian Labour Force Survey' },
  { code: 'EE-TRD-01', name: 'Goods & Services Exports (Total)', value: '€29.9B', unit: 'EUR Billions', year: '2024', freq: 'Annual', source: 'Statistics Estonia / Eesti Pank' },
  { code: 'EE-EDU-01', name: 'OECD PISA 2022 Science / Math', value: '526 / 510', unit: 'Score Points', year: '2022', freq: 'Triennial', source: 'OECD PISA Estonia Report' },
  { code: 'EE-NRG-01', name: 'Renewable Share of Electricity Output', value: '38.4%', unit: '% Generation', year: '2024', freq: 'Annual', source: 'Elering / Estonian Environment Agency' },
  { code: 'EE-FIS-01', name: 'General Government Gross Debt', value: '24.4%', unit: '% of GDP', year: '2025 Est.', freq: 'Annual', source: 'Eurostat EDP / Ministry of Finance' },
];
