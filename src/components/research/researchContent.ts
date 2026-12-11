export interface PaperSection {
  number: string;
  title: string;
  paragraphs: string[];
  equations?: string[];
  table?: {
    caption: string;
    headers: string[];
    rows: string[][];
  };
}

export const PAPER_META = {
  title:
    'BOARDCHARGE: A ROUTE-AWARE HYBRID ENERGY MANAGEMENT FRAMEWORK FOR ELECTRIC BUSES ON HILLY AND MONSOON-AFFECTED ROUTES',
  subtitle:
    'Exploring Selective Resonant Inductive Wireless Charging, Supercapacitor Integration, Regenerative Braking, Solar Infrastructure, and Second-Life Battery Storage.',
  authors: ['Abel T Sunil', 'Ajin Krishna J', 'Vishnu Narayanan K', 'Gokul KG'],
  affiliation: 'CODE GAVA · WEFO 2026 Hackathon · Challenge 2 — Resource Use and Circular Economy',
  statusNotice:
    'CONCEPTUAL ENGINEERING & SIMULATION PAPER — Presents a proposed framework and mathematical simulation study; the complete hardware system has not yet been built, field-tested, or commercially deployed.'
};

export const PAPER_SECTIONS: PaperSection[] = [
  {
    number: '1',
    title: 'Abstract',
    paragraphs: [
      'Electrifying public transit buses along hilly and monsoon-affected corridors such as those in Kerala introduces coupled challenges: steep uphill propulsion power spikes, constrained charging windows, seasonal solar variability, and battery degradation under high charge/discharge stress. Rather than treating wireless charging as a standalone novelty or deploying charging pads at every stop, BoardCharge investigates a route-aware systems integration framework.',
      'The proposed concept combines selective resonant inductive wireless charging during passenger boarding, an onboard supercapacitor-battery hybrid storage controller, downhill regenerative braking recovery, solar-roofed bus shelters, and screened second-life EV batteries for stationary buffering. A deterministic TypeScript simulation model is formulated to evaluate stop selection heuristics, monsoon sensitivity, and energy conservation without assuming unproven hardware performance.'
    ]
  },
  {
    number: '2',
    title: 'Keywords',
    paragraphs: [
      'Route-aware energy management; selective wireless power transfer; hybrid battery-supercapacitor storage; regenerative braking; monsoon solar modeling; second-life EV batteries; digital battery passport; circular economy; Kerala electric transit.'
    ]
  },
  {
    number: '3',
    title: 'Introduction',
    paragraphs: [
      'Public buses represent a high-utilization decarbonization lever, yet fixed-route transit in mountainous or heavy-rainfall regions faces steeper operating profiles than flat urban corridors. Conventional depot-only battery electric buses require oversized battery packs to survive worst-case uphill loads and weather uncertainty, increasing vehicle curb mass, capital cost, and raw mineral intensity.',
      'Wireless charging, supercapacitors, regenerative braking, photovoltaic canopies, and second-life stationary packs are all established technologies. The central research contribution of BoardCharge is their intelligent, route-specific coordination: determining which bus stops warrant wireless charging infrastructure, when charging should occur during passenger dwell intervals, and how energy flows should be partitioned across hybrid storage.'
    ]
  },
  {
    number: '4',
    title: 'Problem Statement',
    paragraphs: [
      'Deploying inductive chargers at every bus stop along a hilly corridor wastes capital and grid capacity—especially immediately before steep downhill segments where gravitational potential energy can partially replenish onboard storage. Conversely, relying solely on rooftop solar under heavy monsoon skies without stationary buffering or grid support creates energy deficits.',
      'The engineering problem is therefore to formulate an interpretable stop-prioritization and energy-management framework that balances passenger waiting time, boarding duration, road gradient, next-segment demand, solar availability, and downhill regeneration potential while honoring physical capacity, power, and conversion-loss boundaries.'
    ]
  },
  {
    number: '5',
    title: 'Existing Technology Background',
    paragraphs: [
      'Resonant inductive wireless power transfer (WPT) has been standardized for light-duty vehicles (e.g., SAE J2954) and investigated extensively for transit opportunity charging (Covic & Boys, 2013). Hybrid energy storage systems combining high-energy lithium batteries with high-power supercapacitors are well documented for smoothing transient traction and braking currents (Lukic et al., 2008).',
      'During conceptual screening, impractical alternatives were explicitly rejected. Radioisotope nuclear batteries provide insufficient continuous power density for heavy bus propulsion or bus-scale electrolysis while introducing severe safety and regulatory barriers. Atmospheric Tesla Tower-style power transmission lacks localized coupling efficiency and public corridor safety. Hydrogen fuel-cell buses—following the electricity -> electrolyzer -> hydrogen storage -> fuel cell -> motor pathway—are retained strictly as a qualitative comparison alternative rather than part of the BoardCharge architecture.'
    ]
  },
  {
    number: '6',
    title: 'Proposed System Architecture',
    paragraphs: [
      'BoardCharge coordinates two coupled energy chains. The stationary-to-vehicle chain flows from Solar Roof -> Power Conditioning -> Second-Life Battery Storage -> Wireless Charging Power Electronics -> Ground Transmission Coil -> Bus Receiving Coil -> Supercapacitor + Battery Energy Management.',
      'The regenerative chain flows from Downhill / Braking -> Electric Motor Generator -> Regenerative Energy -> Supercapacitor -> Main Battery when appropriate. The supercapacitor manages high-power, short-duration events and never replaces the main traction battery.'
    ],
    table: {
      caption: 'Table 1: Separation of Existing Technologies, Proposed Integration, and Simulation Assumptions',
      headers: ['Layer', 'Category', 'Role in BoardCharge'],
      rows: [
        ['Resonant Inductive WPT', 'Existing Technology', 'Localized power transfer across air gap during boarding'],
        ['Supercapacitor + Li-ion Pack', 'Existing Technology', 'Power-split between pulse transients and sustained range'],
        ['Second-Life Stationary Packs', 'Existing / Emerging', 'Screened stationary buffers beneath solar bus shelters'],
        ['Selective Stop Planner', 'Proposed Contribution', 'Heuristic multi-factor stop selection for hilly corridors'],
        ['15–25 cm Air Gap / ~90% Eff.', 'Illustrative Assumption', 'Adjustable simulation inputs, not universal specifications']
      ]
    }
  },
  {
    number: '7',
    title: 'Resonant Inductive Wireless Charging',
    paragraphs: [
      'In the proposed architecture, a flush-mounted ground transmission coil energizes only when an aligned bus occupies an enabled charging bay during passenger boarding. Magnetic coupling across an air gap induces AC power in the underbody receiving coil, which is rectified and regulated by onboard power electronics.',
      'An approximate 15–25 cm coil separation is modeled strictly as an initial illustrative design assumption; real clearance depends on chassis suspension travel, power level, coil geometry, shielding, and alignment tolerances. Similarly, an approximately 90% transfer efficiency scenario is modeled only as an adjustable upper-bound simulation target, distinct from verified field performance.'
    ]
  },
  {
    number: '8',
    title: 'Hybrid Battery-Supercapacitor Storage',
    paragraphs: [
      'Lithium-ion traction batteries excel at volumetric energy density for sustained inter-stop distance, whereas supercapacitors excel at high specific power and high cycle life during rapid bursts. Pairing them via a configurable Energy Management Controller (EMC) shields the main battery from steep C-rate spikes during short boarding wireless pulses, steep uphill accelerations, and high-power downhill braking.',
      'The controller enforces minimum and maximum State of Charge (SOC) limits, charge/discharge power ceilings, and round-trip conversion losses for both storage units.'
    ]
  },
  {
    number: '9',
    title: 'Smart Charging Stop Selection',
    paragraphs: [
      'The BoardCharge Intelligent Stop Planner scores each stop using six normalized parameters in [0, 1]: passenger waiting time (W), passenger crowd (P), uphill gradient demand (G), next-segment energy demand (D), solar availability (S), and downhill regeneration context (R).',
      'Stops immediately preceding steep downhill descents are penalized for charger installation because gravitational regeneration can replenish energy without stationary hardware. Conversely, stops with generous boarding dwell time preceding steep climbs receive High Priority classification.'
    ],
    equations: ['Priority Score = 100 * (0.20W + 0.15P + 0.20G + 0.25D + 0.10S + 0.10R)']
  },
  {
    number: '10',
    title: 'Monsoon Energy Management',
    paragraphs: [
      'Kerala’s southwest and northeast monsoons substantially alter solar irradiance and road conditions. Crucially, rainfall does not reduce photovoltaic output to zero; diffuse sky radiation continues to generate energy at reduced capacity.',
      'The simulation adopts configurable weather factors—100% reference under Sunny conditions, 55% under Cloudy skies, and 25% under Heavy Monsoon—explicitly labeled as simulation assumptions rather than measured Kerala telemetry. Rainy conditions also increase auxiliary wiper/defogger loads and alter boarding dwell durations, prompting the planner to rebalance reliance on stationary buffer reserves and high-priority stops.'
    ]
  },
  {
    number: '11',
    title: 'Downhill Regenerative Braking',
    paragraphs: [
      'As the bus descends hilly grades, the traction motor operates as a generator. While gravitational potential energy equals m * g * h, only a fraction can be recovered electrically due to rolling resistance, aerodynamic drag, drivetrain efficiency, maximum generator power limits, and storage SOC headroom.',
      'The supercapacitor absorbs rapid deceleration pulses first, routing overflow to the main battery only when within safe charging rates; any remaining mechanical braking energy is dissipated via friction brakes.'
    ],
    equations: [
      'Potential Energy = m * g * h',
      'E_recovered = (m * g * h * eta_recovery) / (3.6 * 10^6)'
    ]
  },
  {
    number: '12',
    title: 'Solar-Powered Charging Infrastructure',
    paragraphs: [
      'Bus shelter canopies host photovoltaic arrays coupled through MPPT power conditioning to stationary battery banks. Generating power locally reduces peak distribution feeder stress during rapid 150 kW wireless bus charging pulses, while grid interconnection provides backup reliability during extended monsoon periods.'
    ],
    equations: ['E_solar = P_solar * H_sun * PR * weather_factor']
  },
  {
    number: '13',
    title: 'Second-Life Battery Storage',
    paragraphs: [
      'Retired electric vehicle traction packs often retain 70–80% of initial capacity—insufficient for demanding mobile routes but potentially viable for stationary solar buffering. However, BoardCharge explicitly rejects assuming every used EV battery is safe for reuse.',
      'Second-life deployment requires rigorous State of Health (SoH) characterization, cell-imbalance testing, thermal history screening, electrical protection, and active Battery Management System (BMS) oversight. Packs exhibiting excessive internal resistance or imbalance must be routed directly to certified material recovery.'
    ]
  },
  {
    number: '14',
    title: 'Digital Battery Passport',
    paragraphs: [
      'Inspired by emerging traceability frameworks (e.g., EU Battery Regulation 2023/1542), each stationary second-life unit is paired with a Digital Battery Passport recording chemistry, original application, manufacturing date, capacity decay, cycle count, peak temperature history, inspection status, and end-of-life recycling queue.'
    ]
  },
  {
    number: '15',
    title: 'Mathematical Modelling',
    paragraphs: [
      'All corridor simulations enforce strict energy conservation and physical unit consistency across every discrete simulation tick.'
    ],
    equations: [
      'Total Mass = Empty Bus Mass + Passenger Count * Average Passenger Mass',
      'E_uphill = (m * g * h) / (3.6 * 10^6 * eta_drive)',
      'E_wireless = (P_received * t) / 3600   (with t <= available_dwell_time)',
      'SOC_battery = (Stored Battery Energy / Battery Capacity) * 100',
      'SOC_supercapacitor = (Stored Supercapacitor Energy / Supercapacitor Capacity) * 100',
      'E_final = E_initial + E_wireless + E_recovered - E_consumed - E_losses'
    ]
  },
  {
    number: '16',
    title: 'Simulation Methodology',
    paragraphs: [
      'The BoardCharge engine is implemented in modular TypeScript modules (energyModel.ts, solarModel.ts, wirelessChargingModel.ts, regenerativeBraking.ts, batteryModel.ts, supercapacitorModel.ts, energyController.ts, stopPlanner.ts, and validation.ts).',
      'Every journey step computes resistive forces, traction/auxiliary demand, regenerative potential, and wireless transfer constrained by boarding dwell time, followed by a real-time energy conservation residual check.'
    ]
  },
  {
    number: '17',
    title: 'Assumptions and Limitations',
    paragraphs: [
      'All numerical outputs generated by the application are simulated estimates rather than field measurements. The demonstration route uses illustrative placeholder parameters (editable in routeConfig.ts) rather than surveyed civil route telemetry.',
      'Heuristic stop weights (0.20, 0.15, 0.20, 0.25, 0.10, 0.10), weather solar factors (100%, 55%, 25%), coil air gap (15–25 cm), and efficiency sliders are initial engineering assumptions requiring laboratory and pilot-corridor validation.'
    ]
  },
  {
    number: '18',
    title: 'Circular Economy Considerations',
    paragraphs: [
      'By combining selective infrastructure placement (reducing redundant copper, ferrite, and power electronics across low-priority stops) with screened second-life EV batteries and Digital Battery Passports, BoardCharge targets resource efficiency across both vehicle and roadside infrastructure lifecycles.'
    ]
  },
  {
    number: '19',
    title: 'Technical Challenges',
    paragraphs: [
      'Key engineering challenges for future physical realization include: (1) protecting road-embedded coils from monsoon waterlogging, thermal cycling, and heavy axle loads; (2) achieving consistent lateral/longitudinal bus alignment during manual stops; (3) verifying electromagnetic compatibility (EMC) around passenger boarding zones; and (4) standardizing second-life pack safety diagnostics across heterogeneous EV chemistries.'
    ]
  },
  {
    number: '20',
    title: 'Future Scope',
    paragraphs: [
      'Future work includes integrating measured Kerala corridor GPS/elevation profiles and IMD solar irradiance datasets, performing hardware-in-the-loop (HIL) testing of the battery-supercapacitor energy management controller, and conducting bench-scale resonant inductive coil misalignment tests under wet surface conditions.'
    ]
  },
  {
    number: '21',
    title: 'Conclusion',
    paragraphs: [
      'BoardCharge demonstrates how existing clean-mobility technologies—resonant inductive charging, supercapacitors, regenerative braking, solar roofs, and second-life batteries—can be orchestrated into an intelligent, route-aware architecture tailored to Kerala’s hilly, monsoon-affected transit corridors. Rather than over-building chargers at every stop, selective stop prioritization and hybrid storage coordination offer a disciplined pathway toward resource-efficient electric public transport.'
    ]
  },
  {
    number: '22',
    title: 'References',
    paragraphs: [
      'All references listed below are verified public standards, institutional reports, and peer-reviewed publications. No synthetic DOIs, unverified experimental metrics, or fabricated citations are included.'
    ]
  }
];
