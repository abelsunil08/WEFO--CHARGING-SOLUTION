import { EvaluatedStop, PlannerSummary } from '../simulation/stopPlanner';

export function downloadJson(filename: string, payload: unknown): void {
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8;'
  });
  triggerDownload(filename, blob);
}

export function downloadPlannerCsv(filename: string, summary: PlannerSummary): void {
  const headers = [
    'StopNumber',
    'StopName',
    'KmMarker',
    'ElevationM',
    'GradientToNextPct',
    'WaitingTimeSec',
    'PassengerCount',
    'BoardingDurationSec',
    'NextSegmentDemandKwh',
    'PriorityScore',
    'PriorityBand',
    'RecommendedCharger',
    'ChargingTimeSec',
    'EstimatedEnergyDeliveredKwh',
    'EstimatedDownhillRecoveryKwh',
    'Reason'
  ];

  const rows = summary.evaluatedStops.map((e: EvaluatedStop) => [
    e.stop.stopNumber,
    `"${e.stop.name.replace(/"/g, '""')}"`,
    e.stop.kmMarker.toFixed(1),
    e.stop.elevationM,
    e.stop.gradientToNextPct.toFixed(1),
    e.stop.waitingTimeSec,
    e.stop.passengerCount,
    e.stop.boardingDurationSec,
    e.nextSegmentDemandKwh.toFixed(2),
    e.priorityScore.toFixed(1),
    `"${e.priorityBand}"`,
    e.recommendedCharger ? 'YES' : 'NO',
    e.recommendedChargingTimeSec.toFixed(0),
    e.estimatedEnergyDeliveredKwh.toFixed(2),
    e.estimatedDownhillRecoveryKwh.toFixed(2),
    `"${e.reason.replace(/"/g, '""')}"`
  ]);

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  triggerDownload(filename, blob);
}

function triggerDownload(filename: string, blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
