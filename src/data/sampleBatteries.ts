export interface BatteryPassportRecord {
  batteryId: string;
  labelBadge: 'SIMULATED DEMONSTRATION DATA';
  chemistry: string;
  originalApplication: string;
  manufacturingDate: string;
  originalCapacityKwh: number;
  currentEstimatedCapacityKwh: number;
  stateOfHealthPct: number;
  chargeCycles: number;
  temperatureHistorySummary: string;
  peakTempRecordedC: number;
  cellImbalanceMv: number;
  inspectionStatus:
    | 'Approved for Stationary Reuse (Simulated)'
    | 'Conditional Monitoring Required (Simulated)'
    | 'Routed to Material Recovery (Simulated)';
  currentApplication: string;
  nextRecommendedApplication: string;
  recyclingStatus: string;
  lifecycleStageIndex: number;
  notes: string;
}

export const SAMPLE_BATTERY_PASSPORTS: BatteryPassportRecord[] = [
  {
    batteryId: 'BC-PASS-2L-001',
    labelBadge: 'SIMULATED DEMONSTRATION DATA',
    chemistry: 'LFP (Lithium Iron Phosphate)',
    originalApplication: 'Electric Transit Bus Pack (Retired Mobility Service)',
    manufacturingDate: '2021-04-12',
    originalCapacityKwh: 160,
    currentEstimatedCapacityKwh: 126.4,
    stateOfHealthPct: 79.0,
    chargeCycles: 1940,
    temperatureHistorySummary: '24°C – 37°C nominal operating band; no thermal runaway events logged.',
    peakTempRecordedC: 41.2,
    cellImbalanceMv: 14,
    inspectionStatus: 'Approved for Stationary Reuse (Simulated)',
    currentApplication: 'Stop 04 Ridge Junction Solar Buffer Bank',
    nextRecommendedApplication: 'Continued stationary buffer until 65% SoH threshold, then disassembly.',
    recyclingStatus: 'Scheduled for future hydrometallurgical recovery post second-life.',
    lifecycleStageIndex: 2,
    notes:
      'Passed simulated impedance, cell-balance, and thermal stress screening prior to stationary deployment.'
  },
  {
    batteryId: 'BC-PASS-2L-002',
    labelBadge: 'SIMULATED DEMONSTRATION DATA',
    chemistry: 'NMC 622 (Nickel Manganese Cobalt)',
    originalApplication: 'Commercial Fleet Delivery EV Pack',
    manufacturingDate: '2020-09-28',
    originalCapacityKwh: 110,
    currentEstimatedCapacityKwh: 79.2,
    stateOfHealthPct: 72.0,
    chargeCycles: 2380,
    temperatureHistorySummary: '22°C – 43°C; elevated summer ambient exposure during initial fleet use.',
    peakTempRecordedC: 45.8,
    cellImbalanceMv: 29,
    inspectionStatus: 'Conditional Monitoring Required (Simulated)',
    currentApplication: 'Stop 01 Valley Terminal Secondary Peak-Shaving Rack',
    nextRecommendedApplication: 'Derated C-rate solar buffering with active BMS cell balancing.',
    recyclingStatus: 'Pre-registered for cathode material recovery upon SoH < 65% or imbalance > 45 mV.',
    lifecycleStageIndex: 3,
    notes:
      'Demonstrates why retired packs require module-level diagnostics and derated power limits rather than automatic reuse.'
  },
  {
    batteryId: 'BC-PASS-2L-003',
    labelBadge: 'SIMULATED DEMONSTRATION DATA',
    chemistry: 'NMC 811 (High-Nickel Lithium-Ion)',
    originalApplication: 'Intercity Electric Coach Module',
    manufacturingDate: '2019-06-15',
    originalCapacityKwh: 140,
    currentEstimatedCapacityKwh: 82.6,
    stateOfHealthPct: 59.0,
    chargeCycles: 3120,
    temperatureHistorySummary: 'Elevated internal resistance growth and localized module degradation detected.',
    peakTempRecordedC: 52.4,
    cellImbalanceMv: 64,
    inspectionStatus: 'Routed to Material Recovery (Simulated)',
    currentApplication: 'Decommissioned — Excluded from Second-Life Stationary Service',
    nextRecommendedApplication: 'Direct certified recycling and critical mineral recovery (Li, Ni, Co, Cu).',
    recyclingStatus: 'Active Material Recovery Queue — Safe discharge & module separation.',
    lifecycleStageIndex: 4,
    notes:
      'Not every used EV battery is safe or suitable for second-life stationary storage. This record fails screening thresholds and routes directly to recycling.'
  }
];
