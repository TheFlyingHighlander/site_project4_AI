/* ==========================================================================
   SITE 1101 — DATA LOADER & SAFE MEDIA HELPERS
   Uses embedded portfolio data (no external fetch required)
   ========================================================================== */

(function (global) {
  'use strict';

  var SiteApp = global.SiteApp || (global.SiteApp = {});

  const PORTFOLIO_DATA = {
    "profile": {
      "name": "Muhammedali Ahmadzada",
      "handle": "TheFlyingHighlander",
      "role": "Competitive Programmer & Computer Science Student at ADA University",
      "class": "STUDENT // BUILDER",
      "university": "ADA University",
      "department": "SITE",
      "year": "Freshman",
      "slogan": "abi.. abi...",
      "bio": "BSc CS student at ADA University, Competitive Programmer.",
      "extendedBio": "I LIKE SOLVING PROBLEMS!!!!!!!!!!!!!!",
      "profileImage": "my_photo.jpg",
      "github": "https://github.com/TheFlyingHighlander",
      "linkedin": "https://www.linkedin.com/in/muhammedali-ahmadzada-7608923b8/",
      "email": "mahmadzada29219@ada.edu.az"
    },
    "education": [
      {
        "institution": "ADA University",
        "program": "BSc in Computer Science (SITE) — SITE 1101: Principles of Information Systems",
        "period": "2026 - Present",
        "details": "Studying Computer Science at ADA University and taking SITE 1101: Principles of Information Systems (Fall 2026)."
      },
      {
        "institution": "Sumqayit School No. 23",
        "program": "High School Diploma",
        "period": "2022 - 2026",
        "details": "Completed secondary education in Sumqayit while competing in national and international informatics olympiads."
      }
    ],
    "skills": [
      "C++",
      "Python",
      "Problem Solving",
      "Data Structures & Algorithms",
      "Optimization Tricks",
      "Linux",
      "Languages: Azerbaijani (Native), Turkish (Native), English (B2-C1, Fluent)"
    ],
    "activities": [
      "Competitive Programming Mentor (2026 - Present)",
      "SITE 1101 Team & Individual Projects (Logic Gates, Hour of Code, LEGO Robotics, Personal Portfolio)",
      "National & International Informatics Olympiad Competitor (ICPC, RFO, EJOI, IATI)"
    ],
    "hobbies": [
      "Coding",
      "Problem Solving",
      "Wrestling",
      "Sports",
      "Spending Time with Friends"
    ],
    "interests": [
      "Problem Solving"
    ],
    "awards": [
      {
        "title": "ICPC 2026 Semifinalist",
        "issuer": "International Collegiate Programming Contest (ICPC)",
        "year": "2026",
        "description": "Advanced as a semifinalist in the International Collegiate Programming Contest."
      },
      {
        "title": "ICPC 2026 All-Azerbaijan Regional Contest — Gold",
        "issuer": "International Collegiate Programming Contest (ICPC)",
        "year": "2026",
        "description": "Won Gold at the All-Azerbaijan Regional Contest."
      },
      {
        "title": "RFO 2026 — Silver",
        "issuer": "Azerbaijan National Olympiad in Informatics (RFO)",
        "year": "2026",
        "description": "Earned Silver medal in the Azerbaijan National Olympiad in Informatics."
      },
      {
        "title": "RFO 2025 — Silver",
        "issuer": "Azerbaijan National Olympiad in Informatics (RFO)",
        "year": "2025",
        "description": "Earned Silver medal in the Azerbaijan National Olympiad in Informatics."
      },
      {
        "title": "RFO 2024 — Gold",
        "issuer": "Azerbaijan National Olympiad in Informatics (RFO)",
        "year": "2024",
        "description": "Earned Gold medal in the Azerbaijan National Olympiad in Informatics."
      },
      {
        "title": "EJOI 2024 — Bronze (Republic of Moldova)",
        "issuer": "European Junior Olympiad in Informatics (EJOI)",
        "year": "2024",
        "description": "Won Bronze medal at the European Junior Olympiad in Informatics in the Republic of Moldova."
      },
      {
        "title": "IATI 2024 — Bronze (Bulgaria)",
        "issuer": "International Advanced Tournament in Informatics (IATI)",
        "year": "2024",
        "description": "Won Bronze medal at the International Advanced Tournament in Informatics in Bulgaria."
      },
      {
        "title": "RFO 2023 — Bronze",
        "issuer": "Azerbaijan National Olympiad in Informatics (RFO)",
        "year": "2023",
        "description": "Earned Bronze medal in the Azerbaijan National Olympiad in Informatics."
      }
    ],
    "projects": [
      {
        "id": "project-1",
        "title": "Constructing Basic Logic Gates",
        "questRank": "MAIN QUEST 01",
        "year": "2026",
        "status": "Completed",
        "description": "Team project assigned in Week 3 of SITE 1101 (Fall 2026): constructing basic logic gates using transistors and electronic components.",
        "technologies": [
          "Boolean Logic",
          "Logic Gates",
          "Transistors",
          "Electronic Components",
          "Team Collaboration"
        ],
        "image": "",
        "github": "",
        "highlights": [
          "Built foundational logic gate behavior using transistors and circuit components",
          "Connected truth tables and Boolean operations to physical hardware",
          "Completed as a team project for SITE 1101 (Week 3)"
        ]
      },
      {
        "id": "project-2",
        "title": "Hour of Code",
        "questRank": "MAIN QUEST 02",
        "year": "2026",
        "status": "Completed",
        "description": "Team project assigned in Week 5 of SITE 1101 (Fall 2026): introducing foundational programming logic, algorithms, and computational thinking.",
        "technologies": [
          "Computational Thinking",
          "Algorithms",
          "Logic & Sequencing",
          "Team Collaboration"
        ],
        "image": "",
        "github": "",
        "highlights": [
          "Introduced core algorithmic thinking and problem-solving concepts",
          "Collaborated with team members to deliver an accessible coding session",
          "Aligned with SITE 1101 Week 5 algorithm fundamentals"
        ]
      },
      {
        "id": "project-3",
        "title": "Programming LEGO Robots",
        "questRank": "MAIN QUEST 03",
        "year": "2026",
        "status": "Completed",
        "description": "Team project assigned in Week 8 of SITE 1101 (Fall 2026): programming LEGO robots to execute control logic and respond to inputs.",
        "technologies": [
          "LEGO Robotics",
          "Control Logic",
          "Sensors",
          "Team Collaboration"
        ],
        "image": "",
        "github": "",
        "highlights": [
          "Programmed robotic behaviors and decision flow in a team setting",
          "Tested and refined hardware responses and execution logic",
          "Completed as part of SITE 1101 (Week 8)"
        ]
      },
      {
        "id": "project-4",
        "title": "Personal Portfolio Website",
        "questRank": "MAIN QUEST 04",
        "year": "2026",
        "status": "Completed",
        "description": "Individual project assigned in Week 12 of SITE 1101 (Fall 2026): designing and building a personal portfolio website using pure HTML5, CSS3, and Vanilla JavaScript.",
        "technologies": [
          "HTML5",
          "CSS3",
          "Vanilla JS",
          "Git",
          "GitHub"
        ],
        "image": "",
        "github": "",
        "highlights": [
          "Built an individual portfolio site powered by embedded data and safe media helpers",
          "Includes interactive terminal, quest/project views, and gamified elements",
          "Managed version control with Git and GitHub"
        ]
      }
    ],
    "gamification": {
      "bugCount": 23,
      "bugs": [
        {
          "id": "bug-1",
          "name": "Syntax Beetle",
          "zone": "bio",
          "fact": "Fact #1: This portfolio runs 100% on Vanilla HTML5, CSS3, and JavaScript — zero frameworks required!"
        },
        {
          "id": "bug-2",
          "name": "Null Moth",
          "zone": "education",
          "fact": "Fact #2: Studying BSc Computer Science & SITE 1101 at ADA University!"
        },
        {
          "id": "bug-3",
          "name": "Loop Ant",
          "zone": "skills",
          "fact": "Fact #3: Favorite debugging motto — read the error message twice before changing code."
        },
        {
          "id": "bug-4",
          "name": "Overflow Spider",
          "zone": "activities",
          "fact": "Fact #4: Mentors competitive programming and completed SITE 1101 projects across logic gates, Hour of Code, LEGO robotics, and web portfolio."
        },
        {
          "id": "bug-5",
          "name": "Typo Larva",
          "zone": "hobbies",
          "fact": "Fact #5: Inspired by classic 8-bit RPG menus, CRT terminals, and ASCII art."
        },
        {
          "id": "bug-6",
          "name": "Memory Tick",
          "zone": "awards",
          "fact": "Fact #6: Your XP, level, and unlocked badges stay saved safely inside browser localStorage."
        },
        {
          "id": "bug-7",
          "name": "Logic Firefly",
          "zone": "terminal",
          "fact": "Fact #7: Git & GitHub version control powers clean collaboration and GitHub Pages deployment."
        }
      ],
      "allBugsRewardMessage": "SYSTEM MESSAGE: All 7 system bugs eliminated! Hidden Developer Note unlocked — Keep building, keep curious, and never stop learning!",
      "terminalSecretFile": "SECRET_LOG.DAT :: Congratulations, Terminal Explorer! You inspected beyond the standard commands. Keep exploring and squash those bugs!"
    }
  };

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function isPlaceholder(value) {
    if (!value || typeof value !== 'string') return true;
    var trimmed = value.trim();
    return !trimmed || trimmed.indexOf('[YOUR') !== -1;
  }

  function isValidExternalUrl(url) {
    if (!url || typeof url !== 'string') return false;
    if (isPlaceholder(url)) return false;
    return /^https?:\/\/.+/i.test(url.trim());
  }

  function createPixelAvatarSvg() {
    return (
      '<svg viewBox="0 0 16 16" width="108" height="108" shape-rendering="crispEdges" aria-label="Pixel Avatar">' +
      '<rect width="16" height="16" fill="#101315"/>' +
      '<rect x="4" y="2" width="8" height="2" fill="#58C97E"/>' +
      '<rect x="3" y="4" width="10" height="2" fill="#2A4A35"/>' +
      '<rect x="4" y="6" width="8" height="5" fill="#D4D8DC"/>' +
      '<rect x="5" y="7" width="2" height="2" fill="#0D0F10"/>' +
      '<rect x="9" y="7" width="2" height="2" fill="#0D0F10"/>' +
      '<rect x="6" y="10" width="4" height="1" fill="#768089"/>' +
      '<rect x="3" y="11" width="10" height="4" fill="#58C97E"/>' +
      '<rect x="6" y="11" width="4" height="4" fill="#D9B44A"/>' +
      '</svg>'
    );
  }

  function createProjectCartridgeSvg(label) {
    var shortLabel = escapeHtml((label || 'PROJECT').slice(0, 16).toUpperCase());
    return (
      '<svg viewBox="0 0 160 96" width="160" height="96" shape-rendering="crispEdges" aria-hidden="true">' +
      '<rect x="8" y="8" width="144" height="80" fill="#121517" stroke="#47525C" stroke-width="2"/>' +
      '<rect x="18" y="16" width="124" height="42" fill="#0D0F10" stroke="#58C97E" stroke-width="1"/>' +
      '<rect x="26" y="66" width="18" height="8" fill="#58C97E"/>' +
      '<rect x="50" y="66" width="18" height="8" fill="#D9B44A"/>' +
      '<text x="80" y="41" text-anchor="middle" fill="#D4D8DC" font-family="monospace" font-size="10" font-weight="bold">' +
      shortLabel +
      '</text>' +
      '</svg>'
    );
  }

  function mountImageOrPlaceholder(container, src, altText, fallbackHtml) {
    if (!container) return;
    if (isPlaceholder(src)) {
      container.innerHTML = fallbackHtml;
      return;
    }

    var img = document.createElement('img');
    img.alt = altText || 'Image';
    img.loading = 'lazy';
    img.addEventListener('error', function () {
      container.innerHTML = fallbackHtml;
    });
    img.src = src;
    container.innerHTML = '';
    container.appendChild(img);
  }

  var cachedDataPromise = null;
  var dataSource = 'embedded';

  function loadPortfolioData() {
    if (!cachedDataPromise) {
      cachedDataPromise = Promise.resolve(PORTFOLIO_DATA);
    }
    return cachedDataPromise;
  }

  SiteApp.data = {
    load: loadPortfolioData,
    getSource: function () { return dataSource; },
    escapeHtml: escapeHtml,
    isPlaceholder: isPlaceholder,
    isValidExternalUrl: isValidExternalUrl,
    mountImageOrPlaceholder: mountImageOrPlaceholder,
    createPixelAvatarSvg: createPixelAvatarSvg,
    createProjectCartridgeSvg: createProjectCartridgeSvg
  };
})(window);