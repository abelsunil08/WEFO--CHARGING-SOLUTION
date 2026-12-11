export interface ResearchReference {
  id: string;
  authorsOrOrg: string;
  year: string;
  title: string;
  publication: string;
  url: string;
  category:
    | 'Wireless Power Transfer'
    | 'Hybrid Storage & EV'
    | 'Regenerative Braking'
    | 'Circular Economy & Second-Life'
    | 'Hydrogen & Context';
}

export const VERIFIED_REFERENCES: ResearchReference[] = [
  {
    id: 'REF-01',
    authorsOrOrg: 'SAE International',
    year: '2020',
    title: 'SAE J2954: Wireless Power Transfer for Light-Duty Plug-in/Electric Vehicles and Alignment Methodology',
    publication: 'SAE International Standard',
    url: 'https://www.sae.org/standards/content/j2954_202010/',
    category: 'Wireless Power Transfer'
  },
  {
    id: 'REF-02',
    authorsOrOrg: 'International Energy Agency (IEA)',
    year: '2024',
    title: 'Global EV Outlook 2024 — Electric Buses, Charging Infrastructure, and Battery Demand',
    publication: 'IEA Publications, Paris',
    url: 'https://www.iea.org/reports/global-ev-outlook-2024',
    category: 'Hybrid Storage & EV'
  },
  {
    id: 'REF-03',
    authorsOrOrg: 'International Energy Agency (IEA)',
    year: '2023',
    title: 'The Future of Hydrogen & Global Hydrogen Review',
    publication: 'IEA Publications, Paris',
    url: 'https://www.iea.org/reports/global-hydrogen-review-2023',
    category: 'Hydrogen & Context'
  },
  {
    id: 'REF-04',
    authorsOrOrg: 'U.S. Department of Energy (DOE) — Alternative Fuels Data Center',
    year: '2024',
    title: 'Fuel Cell Electric Vehicles and Hydrogen Production Pathways',
    publication: 'U.S. DOE / NREL',
    url: 'https://afdc.energy.gov/vehicles/fuel-cell',
    category: 'Hydrogen & Context'
  },
  {
    id: 'REF-05',
    authorsOrOrg: 'National Renewable Energy Laboratory (NREL)',
    year: '2021',
    title: 'PVWatts & Solar Photovoltaic System Performance Modeling Principles',
    publication: 'NREL Technical Documentation',
    url: 'https://pvwatts.nrel.gov/',
    category: 'Circular Economy & Second-Life'
  },
  {
    id: 'REF-06',
    authorsOrOrg: 'European Union (Official Journal)',
    year: '2023',
    title: 'Regulation (EU) 2023/1542 concerning batteries and waste batteries (Battery Passport Framework)',
    publication: 'Official Journal of the European Union',
    url: 'https://eur-lex.europa.eu/eli/reg/2023/1542/oj',
    category: 'Circular Economy & Second-Life'
  },
  {
    id: 'REF-07',
    authorsOrOrg: 'Covic, G. A., & Boys, J. T.',
    year: '2013',
    title: 'Modern Trends in Inductive Power Transfer for Transportation Applications',
    publication: 'IEEE Journal of Emerging and Selected Topics in Power Electronics, 1(1), 28–41',
    url: 'https://ieeexplore.ieee.org/document/6515137',
    category: 'Wireless Power Transfer'
  },
  {
    id: 'REF-08',
    authorsOrOrg: 'Lukic, S. M., Cao, J., Bansal, R. C., Rodriguez, F., & Emadi, A.',
    year: '2008',
    title: 'Energy Storage Systems for Automotive Applications',
    publication: 'IEEE Transactions on Industrial Electronics, 55(6), 2258–2267',
    url: 'https://ieeexplore.ieee.org/document/4484145',
    category: 'Hybrid Storage & EV'
  }
];
