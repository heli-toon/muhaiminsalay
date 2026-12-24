import { type SalayverseApp } from '../types';

export const salayverseApps: SalayverseApp[] = [
  // 1. PLAYROOM GAMES (Featured #1) - Unaltered
  {
    id: 'playroom',
    name: 'Playroom Games',
    icon: 'bi-controller',
    actualIcon: '/icons/playroom.svg',
    description: 'A collection of browser games you can play right away: retro classics, puzzles, and arcade games.',
    screenshotLinks: [
      '/screenshots/playroom.svg'
    ],
    availablePlatforms: {
      Web: { downloadLink: 'https://games.muhaiminsalay.tech/', size: '' }
    },
    category: 'Games',
    author: 'Salay Abdul Muhaimin Kanton',
    isFeatured: true
  },

  // 2. VECTIS (Featured #2) - Multi-Agent AI Orchestrator
  {
    id: 'vectis',
    name: 'Vectis',
    icon: 'bi-cpu',
    description: 'A tool for running several AI agents together, with task handoffs, spending limits, tool use, and recovery if a run crashes.',
    screenshotLinks: [
      '/screenshots/vectis.svg'
    ],
    availablePlatforms: {
      Web: { downloadLink: 'https://github.com/heli-toon/vectis', size: '' },
      Linux: { downloadLink: 'https://github.com/heli-toon/vectis', size: '' }
    },
    category: 'Apps',
    author: 'Salay Abdul Muhaimin Kanton',
    isFeatured: true
  },

  // 3. DOCSCULPTOR (Featured #3) - Web Markdown & HTML to PDF Studio
  {
    id: 'docsculptor',
    name: 'DocSculptor',
    icon: 'bi-file-earmark-pdf',
    actualIcon: 'https://docsculptor.netlify.app/logo.png',
    description: 'A browser tool that turns Markdown or HTML into a PDF, with a live preview before you export.',
    screenshotLinks: [
      '/screenshots/docsculptor.jpg'
    ],
    availablePlatforms: {
      Web: { downloadLink: 'https://docsculptor.netlify.app/', size: '' }
    },
    category: 'Apps',
    author: 'Salay Abdul Muhaimin Kanton',
    isFeatured: true
  },

  // 4. LBSHS LMS (Featured #4) - Educational Management System
  {
    id: 'lbshs-lms',
    name: 'LBSHS LMS',
    icon: 'bi-mortarboard',
    actualIcon: '/icons/LBSHSLMS.ico',
    description: 'A desktop learning management system built for LBSHS to manage courses, students, and class materials.',
    screenshotLinks: [
      '/screenshots/lbshslms.png',
      '/screenshots/lbshslms2.png'
    ],
    availablePlatforms: {
      Windows: { downloadLink: 'https://github.com/heli-toon/LBSHS-LMS/releases/download/LBSHSLMS_Setup_v.1.3.0-x64.exe/LBSHSLMS_Setup_v.1.3.0-x64.exe', size: '22.7MB' }
    },
    category: 'CRM Tools',
    author: 'Salay Abdul Muhaimin Kanton',
    isFeatured: true
  },

  // 5. DCSDSAGCTU (Featured #5) - Academic Class Resource Hub
  {
    id: 'dcsdsagctu',
    name: 'DCSDSAGCTU',
    icon: 'bi-folder2-open',
    actualIcon: 'https://dcsdsagctu.netlify.app/logo.png',
    description: 'DCS & DSA Class Resource Hub - Access all course materials, assignments, and announcements in one place.',
    screenshotLinks: [
      '/screenshots/dcsdsagctu.png'
    ],
    availablePlatforms: {
      Web: { downloadLink: 'https://dcsdsagctu.netlify.app/', size: '' }
    },
    category: 'Apps',
    author: 'Salay Abdul Muhaimin Kanton',
    isFeatured: true
  },

  // 6. ADAI (Featured #6) - AI Design Aesthetic Inspiration Hub
  {
    id: 'adai',
    name: 'ADAI',
    icon: 'bi-magic',
    description: 'A searchable collection of 13 design styles and reusable prompts you can use to get similar looks from AI tools.',
    screenshotLinks: [
      '/screenshots/adai.svg'
    ],
    availablePlatforms: {
      Web: { downloadLink: 'https://adailanding.netlify.app/', size: '' }
    },
    category: 'Showcases',
    author: 'Salay Abdul Muhaimin Kanton',
    isFeatured: true
  },

  // 7. SIKA SCAN - Offline Multimodal AI Bookkeeping
  {
    id: 'sikanscan',
    name: 'Sika Scan',
    icon: 'bi-receipt',
    description: 'An offline bookkeeping tool for market traders. It uses Gemma Vision to read receipts and paper ledgers and pull out transaction details.',
    screenshotLinks: [
      '/screenshots/sikanscan.svg'
    ],
    availablePlatforms: {
      Linux: { downloadLink: 'https://github.com/heli-toon/SikaScan', size: '' },
      Windows: { downloadLink: 'https://github.com/heli-toon/SikaScan', size: '' }
    },
    category: 'Apps',
    author: 'Salay Abdul Muhaimin Kanton'
  },

  // 8. TRACKOPS - Mobile Personal Finance & Expense Tracker
  {
    id: 'trackops',
    name: 'TrackOps',
    icon: 'bi-wallet2',
    description: 'A mobile expense tracker for Android and iOS that helps you follow balances and spending over time.',
    screenshotLinks: [
      '/screenshots/trackops.svg'
    ],
    availablePlatforms: {
      Android: { downloadLink: 'https://github.com/heli-toon/trackops', size: '' },
      iOS: { downloadLink: 'https://github.com/heli-toon/trackops', size: '' }
    },
    category: 'Apps',
    author: 'Salay Abdul Muhaimin Kanton'
  },

  // 9. E-CLUB GCTU - Innovation & Entrepreneurship Club Hub
  {
    id: 'eclubgctu',
    name: 'E-Club GCTU',
    actualIcon: 'https://eclubgctu.online/ehub.png',
    icon: 'bi-star',
    description: "Website for the Entrepreneurship and Innovation Club at GCTU.",
    screenshotLinks: [
      '/screenshots/eclubgctu.png'
    ],
    availablePlatforms: {
      Web: { downloadLink: 'https://eclubgctu.online/', size: '' }
    },
    category: 'Showcases',
    author: 'Salay Abdul Muhaimin Kanton'
  },

  // 10. OMNICHAT - Automata Theory AI Assistant
  {
    id: 'omnichat',
    name: 'OmniChat',
    icon: 'bi-chat-dots',
    description: 'An AI study helper for automata theory and formal languages, covering topics like DFAs, NFAs, and computational theory problems.',
    screenshotLinks: [
      '/screenshots/omnichat.svg'
    ],
    availablePlatforms: {
      Web: { downloadLink: 'https://omnichat-red.vercel.app', size: '' }
    },
    category: 'Apps',
    author: 'Salay Abdul Muhaimin Kanton'
  },

  // 11. JAY'S SHOECARE - Sneaker Care & Restoration Showcase
  {
    id: 'jayshoecare',
    name: 'Jayshoecare',
    actualIcon: '/icons/jayshoecare.png',
    icon: 'bi-bootstrap',
    description: "A showcase website for Jay's Shoecare, a sneaker restoration and maintenance service.",
    screenshotLinks: [
      '/screenshots/jayshoecare.png'
    ],
    availablePlatforms: {
      Web: { downloadLink: 'https://jayshoecare.netlify.app/', size: '' }
    },
    category: 'Showcases',
    author: 'Salay Abdul Muhaimin Kanton'
  },

  // 12. SPACE NEON PLASMA - High-Contrast Linux KDE Theme
  {
    id: 'space-neon-plasma',
    name: 'Space Neon Plasma',
    icon: 'bi-palette',
    description: 'A minimalist dark theme for KDE Plasma with high contrast and neon orange accents.',
    screenshotLinks: [
      '/screenshots/space-neon-plasma.png'
    ],
    availablePlatforms: {
      Linux: { downloadLink: 'https://github.com/heli-toon/space-neon-plasma', size: '' }
    },
    category: 'Showcases',
    author: 'Salay Abdul Muhaimin Kanton'
  },

  // 13. VERBA - Modern Lexical Dictionary
  {
    id: 'verba',
    name: 'Verba',
    actualIcon: '/icons/verbaicon.png',
    icon: 'bi-book',
    description: 'A dictionary web app with pronunciations, definitions, and synonyms.',
    screenshotLinks: [
      '/screenshots/verba.svg'
    ],
    availablePlatforms: {
      Web: { downloadLink: 'https://verba.netlify.app/', size: '' }
    },
    category: 'Apps',
    author: 'Salay Abdul Muhaimin Kanton'
  },

  // 14. PDF-OPS - Desktop PDF Operations Suite (Windows)
  {
    id: 'pdf-ops',
    name: 'PDF-Ops',
    icon: 'bi-file-earmark-text',
    description: 'A Windows desktop app for working with PDFs: edit, convert, merge, split, and lock documents on your own computer.',
    screenshotLinks: [
      '/screenshots/pdf-ops.svg'
    ],
    availablePlatforms: {
      Windows: { downloadLink: 'https://github.com/heli-toon/pdf-ops/', size: '40MB' }
    },
    status: 'In Progress',
    category: 'Apps',
    author: 'Salay Abdul Muhaimin Kanton'
  },

  // 15. DOWNLOADS SORTER - Automated File Organization CLI
  {
    id: 'downloadsorter',
    name: 'Downloads Sorter',
    icon: 'bi-folder-symlink',
    description: 'A small Python script that sorts a messy Downloads folder into subfolders by file type.',
    screenshotLinks: [
      '/screenshots/downloadsorter.svg'
    ],
    availablePlatforms: {
      Linux: { downloadLink: 'https://github.com/heli-toon/downloadsorter', size: '' },
      Windows: { downloadLink: 'https://github.com/heli-toon/downloadsorter', size: '' },
      MacOS: { downloadLink: 'https://github.com/heli-toon/downloadsorter', size: '' }
    },
    category: 'Apps',
    author: 'Salay Abdul Muhaimin Kanton'
  },

  // 16. PULSENETIO - Lightweight Social Platform
  {
    id: 'pulsenetio',
    name: 'Pulsenetio',
    icon: 'bi-heart-pulse',
    actualIcon: '/icons/pulsenetio.png',
    description: 'A lightweight social media web app built with Django.',
    screenshotLinks: [
      '/screenshots/pulsenetio.png'
    ],
    availablePlatforms: {
      Web: { downloadLink: 'https://pulsenetio.vercel.app', size: '' }
    },
    status: 'In Progress',
    category: 'Apps',
    author: 'Salay Abdul Muhaimin Kanton'
  },

  // 17. DRIPSTAR - E-Commerce Sneaker Showcase
  {
    id: 'dripstar',
    name: 'DripStar',
    actualIcon: 'https://dripstar.netlify.app/images/neonshoeonly.png',
    icon: 'bi-star',
    description: 'A store showcase for a premium sneaker and apparel brand.',
    screenshotLinks: [
      '/screenshots/dripstar.png'
    ],
    availablePlatforms: {
      Web: { downloadLink: 'https://dripstar.netlify.app/', size: '' }
    },
    category: 'Showcases',
    author: 'Salay Abdul Muhaimin Kanton'
  },

  // 18. VOXQUI - Text to Speech Engine
  {
    id: 'voxqui',
    name: 'Voxqui',
    icon: 'bi-volume-up',
    description: 'A text-to-speech app that reads text aloud in multiple voices and languages.',
    screenshotLinks: [
      '/screenshots/voxqui.png'
    ],
    availablePlatforms: {
      Web: { downloadLink: '#', size: '' }
    },
    status: 'In Progress',
    category: 'Apps',
    author: 'Salay Abdul Muhaimin Kanton'
  },

  // 19. TYPERUSH - Desktop Speed Typing Game
  {
    id: 'typerush',
    name: 'TypeRush',
    icon: 'bi-keyboard',
    actualIcon: '/icons/typerush.ico',
    description: 'A desktop typing game for practising speed, rhythm, and accuracy, with custom levels.',
    screenshotLinks: [
      '/screenshots/typerush.png'
    ],
    availablePlatforms: {
      Windows: { downloadLink: 'https://github.com/heli-toon/typerush/releases/download/TypeRush-v.0.0.2/TypeRush_Setup-v.0.0.2.exe', size: '13MB' }
    },
    category: 'Games',
    author: 'Salay Abdul Muhaimin Kanton'
  },

  // 20. BALLANCE - Physics Ball Balancing Web Game
  {
    id: 'ballance',
    name: 'Ballance',
    icon: 'bi-circle',
    actualIcon: 'https://heli-toon.github.io/kantonminiprojects/ballance/favicon.png',
    description: 'A browser game where you balance a ball through levels and obstacles.',
    screenshotLinks: [
      '/screenshots/ballance.png'
    ],
    availablePlatforms: {
      Web: { downloadLink: 'https://heli-toon.github.io/kantonminiprojects/ballance/', size: '' }
    },
    category: 'Games',
    author: 'Salay Abdul Muhaimin Kanton'
  },

  // 21. BALL BLASTER 2 - Arcade Shooter Web Game
  {
    id: 'ball-blaster-2',
    name: 'Ball Blaster 2',
    icon: 'bi-bullseye',
    actualIcon: 'https://heli-toon.github.io/kantonminiprojects/BallBlaster2/js/favicon.png',
    description: 'An arcade shooter where you blast balls with power-ups and harder levels as you go.',
    screenshotLinks: [
      '/screenshots/ballblaster2.jpg'
    ],
    availablePlatforms: {
      Web: { downloadLink: 'https://heli-toon.github.io/kantonminiprojects/BallBlaster2/', size: '' }
    },
    category: 'Games',
    author: 'Salay Abdul Muhaimin Kanton'
  }
];
