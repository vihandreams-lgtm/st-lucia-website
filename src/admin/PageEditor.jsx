// src/admin/PageEditor.jsx
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import {
  Check, AlertCircle, RotateCcw, ExternalLink, Plus, Trash2,
  ArrowUp, ArrowDown, Home, Info, GraduationCap, Sparkles, Phone, Trophy
} from 'lucide-react';
import { db } from '../firebase';
import { deepMerge } from '../lib/content';
import { pageDefaults } from '../lib/pageDefaults';
import { cdn } from '../lib/cloudinary';
import PhotoUploader from './PhotoUploader';

const lab = 'mb-1.5 flex items-baseline justify-between gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4A5D52]';
const inp = 'w-full min-w-0 max-w-full box-border rounded-xl border border-black/15 bg-[#E6ECE7] px-3.5 py-3 text-base text-[#142119] outline-none transition focus:border-brand-green focus:bg-white focus:ring-4 focus:ring-emerald-100';
const subInp = 'w-full min-w-0 max-w-full box-border rounded-xl border border-black/15 bg-[#F8FAF8] px-3.5 py-3 text-base text-[#142119] outline-none transition focus:border-brand-green focus:bg-white focus:ring-4 focus:ring-emerald-100';

const tabs = [
  { key: 'home', label: 'Home', path: '/', icon: Home },
  { key: 'about', label: 'About Us', path: '/about', icon: Info },
  { key: 'ple', label: 'PLE & Pioneers', path: '/academics', icon: Trophy },
  { key: 'admissions', label: 'Admissions', path: '/admissions', icon: GraduationCap },
  { key: 'studentLife', label: 'Student Life', path: '/student-life', icon: Sparkles },
  { key: 'contact', label: 'Contact', path: '/contact', icon: Phone },
];

