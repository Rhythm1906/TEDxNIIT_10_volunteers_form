export const contactNumbers = {
  primary: import.meta.env.VITE_CONTACT_PRIMARY || '+91 90000 00000',
  secondary: import.meta.env.VITE_CONTACT_SECONDARY || '+91 99999 99999',
};

export const teamInfo = [
  {
    id: 'capture',
    label: 'Capture Team',
    summary: 'Photographs, short-form video, and the visual memory of the event.',
    details:
      'Capture team members document rehearsals, backstage moments, speaker highlights, and the event atmosphere so TEDxNIIT has a strong visual story.',
  },
  {
    id: 'tech',
    label: 'Tech Team',
    summary: 'Slides, sound, stage cues, live streaming, and smooth show control.',
    details:
      'Tech keeps the microphones, projectors, timers, cue stacks, and on-stage transitions working without friction during the event.',
  },
  {
    id: 'design',
    label: 'Design Team',
    summary: 'Posters, branding, stage visuals, and event identity assets.',
    details:
      'Design turns the TEDxNIIT theme into visual assets for social media, signage, stage backdrops, and all branded communication.',
  },
  {
    id: 'operations',
    label: 'Operations Team',
    summary: 'Guest handling, volunteer coordination, logistics, and timelines.',
    details:
      'Operations is the backbone of the event, making sure every speaker, guest, and volunteer reaches the right place at the right time.',
  },
  {
    id: 'experience',
    label: 'Experience Team',
    summary: 'Hospitality, attendee flow, and the first impression for guests.',
    details:
      'Experience manages registration, seating guidance, refreshments, and on-ground support so guests feel welcomed and comfortable.',
  },
];

export const tedxHighlights = [
  'Curated talks by speakers with ideas worth spreading',
  'Live performances, visual storytelling, and immersive stage design',
  'Student volunteers working across production, hospitality, design, and media',
  'A high-energy event focused on ideas, community, and execution',
];
