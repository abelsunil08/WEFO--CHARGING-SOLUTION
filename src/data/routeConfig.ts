export interface RouteConfiguration {
  routeCode: string;
  isIllustrativeDemo: boolean;
  startPointLabel: string;
  endPointLabel: string;
  distanceLabel: string;
  totalStopsLabel: string;
  simulatedDistanceKm: number;
  simulatedTotalStops: number;
  disclaimer: string;
}

export const ROUTE_CONFIG: RouteConfiguration = {
  routeCode: 'BC-KERALA-HILL-DEMO-01',
  isIllustrativeDemo: true,
  startPointLabel: '[START]',
  endPointLabel: '[END]',
  distanceLabel: '[DISTANCE] km',
  totalStopsLabel: '[NUMBER]',
  simulatedDistanceKm: 28.0,
  simulatedTotalStops: 8,
  disclaimer:
    'ILLUSTRATIVE DEMONSTRATION ROUTE — Simulated corridor geometry and stop metrics for concept evaluation only. Edit src/data/routeConfig.ts to bind actual route parameters.'
};