const sections = {
  home: [
    {
      title: 'Top banner (Hero)',
      fields: [
        { key: 'badge', label: 'Yellow badge wording', type: 'text', max: 50 },
        { key: 'words', label: 'Rotating words (comma-separated)', type: 'text', max: 140, help: 'e.g. potential, confidence, creativity, curiosity, character, leadership' },
        { key: 'heroText', label: 'Intro paragraph', type: 'textarea', rows: 3, max: 320 },
        { key: 'heroHighlights', label: 'Three check highlights (one per line)', type: 'textarea', rows: 3, max: 160 },
        { key: 'heroBgPhoto', label: 'Hero background photo — School Block (Landscape 16:9)', type: 'photo', aspect: '16/9' },
      ],
    },
    {
      title: 'Welcome & middle photo band',
      fields: [
        { key: 'welcomeTitle', label: 'Welcome big heading', type: 'textarea', rows: 2, max: 160 },
        { key: 'welcomeP1', label: 'Welcome paragraph 1', type: 'textarea', rows: 3, max: 360 },
        { key: 'welcomeP2', label: 'Welcome paragraph 2', type: 'textarea', rows: 3, max: 360 },
        { key: 'bandQuote', label: 'Quote over the full-width photo', type: 'text', max: 140 },
        { key: 'bandPhoto', label: 'Full-width middle banner photo (16:9)', type: 'photo', aspect: '16/9' },
      ],
    },
    {
      title: 'P.L.E. Results & Pioneers Spotlight (Home)',
      text: 'Controls the entire P.L.E. & Pioneers section shown on the Home page, including both the 2024 Honor Roll and 2020 Pioneers lists.',
      fields: [
        { key: 'pleEyebrow', label: 'Small orange eyebrow text', type: 'text', max: 60 },
        { key: 'pleHeading', label: 'Section heading (use & to style the second part in green italic)', type: 'text', max: 90 },
        { key: 'pleSummary', label: 'Summary paragraph', type: 'textarea', rows: 4, max: 450 },
        { key: 'pleButtonText', label: 'Green button wording', type: 'text', max: 50 },
        {
          key: 'pleStats', label: 'Four highlight boxes', type: 'list', singular: 'stat box',
          blank: { label: '', value: '' },
          itemFields: [
            { key: 'label', label: 'Label (e.g. UNEB Centre No.)', type: 'text', max: 35 },
            { key: 'value', label: 'Value (e.g. 670212 or 7 Agg.)', type: 'text', max: 20 },
          ],
        },
        { key: 'pleTab1Label', label: 'First tab label', type: 'text', max: 30 },
        { key: 'pleTab1Badge', label: 'First tab orange pill', type: 'text', max: 25 },
        {
          key: 'pleResults2024', label: '2024 Honor Roll pupils', type: 'list', singular: 'pupil',
          blank: { name: '', year: '2024', division: 'Div 1', aggregate: '' },
          itemFields: [
            { key: 'name', label: 'Pupil full name', type: 'text', max: 60 },
            { key: 'year', label: 'Exam year (e.g. 2024)', type: 'text', max: 10 },
            { key: 'division', label: 'Division (e.g. Div 1)', type: 'text', max: 20 },
            { key: 'aggregate', label: 'Aggregates (e.g. 7)', type: 'text', max: 10 },
          ],
        },
        { key: 'pleTab2Label', label: 'Second tab label (e.g. 2020 Pioneers)', type: 'text', max: 30 },
        { key: 'pleTab2Badge', label: 'Second tab orange pill (e.g. 7/13 Div 1)', type: 'text', max: 25 },
        {
          key: 'pleResults2020', label: '2020 Pioneers Honor Roll pupils', type: 'list', singular: 'pioneer pupil',
          blank: { name: '', year: '2020', division: 'Div 1', aggregate: '' },
          itemFields: [
            { key: 'name', label: 'Pupil full name', type: 'text', max: 60 },
            { key: 'year', label: 'Exam year (e.g. 2020)', type: 'text', max: 10 },
            { key: 'division', label: 'Division (e.g. Div 1)', type: 'text', max: 20 },
            { key: 'aggregate', label: 'Aggregates (e.g. 7)', type: 'text', max: 10 },
          ],
        },
        { key: 'pleFooterNote', label: 'Bottom note inside the Honor Roll card', type: 'text', max: 120 },
      ],
    },
    {
      title: 'What makes the school different (Pillars)',
      fields: [
        { key: 'pillarsHeading', label: 'Section heading', type: 'text', max: 100 },
        {
          key: 'pillars', label: 'Pillars', type: 'list', singular: 'pillar',
          blank: { title: '', text: '' },
          itemFields: [
            { key: 'title', label: 'Title', type: 'text', max: 50 },
            { key: 'text', label: 'Description', type: 'textarea', rows: 2, max: 240 },
          ],
        },
      ],
    },
    {
      title: 'Message from the Director',
      fields: [
        { key: 'directorHeading', label: 'Section heading', type: 'text', max: 70 },
        { key: 'directorQuote', label: 'Director’s quote', type: 'textarea', rows: 3, max: 360 },
        { key: 'directorPhoto', label: 'Director’s photo (Portrait 3:4)', type: 'photo', aspect: '3/4' },
      ],
    },
    {
      title: 'Learning & campus spaces',
      fields: [
        { key: 'spacesHeading', label: 'Section heading', type: 'text', max: 100 },
        {
          key: 'spaces', label: 'Spaces', type: 'list', singular: 'space',
          blank: { title: '', text: '', photo: '' },
          itemFields: [
            { key: 'title', label: 'Space name', type: 'text', max: 40 },
            { key: 'text', label: 'Description', type: 'textarea', rows: 2, max: 220 },
            { key: 'photo', label: 'Photo (Landscape 4:3)', type: 'photo', aspect: '4/3' },
          ],
        },
      ],
    },
    {
      title: 'Bottom call to action',
      fields: [
        { key: 'ctaTitle', label: 'Heading', type: 'text', max: 100 },
        { key: 'ctaText', label: 'Subtitle', type: 'text', max: 160 },
        { key: 'ctaPhoto', label: 'Bottom banner background photo (16:9)', type: 'photo', aspect: '16/9' },
      ],
    },
  ],

  about: [
    {
      title: 'Top banner (Hero) & At-a-glance facts',
      fields: [
        { key: 'heroText', label: 'Top intro paragraph', type: 'textarea', rows: 3, max: 300 },
        { key: 'heroPhoto', label: 'Hero background photo (Landscape 16:9)', type: 'photo', aspect: '16/9' },
        { key: 'sectionsText', label: 'Sections summary', type: 'text', max: 60 },
        { key: 'levelsText', label: 'School levels', type: 'text', max: 60 },
      ],
    },
    {
      title: 'Background & story (with 2 photos)',
      fields: [
        { key: 'welcomePhoto', label: 'Main story photo (below Est. 2013 badge)', type: 'photo', aspect: '4/5' },
        { key: 'storySmallPhoto', label: 'Smaller overlapping square photo', type: 'photo', aspect: '1/1' },
        { key: 'welcomeTitle', label: 'Welcome heading', type: 'text', max: 90 },
        { key: 'welcomeP1', label: 'Paragraph 1', type: 'textarea', rows: 3, max: 360 },
        { key: 'welcomeP2', label: 'Paragraph 2', type: 'textarea', rows: 3, max: 380 },
        { key: 'welcomeStory', label: 'Our story / history (optional)', type: 'textarea', rows: 3, max: 600 },
      ],
    },
    {
      title: 'Mission, Vision & Motto (with backgrounds)',
      text: 'The school motto wording itself is edited in School details.',
      fields: [
        { key: 'mission', label: 'Mission statement', type: 'textarea', rows: 3, max: 360 },
        { key: 'vision', label: 'Vision statement', type: 'textarea', rows: 3, max: 360 },
        { key: 'visionPhoto', label: 'Background photo behind Our Vision (16:9)', type: 'photo', aspect: '16/9' },
        { key: 'mottoText', label: 'Motto explanation', type: 'textarea', rows: 3, max: 360 },
        { key: 'mottoPhoto', label: 'Full-width background photo behind Our Motto (16:9)', type: 'photo', aspect: '16/9' },
      ],
    },
    {
      title: 'Seven commitments / Objectives (with photo for each)',
      text: 'Change the title, wording, and photo for every single objective (01–07).',
      fields: [
        {
          key: 'objectives', label: 'School objectives', type: 'list', singular: 'objective',
          blank: { title: '', text: '', photo: '' },
          itemFields: [
            { key: 'title', label: 'Objective title', type: 'text', max: 70 },
            { key: 'text', label: 'Description', type: 'textarea', rows: 2, max: 300 },
            { key: 'photo', label: 'Objective photo (16:10)', type: 'photo', aspect: '16/10' },
          ],
        },
      ],
    },
    {
      title: 'School values (with background)',
      fields: [
        { key: 'valuesPhoto', label: 'Background photo behind Core Values (16:9)', type: 'photo', aspect: '16/9' },
        {
          key: 'values', label: 'Values', type: 'list', singular: 'value',
          blank: { title: '', text: '' },
          itemFields: [
            { key: 'title', label: 'Value name', type: 'text', max: 35 },
            { key: 'text', label: 'Meaning', type: 'textarea', rows: 2, max: 180 },
          ],
        },
      ],
    },
    {
      title: 'Messages from our leaders',
      fields: [
        {
          key: 'leaders', label: 'Leaders', type: 'list', singular: 'leader',
          blank: { role: '', name: '', photo: '', message: '' },
          itemFields: [
            { key: 'role', label: 'Role (e.g. Director, Head Teacher)', type: 'text', max: 40 },
            { key: 'name', label: 'Full name', type: 'text', max: 60 },
            { key: 'photo', label: 'Portrait photo (optional — initials shown if empty)', type: 'photo', aspect: '3/4' },
            { key: 'message', label: 'Message', type: 'textarea', rows: 3, max: 600 },
          ],
        },
      ],
    },
    {
      title: 'Our teachers (all categories)',
      fields: [
        {
          key: 'teachers', label: 'Teacher categories', type: 'list', singular: 'teacher category',
          blank: { key: 'class', tab: '', photo: '', what: '', how: '', why: '' },
          itemFields: [
            { key: 'tab', label: 'Category name (e.g. Nursery, Primary, Co-Curricular)', type: 'text', max: 30 },
            { key: 'key', label: 'Icon style', type: 'select', options: [['kg', 'Early years / Nursery'], ['class', 'Classroom / Primary'], ['co', 'Sports & Co-Curricular']] },
            { key: 'photo', label: 'Team photo (16:9)', type: 'photo', aspect: '16/9' },
            { key: 'what', label: 'What they do', type: 'textarea', rows: 2, max: 280 },
            { key: 'how', label: 'How they do it', type: 'textarea', rows: 2, max: 280 },
            { key: 'why', label: 'Why it matters', type: 'textarea', rows: 2, max: 280 },
          ],
        },
      ],
    },
    {
      title: 'Bottom call to action',
      fields: [
        { key: 'ctaTitle', label: 'Heading', type: 'text', max: 90 },
        { key: 'ctaText', label: 'Subtitle', type: 'text', max: 160 },
        { key: 'ctaPhoto', label: 'Bottom banner background photo (16:9)', type: 'photo', aspect: '16/9' },
      ],
    },
  ],

  ple: [
    {
      title: 'Top banner (Hero)',
      fields: [
        { key: 'heroText', label: 'Top intro paragraph', type: 'textarea', rows: 3, max: 320 },
        { key: 'heroPhoto', label: 'Hero background photo (Landscape 16:9)', type: 'photo', aspect: '16/9' },
      ],
    },
    {
      title: 'Which Pioneer Cohort shows in the top 3 cards',
      text: 'Choose which year’s class shows first on the 3 main cards. These 3 cards will only show pupils from this selected cohort (never mixed years!). All other cohorts remain organized in their own tabs.',
      fields: [
        {
          key: 'featuredCohort',
          label: 'Class to feature in top 3 cards',
          type: 'text',
          max: 40,
          help: 'Type the exact cohort name, e.g. "2020 Pioneer Class" or "2024 P.L.E. Class".',
        },
        { key: 'pioneersHeading', label: 'Section heading', type: 'text', max: 90 },
        { key: 'pioneersSubText', label: 'Subtitle text', type: 'textarea', rows: 2, max: 220 },
      ],
    },
    {
      title: 'Bottom call to action',
      fields: [
        { key: 'ctaTitle', label: 'Heading', type: 'text', max: 90 },
        { key: 'ctaText', label: 'Subtitle', type: 'text', max: 180 },
        { key: 'ctaPhoto', label: 'Bottom call-to-action background photo (16:9)', type: 'photo', aspect: '16/9' },
      ],
    },
  ],

  admissions: [
    {
      title: 'Top banner & How to apply',
      fields: [
        { key: 'heroText', label: 'Intro paragraph', type: 'textarea', rows: 3, max: 300 },
        { key: 'heroPhoto', label: 'Hero background photo (Landscape 16:9)', type: 'photo', aspect: '16/9' },
        {
          key: 'steps', label: 'Application steps', type: 'list', singular: 'step',
          blank: { title: '', text: '' },
          itemFields: [
            { key: 'title', label: 'Step title', type: 'text', max: 40 },
            { key: 'text', label: 'Step description', type: 'textarea', rows: 2, max: 180 },
          ],
        },
      ],
    },
    {
      title: 'What to bring (Requirements)',
      text: 'Write one item per line.',
      fields: [
        { key: 'nurseryTitle', label: 'First tab label', type: 'text', max: 30 },
        { key: 'nurseryRequirements', label: 'First tab checklist', type: 'textarea', rows: 6, max: 1000 },
        { key: 'primaryTitle', label: 'Second tab label', type: 'text', max: 30 },
        { key: 'primaryRequirements', label: 'Second tab checklist', type: 'textarea', rows: 6, max: 1000 },
        { key: 'boardersRequirements', label: 'Boarders Checklist (one item per line)', type: 'textarea', rows: 7, max: 1400 },
      ],
    },
    {
      title: 'Fees structure (UGX)',
      text: 'Leave amount blank to show “Ask admissions”.',
      fields: [
        {
          key: 'dayFees', label: 'Day section fees', type: 'list', singular: 'day fee row',
          blank: { label: '', amount: '' },
          itemFields: [
            { key: 'label', label: 'Class / level', type: 'text', max: 60 },
            { key: 'amount', label: 'Amount in UGX (numbers only, or blank)', type: 'number' },
          ],
        },
        {
          key: 'boardingFees', label: 'Boarding section fees', type: 'list', singular: 'boarding fee row',
          blank: { label: '', amount: '' },
          itemFields: [
            { key: 'label', label: 'Class / level', type: 'text', max: 60 },
            { key: 'amount', label: 'Amount in UGX (numbers only, or blank)', type: 'number' },
          ],
        },
        { key: 'feeNote', label: 'Note under the fees table', type: 'textarea', rows: 2, max: 280 },
      ],
    },
    {
      title: 'Classes in the online application form',
      fields: [
        { key: 'nurseryClasses', label: 'Nursery classes (comma-separated)', type: 'text', max: 140 },
        { key: 'primaryClasses', label: 'Primary classes (comma-separated)', type: 'text', max: 140 },
      ],
    },
  ],

  studentLife: [
    {
      title: 'Top banner (Hero)',
      fields: [
        { key: 'heroText', label: 'Intro paragraph', type: 'textarea', rows: 2, max: 260 },
        { key: 'heroPhoto', label: 'Hero background photo (Landscape 16:9)', type: 'photo', aspect: '16/9' },
      ],
    },
    {
      title: 'Featured activity rows (unlimited slideshow photos)',
      text: 'Add as many photos as you like to any row (Football, Netball, Study Tours, Swimming, etc.).',
      fields: [
        {
          key: 'features', label: 'Featured activities', type: 'list', singular: 'activity row',
          blank: { id: 'activity', title: '', text: '', tags: '', photos: [] },
          itemFields: [
            { key: 'title', label: 'Activity title', type: 'text', max: 50 },
            { key: 'text', label: 'Description', type: 'textarea', rows: 3, max: 340 },
            { key: 'tags', label: 'Tags (comma-separated)', type: 'text', max: 120 },
            { key: 'photos', label: 'Slideshow photos (add as many as you want)', type: 'photos', aspect: '16/10' },
          ],
        },
      ],
    },
    {
      title: 'More ways to shine (activity cards — unlimited photos)',
      fields: [
        {
          key: 'cards', label: 'Activity cards', type: 'list', singular: 'activity card',
          blank: { id: 'card', title: '', text: '', tags: '', photos: [] },
          itemFields: [
            { key: 'title', label: 'Card title', type: 'text', max: 40 },
            { key: 'text', label: 'Description', type: 'textarea', rows: 2, max: 220 },
            { key: 'tags', label: 'Tags (comma-separated)', type: 'text', max: 80 },
            { key: 'photos', label: 'Card slideshow photos', type: 'photos', aspect: '16/10' },
          ],
        },
      ],
    },
    {
      title: 'School uniform & Sportswear (unlimited photos)',
      fields: [
        { key: 'uniformOfficialText', label: 'Official uniform description', type: 'textarea', rows: 2, max: 280 },
        { key: 'uniformOfficialPrice', label: 'Official uniform price line', type: 'text', max: 120 },
        { key: 'uniformOfficialPhotos', label: 'Official uniform photos', type: 'photos', aspect: '16/10' },
        { key: 'uniformBoysText', label: 'Boys sportswear description', type: 'textarea', rows: 2, max: 240 },
        { key: 'uniformBoysPhotos', label: 'Boys sportswear photos', type: 'photos', aspect: '16/10' },
        { key: 'uniformGirlsText', label: 'Girls sportswear description', type: 'textarea', rows: 2, max: 240 },
        { key: 'uniformGirlsPhotos', label: 'Girls sportswear photos', type: 'photos', aspect: '16/10' },
        { key: 'uniformSportswearPrice', label: 'Sportswear price line', type: 'text', max: 80 },
      ],
    },
    {
      title: 'Bottom call to action',
      fields: [
        { key: 'ctaTitle', label: 'Heading', type: 'text', max: 90 },
        { key: 'ctaText', label: 'Subtitle', type: 'text', max: 160 },
      ],
    },
  ],

  contact: [
    {
      title: 'Top banner, Topics & Directions',
      fields: [
        { key: 'heroText', label: 'Intro paragraph', type: 'textarea', rows: 3, max: 260 },
        { key: 'heroPhoto', label: 'Hero background photo (Landscape 16:9)', type: 'photo', aspect: '16/9' },
        { key: 'topics', label: 'Message form topics (comma-separated)', type: 'text', max: 160 },
        { key: 'landmarks', label: 'Landmarks / directions tip (optional)', type: 'textarea', rows: 2, max: 220 },
      ],
    },
    {
      title: 'Quick answers (FAQs)',
      fields: [
        {
          key: 'faqs', label: 'Questions & answers', type: 'list', singular: 'question',
          blank: { q: '', a: '' },
          itemFields: [
            { key: 'q', label: 'Question', type: 'text', max: 120 },
            { key: 'a', label: 'Answer', type: 'textarea', rows: 2, max: 400 },
          ],
        },
      ],
    },
    {
      title: 'Bottom call to action',
      fields: [
        { key: 'ctaTitle', label: 'Heading', type: 'text', max: 90 },
        { key: 'ctaText', label: 'Subtitle', type: 'text', max: 160 },
      ],
    },
  ],
};

