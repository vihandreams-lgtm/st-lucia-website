// src/admin/schemas.js
// The structure and field limits for every list in St. Lucia's Admin Studio.
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Kampala' }).format(new Date());

export const collections = {
  news: {
    label: 'News stories', singular: 'story', page: '/news', titleKey: 'title', dateKey: 'date', newestFirst: true,
    intro: 'Stories shown on the News & Events page. The newest story appears first.',
    fields: [
      { key: 'title', label: 'Headline', type: 'text', max: 90, required: true, help: 'Short and clear. Up to 90 characters.' },
      { key: 'category', label: 'Category', type: 'text', max: 24, suggestions: ['Academics', 'Sports', 'Leadership', 'School life', 'Clubs', 'Community'], help: 'Pick one or type your own.' },
      { key: 'date', label: 'Date of the story', type: 'date', required: true, default: today },
      { key: 'summary', label: 'Short summary', type: 'textarea', rows: 2, max: 200, help: 'One or two sentences shown on the story card.' },
      { key: 'body', label: 'The full story', type: 'textarea', rows: 9, max: 5000, help: 'Leave a blank line between paragraphs.' },
      { key: 'image', label: 'Photo', type: 'photo', altKey: 'imageAlt', aspect: '16/10' },
      { key: 'featured', label: 'Feature this story at the top of the page', type: 'toggle', default: false },
      { key: 'published', label: 'Show on the website', type: 'toggle', default: true },
    ],
  },

  events: {
    label: 'Events', singular: 'event', page: '/news', titleKey: 'title', dateKey: 'start', newestFirst: false,
    intro: 'Dates for parents: visitation days, sports galas, open days, and study tours.',
    fields: [
      { key: 'title', label: 'Event name', type: 'text', max: 80, required: true },
      { key: 'category', label: 'Category', type: 'text', max: 24, suggestions: ['Meeting', 'Sports', 'Open day', 'Celebration', 'Trip'] },
      { key: 'start', label: 'Starts', type: 'datetime', required: true },
      { key: 'end', label: 'Ends', type: 'datetime' },
      { key: 'location', label: 'Place', type: 'text', max: 80, help: 'For example: St. Lucia Courtyard or Vine Gardens' },
      { key: 'description', label: 'Short description', type: 'textarea', rows: 3, max: 220 },
      { key: 'published', label: 'Show on the website', type: 'toggle', default: true },
    ],
  },

  notices: {
    label: 'Notices', singular: 'notice', page: '/news', titleKey: 'text', dateKey: 'date', newestFirst: true,
    intro: 'Short messages pinned on the Notice Board. Mark one urgent to highlight it in bright orange.',
    fields: [
      { key: 'text', label: 'Notice', type: 'textarea', rows: 3, max: 260, required: true, help: 'One or two sentences.' },
      { key: 'date', label: 'Date', type: 'date', required: true, default: today },
      { key: 'urgent', label: 'Important (highlights in bright orange)', type: 'toggle', default: false },
      { key: 'published', label: 'Show on the website', type: 'toggle', default: true },
    ],
  },

  calendar: {
    label: 'Term calendar', singular: 'date', page: '/news', titleKey: 'label', dateKey: 'date', newestFirst: false,
    intro: 'Key dates of the term: opening, mid-term breaks, exams, and closing.',
    fields: [
      { key: 'label', label: 'What happens', type: 'text', max: 70, required: true, help: 'For example: Mid-term visitation & break' },
      { key: 'date', label: 'Date', type: 'date', required: true, default: today },
      { key: 'type', label: 'Kind of date', type: 'select', required: true, default: 'open', options: [['open', 'Opens or pupils return'], ['close', 'Closes'], ['break', 'Break'], ['exam', 'Exams'], ['holiday', 'Holiday']] },
      { key: 'published', label: 'Show on the website', type: 'toggle', default: true },
    ],
  },

  pleResults: {
    label: 'P.L.E. Results', singular: 'exam year', page: '/academics', titleKey: 'title', dateKey: 'year', newestFirst: true,
    intro: 'Add any P.L.E. year (2020, 2024, 2025, 2026...). New years appear automatically in the slideshow and search.',
    fields: [
      { key: 'year', label: 'Exam year (e.g. 2020, 2024, 2025)', type: 'text', max: 10, required: true },
      { key: 'chapterTag', label: 'Chapter tag', type: 'text', max: 60, help: 'For example: Chapter Three · 2025 P.L.E.' },
      { key: 'title', label: 'Headline for this year', type: 'text', max: 90, required: true },
      { key: 'story', label: 'Year story / summary', type: 'textarea', rows: 3, max: 450, required: true },
      { key: 'totalCandidates', label: 'Total candidates who sat (e.g. 13 or 22)', type: 'text', max: 10 },
      { key: 'firstGrades', label: 'Total First Grades (e.g. 7 or 19)', type: 'text', max: 10 },
      { key: 'bestAggregate', label: 'Best aggregate (e.g. 7)', type: 'text', max: 10 },
      { key: 'photo', label: 'Cohort photo', type: 'photo', aspect: '16/10' },
      { key: 'resultsText', label: 'Candidate list (one pupil per line)', type: 'textarea', rows: 10, max: 10000, help: 'Format: Full Name | Aggregates | Division (e.g. Bukenya Georgewilliam | 7 | Div 1)' },
      { key: 'published', label: 'Show on the website', type: 'toggle', default: true },
    ],
  },

  pioneers: {
    label: 'Pioneers & Alumni', singular: 'former pupil', page: '/academics', titleKey: 'name', dateKey: 'cohort', newestFirst: true,
    intro: 'Sync pupils automatically from P.L.E. Results, then add each pupil’s secondary school, O-Level result, and short story.',
    fields: [
      { key: 'name', label: 'Pupil full name', type: 'text', max: 80, required: true },
      { key: 'cohort', label: 'Class / Cohort', type: 'text', max: 40, required: true, suggestions: ['2020 Pioneer Class', '2021 Cohort', '2022 Cohort', '2023 Cohort', '2024 P.L.E. Class', '2025 P.L.E. Class'] },
      { key: 'aggregate', label: 'P.L.E. Score (short form)', type: 'text', max: 30, required: true, help: 'Keep short, e.g. 7 Agg. (Div 1)' },
      { key: 'secondarySchool', label: 'Secondary school joined', type: 'text', max: 80, help: 'For example: Mityana Secondary School' },
      { key: 'olevelPerformance', label: 'O-Level result / status', type: 'text', max: 60, help: 'For example: Div 1 (15 Agg.) or Senior Three' },
      { key: 'story', label: 'Short story', type: 'textarea', rows: 4, max: 600 },
      { key: 'photo', label: 'Pupil photo (optional — initials shown if empty)', type: 'photo', aspect: '1/1' },
      { key: 'featured', label: 'Feature in the top 3 cards on the PLE & Pioneers page', type: 'toggle', default: false },
      { key: 'published', label: 'Show on the website', type: 'toggle', default: true },
    ],
  },

  gallery: {
    label: 'Photo Gallery', singular: 'photo', page: '/gallery', titleKey: 'title', dateKey: 'date', newestFirst: true,
    intro: 'Upload campus, study tour, hospital outreach, and sports photos. Photos automatically organize into album tabs.',
    fields: [
      { key: 'title', label: 'Photo title', type: 'text', max: 90, required: true },
      { key: 'category', label: 'Album category', type: 'text', max: 30, required: true, suggestions: ['Campus & Facilities', 'Study Tours', 'Hospital Outreach', 'Events & Trophies'] },
      { key: 'date', label: 'Year or date', type: 'text', max: 20, default: '2025' },
      { key: 'location', label: 'Where it was taken', type: 'text', max: 60, help: 'For example: Wabigalo Campus / Entebbe / Vine Gardens' },
      { key: 'caption', label: 'Short caption', type: 'textarea', rows: 2, max: 220 },
      { key: 'image', label: 'Photograph', type: 'photo', altKey: 'imageAlt', aspect: '16/10', required: true },
      { key: 'featured', label: 'Wide highlight card on Gallery page', type: 'toggle', default: false },
      { key: 'published', label: 'Show on the website', type: 'toggle', default: true },
    ],
  },
};