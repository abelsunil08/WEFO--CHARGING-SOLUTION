export interface TeamMember {
  name: string;
  initials: string;
  focusArea: string;
}

export interface TeamLinksConfig {
  teamEmail: string;
  githubUrl: string;
  socialLinks: string;
  presentationUrl: string;
}

export const TEAM_MEMBERS: TeamMember[] = [
  {
    name: 'Abel T Sunil',
    initials: 'AS',
    focusArea: 'Systems Architecture & Simulation Engine'
  },
  {
    name: 'Ajin Krishna J',
    initials: 'AK',
    focusArea: 'Wireless Power Transfer & Energy Modelling'
  },
  {
    name: 'Vishnu Narayanan K',
    initials: 'VN',
    focusArea: '3D Environment, UI/UX & Interactive Controls'
  },
  {
    name: 'Gokul KG',
    initials: 'GK',
    focusArea: 'Circular Battery Passport & Research Integration'
  }
];

export const TEAM_LINKS_CONFIG: TeamLinksConfig = {
  teamEmail: 'Coming Soon',
  githubUrl: 'Coming Soon',
  socialLinks: 'Coming Soon',
  presentationUrl: 'Coming Soon'
};