// Automatically keeps old photo1/photo2/photo values when opening Student Life in Admin
const toPhotos = (arr, ...legacy) => {
  if (Array.isArray(arr) && arr.length) return arr.filter(Boolean);
  return legacy.filter(Boolean);
};

function normalizePageData(tabKey, raw) {
  const merged = deepMerge(pageDefaults[tabKey], raw || undefined);
  const cleanDoc = {};
  Object.keys(pageDefaults[tabKey]).forEach((k) => { cleanDoc[k] = merged[k]; });

  if (tabKey === 'admissions' && Array.isArray(cleanDoc.boardersRequirements)) {
    cleanDoc.boardersRequirements = cleanDoc.boardersRequirements.join('\n');
  }

  if (tabKey === 'studentLife' && raw) {
    if (Array.isArray(raw.features)) {
      cleanDoc.features = raw.features.map((item) => ({
        id: item.id || `activity-${Date.now()}`,
        title: item.title || '',
        text: item.text || '',
        tags: item.tags || '',
        photos: toPhotos(item.photos, item.photo1, item.photo2),
      }));
    }
    if (Array.isArray(raw.cards)) {
      cleanDoc.cards = raw.cards.map((item) => ({
        id: item.id || `card-${Date.now()}`,
        title: item.title || '',
        text: item.text || '',
        tags: item.tags || '',
        photos: toPhotos(item.photos, item.photo),
      }));
    }
    cleanDoc.uniformOfficialPhotos = toPhotos(raw.uniformOfficialPhotos, raw.uniformOfficialPhoto1, raw.uniformOfficialPhoto2);
    cleanDoc.uniformBoysPhotos = toPhotos(raw.uniformBoysPhotos, raw.uniformBoysPhoto1, raw.uniformBoysPhoto2);
    cleanDoc.uniformGirlsPhotos = toPhotos(raw.uniformGirlsPhotos, raw.uniformGirlsPhoto1, raw.uniformGirlsPhoto2);
  }
  return cleanDoc;
}

// Unlimited multi-photo uploader for slideshows (reorder + remove + keep adding)
function MultiPhotoField({ label, value, onChange, aspect = '16/10' }) {
  const list = Array.isArray(value) ? value.filter(Boolean) : [];
  const addPhoto = (url) => { if (url) onChange([...list, url]); };
  const remove = (idx) => onChange(list.filter((_, i) => i !== idx));
  const move = (idx, dir) => {
    const j = idx + dir;
    if (j < 0 || j >= list.length) return;
    const copy = [...list];
    [copy[idx], copy[j]] = [copy[j], copy[idx]];
    onChange(copy);
  };

  return (
    <div className="min-w-0 w-full space-y-3 rounded-xl border border-black/15 bg-[#F8FAF8] p-3.5 sm:p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4A5D52]">{label}</span>
        <span className="rounded-full bg-[#D6E7DC] px-2.5 py-0.5 text-[11px] font-bold text-brand-green">{list.length} photo{list.length === 1 ? '' : 's'}</span>
      </div>

      {list.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {list.map((url, idx) => (
            <div key={`${url}-${idx}`} className="overflow-hidden rounded-xl border border-black/15 bg-white shadow-xs">
              <div style={{ aspectRatio: aspect }} className="relative bg-[#E6ECE7]">
                <img src={cdn(url, 400)} alt="" className="h-full w-full object-cover" />
                <span className="absolute left-1.5 top-1.5 rounded-md bg-black/65 px-1.5 py-0.5 text-[10px] font-bold text-white">#{idx + 1}</span>
              </div>
              <div className="flex items-center justify-between gap-1 px-2 py-1.5">
                <div className="flex gap-1">
                  <button type="button" onClick={() => move(idx, -1)} disabled={idx === 0} aria-label="Move earlier" className="flex h-7 w-7 items-center justify-center rounded-full border border-black/15 text-[#4A5D52] hover:border-brand-green hover:text-brand-green disabled:opacity-30"><ArrowUp size={12} className="-rotate-90" /></button>
                  <button type="button" onClick={() => move(idx, 1)} disabled={idx === list.length - 1} aria-label="Move later" className="flex h-7 w-7 items-center justify-center rounded-full border border-black/15 text-[#4A5D52] hover:border-brand-green hover:text-brand-green disabled:opacity-30"><ArrowDown size={12} className="-rotate-90" /></button>
                </div>
                <button type="button" onClick={() => remove(idx)} aria-label="Remove photo" className="flex h-7 w-7 items-center justify-center rounded-full border border-brand-orange/30 text-brand-orange hover:bg-brand-orange hover:text-white"><Trash2 size={12} /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      <PhotoUploader compact value="" onChange={addPhoto} label="Add a new photo to this slideshow" aspect={aspect} />
    </div>
  );
}

function renderInput(field, val, setVal, id, cls = inp) {
  if (field.type === 'photo') {
    return <PhotoUploader key={id} compact label={field.label} value={val} onChange={setVal} aspect={field.aspect || '16/10'} />;
  }
  if (field.type === 'photos') {
    return <MultiPhotoField key={id} label={field.label} value={val} onChange={setVal} aspect={field.aspect || '16/10'} />;
  }
  return (
    <div key={id} className="min-w-0 w-full">
      <label htmlFor={id} className={lab}>
        <span className="truncate">{field.label}</span>
        {field.max && <span className="shrink-0 font-medium normal-case tracking-normal">{String(val).length}/{field.max}</span>}
      </label>
      {field.type === 'textarea' ? (
        <textarea id={id} rows={field.rows || 3} maxLength={field.max} value={val} onChange={(e) => setVal(e.target.value)} className={cls} />
      ) : field.type === 'select' ? (
        <select id={id} value={val} onChange={(e) => setVal(e.target.value)} className={cls}>
          {field.options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
        </select>
      ) : (
        <input id={id} type={field.type === 'number' ? 'number' : 'text'} min={field.type === 'number' ? 0 : undefined} maxLength={field.max} value={val} onChange={(e) => setVal(e.target.value)} className={cls} />
      )}
      {field.help && <p className="mt-1 text-xs text-[#4A5D52]">{field.help}</p>}
    </div>
  );
}

function ListField({ field, items, onChange, prefix }) {
  const list = Array.isArray(items) ? items : [];
  const update = (idx, key, val) => onChange(list.map((it, i) => (i === idx ? { ...it, [key]: val } : it)));
  const move = (idx, dir) => {
    const j = idx + dir;
    if (j < 0 || j >= list.length) return;
    const copy = [...list];
    [copy[idx], copy[j]] = [copy[j], copy[idx]];
    onChange(copy);
  };
  const remove = (idx) => onChange(list.filter((_, i) => i !== idx));
  const add = () => onChange([...list, { ...field.blank, ...(field.blank.id ? { id: `${field.blank.id}-${Date.now()}` } : {}) }]);

  return (
    <div className="space-y-4 min-w-0 w-full">
      {list.length === 0 && (
        <p className="rounded-xl border border-dashed border-black/25 bg-[#E6ECE7] px-4 py-5 text-center text-sm text-[#4A5D52]">
          No {field.label.toLowerCase()} yet. Tap below to add one.
        </p>
      )}
      {list.map((it, idx) => (
        <div key={idx} className="min-w-0 rounded-xl border border-black/15 bg-[#E6ECE7] p-3 sm:p-4 shadow-xs">
          <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 border-b border-black/10 pb-2.5">
            <span className="inline-flex min-w-0 items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#142119]">
              <span className="shrink-0 rounded-md bg-brand-green px-2 py-0.5 text-[10px] text-white">#{idx + 1}</span>
              <span className="truncate">{it.title || it.tab || it.role || it.label || it.name || it.q || field.singular}</span>
            </span>
            <div className="flex shrink-0 items-center gap-1">
              <button type="button" onClick={() => move(idx, -1)} disabled={idx === 0} aria-label="Move up" className="flex h-8 w-8 items-center justify-center rounded-full border border-black/15 bg-[#F8FAF8] text-[#4A5D52] hover:border-brand-green hover:text-brand-green disabled:opacity-35"><ArrowUp size={14} /></button>
              <button type="button" onClick={() => move(idx, 1)} disabled={idx === list.length - 1} aria-label="Move down" className="flex h-8 w-8 items-center justify-center rounded-full border border-black/15 bg-[#F8FAF8] text-[#4A5D52] hover:border-brand-green hover:text-brand-green disabled:opacity-35"><ArrowDown size={14} /></button>
              <button type="button" onClick={() => remove(idx)} aria-label="Remove item" className="ml-1 inline-flex h-8 items-center gap-1 rounded-full border border-brand-orange/35 bg-[#F8FAF8] px-3 text-xs font-semibold text-brand-orange hover:bg-brand-orange hover:text-white"><Trash2 size={13} /> Remove</button>
            </div>
          </div>
          <div className="grid gap-4 min-w-0">
            {field.itemFields.map((sf) => renderInput(sf, it[sf.key] ?? (sf.type === 'photos' ? [] : ''), (v) => update(idx, sf.key, v), `${prefix}-${idx}-${sf.key}`, subInp))}
          </div>
        </div>
      ))}
      <button type="button" onClick={add} className="inline-flex items-center gap-2 rounded-full border border-brand-green/35 bg-[#F8FAF8] px-4 py-2 text-sm font-semibold text-brand-green shadow-xs transition-colors hover:bg-brand-green hover:text-white">
        <Plus size={15} /> Add {field.singular}
      </button>
    </div>
  );
}

export default function PageEditor() {
  const [tab, setTab] = useState('home');
  const [saved, setSaved] = useState(null);
  const [f, setF] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let dead = false;
    setSaved(null); setF(null); setMsg(null); setLoadError('');
    getDoc(doc(db, 'pages', tab))
      .then((snap) => {
        if (dead) return;
        const cleanDoc = normalizePageData(tab, snap.exists() ? snap.data() : null);
        setSaved(cleanDoc); setF(cleanDoc);
      })
      .catch(() => { if (!dead) setLoadError('Could not load this page. Please check your internet and sign in again.'); });
    return () => { dead = true; };
  }, [tab]);

  const currentTab = tabs.find((t) => t.key === tab);
  const set = (k, v) => setF((s) => ({ ...s, [k]: v }));
  const dirty = f && saved && JSON.stringify(f) !== JSON.stringify(saved);

  const trimValues = (val) => {
    if (val === undefined || val === null) return '';
    if (typeof val === 'string') return val.trim();
    if (Array.isArray(val)) return val.map(trimValues);
    if (typeof val === 'object') {
      const out = {};
      Object.keys(val).forEach((k) => {
        if (val[k] !== undefined) out[k] = trimValues(val[k]);
      });
      return out;
    }
    return val;
  };

  const save = async (ev) => {
    ev.preventDefault();
    setMsg(null);
    const clean = trimValues(f);
    setBusy(true);
    try {
      await setDoc(doc(db, 'pages', tab), { ...clean, updatedAt: serverTimestamp() });
      setSaved(clean); setF(clean);
      setMsg({ ok: true, text: `Saved. The ${currentTab.label} page will use these updates.` });
    } catch (err) {
      setMsg({ ok: false, text: err.code === 'permission-denied' ? 'The database refused this. Please sign out, sign in again, and use the admin account.' : `Could not save (${err.message || 'please try again'}).` });
    }
    setBusy(false);
  };

  return (
    <div className="space-y-6 min-w-0">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="disp text-3xl font-semibold text-[#142119]">Page text & photos</h1>
          <p className="mt-1 max-w-xl text-sm text-[#4A5D52]">Edit every heading, paragraph, fee, background image, and slideshow photo across your website.</p>
        </div>
        <Link to={currentTab.path} target="_blank" className="inline-flex items-center gap-2 rounded-full border border-black/15 bg-[#F8FAF8] px-4 py-2.5 text-sm font-semibold text-[#142119] shadow-xs transition-colors hover:border-brand-green hover:text-brand-green">
          <ExternalLink size={15} /> View {currentTab.label}
        </Link>
      </div>

      <div role="tablist" aria-label="Choose a page" className="flex flex-wrap gap-1.5 rounded-2xl border border-black/15 bg-[#E2EAE4] p-1.5 shadow-xs">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.key;
          return (
            <button key={t.key} role="tab" aria-selected={active} onClick={() => setTab(t.key)}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition-all ${active ? 'bg-brand-green text-white shadow-md' : 'bg-[#F8FAF8]/80 text-[#142119] hover:bg-white hover:text-brand-green'}`}>
              <Icon size={15} /> {t.label}
            </button>
          );
        })}
      </div>

      {loadError && <p role="alert" className="rounded-xl border border-brand-orange/30 bg-orange-50 px-4 py-3 text-sm font-semibold text-brand-orange">{loadError}</p>}
      {!f && !loadError && <div className="mt-10 flex justify-center"><span className="h-8 w-8 animate-spin rounded-full border-4 border-brand-green/20 border-t-brand-green" /></div>}

      {f && (
        <form onSubmit={save} noValidate className="space-y-6 min-w-0">
          {sections[tab].map((sec, idx) => (
            <section key={sec.title} className="min-w-0 overflow-hidden rounded-2xl border border-black/15 bg-[#F3F6F3] shadow-[0_2px_12px_rgba(11,30,21,0.07)]">
              <div className="flex items-start gap-3.5 border-b border-black/10 bg-[#E2EAE4] px-4 py-4 sm:px-6">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-green text-xs font-bold tabular-nums text-white shadow-xs">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0">
                  <h2 className="disp text-lg font-semibold text-[#142119]">{sec.title}</h2>
                  {sec.text && <p className="mt-0.5 text-xs text-[#4A5D52]">{sec.text}</p>}
                </div>
              </div>
              <div className="grid gap-4 p-4 sm:gap-5 sm:p-6 min-w-0">
                {sec.fields.map((field) => {
                  const id = `p-${tab}-${field.key}`;
                  if (field.type === 'list') {
                    return <ListField key={id} field={field} items={f[field.key]} onChange={(val) => set(field.key, val)} prefix={id} />;
                  }
                  return renderInput(field, f[field.key] ?? (field.type === 'photos' ? [] : ''), (val) => set(field.key, val), id);
                })}
              </div>
            </section>
          ))}

          <div className="sticky bottom-3 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-black/15 bg-[#E2EAE4]/95 px-4 py-3 sm:px-5 sm:py-3.5 shadow-xl backdrop-blur-md">
            <p role="status" className={`flex items-center gap-2 text-sm font-semibold ${msg ? (msg.ok ? 'text-emerald-800' : 'text-brand-orange') : 'text-[#4A5D52]'}`}>
              {msg ? (msg.ok ? <Check size={16} /> : <AlertCircle size={16} />) : null}
              {msg ? msg.text : dirty ? 'You have unsaved changes.' : 'Everything is saved.'}
            </p>
            <div className="flex gap-2.5">
              <button type="button" disabled={!dirty || busy} onClick={() => { setF(saved); setMsg(null); }} className="inline-flex items-center gap-2 rounded-full border border-black/15 bg-[#F8FAF8] px-4 py-2 text-sm font-semibold text-[#142119] hover:bg-white disabled:opacity-40"><RotateCcw size={15} /> Undo</button>
              <button type="submit" disabled={!dirty || busy} className="inline-flex items-center gap-2 rounded-full bg-brand-orange px-6 py-2 text-sm font-bold text-white shadow-lg transition-colors hover:bg-brand-darkOrange disabled:opacity-50">
                {busy ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <Check size={16} />} Save
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}