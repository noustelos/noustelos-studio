// Minimal script for mobile navigation toggle and close-on-click behavior.
const navToggle = document.querySelector('.nav-toggle');
const menu = document.querySelector('#site-menu');
const langToggle = document.querySelector('.lang-toggle');
const topLinks = document.querySelectorAll('.logo, .footer-top-link');
const siteHeader = document.querySelector('.site-header');
const sectionNavLinks = document.querySelectorAll('.menu a[href^="#"]');
const documentRoot = document.documentElement;
const currentYear = String(new Date().getFullYear());
const obfuscatedMailLinks = document.querySelectorAll('.js-contact-mail');
const contactForm = document.querySelector('#contact-form');
const contactFormNote = contactForm ? contactForm.querySelector('.contact-form-note') : null;
const contactSubmitButton = contactForm ? contactForm.querySelector('[type="submit"]') : null;
const recaptchaTokenInput = contactForm ? contactForm.querySelector('[name="g-recaptcha-response"]') : null;
const recaptchaSiteKeyMeta = document.querySelector('meta[name="recaptcha-site-key"]');
const recaptchaSiteKey = ((recaptchaSiteKeyMeta ? recaptchaSiteKeyMeta.getAttribute('content') : '') || '').trim();
const recaptchaPlaceholderPattern = /^(?:REPLACE_WITH|YOUR_)/i;
const isRecaptchaConfigured = Boolean(recaptchaSiteKey && !recaptchaPlaceholderPattern.test(recaptchaSiteKey));
const cookieBanner = document.querySelector('#cookie-banner');
const cookieAccept = document.querySelector('#cookie-accept');
const cookieDecline = document.querySelector('#cookie-decline');
const isIpadLikeDevice =
  /iPad/.test(navigator.userAgent) ||
  (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

if (isIpadLikeDevice) {
  documentRoot.classList.add('is-ipad');
}

const safeStorage = {
  get(key) {
    try {
      return localStorage.getItem(key);
    } catch (_e) {
      return null;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (_e) {
      // Storage unavailable (e.g. Safari private mode).
    }
  }
};

const brandFontReady = (() => {
  const finalize = () => {
    documentRoot.classList.remove('fonts-pending');
    documentRoot.classList.add('fonts-ready');
  };

  if (!document.fonts || typeof document.fonts.load !== 'function') {
    finalize();
    return Promise.resolve();
  }

  const fontLoads = Promise.allSettled([
    document.fonts.load('700 1em "Space Grotesk"'),
    document.fonts.load('600 1em "Space Grotesk"')
  ]);
  const fontSettled = Promise.allSettled([document.fonts.ready, fontLoads]);
  const timeout = new Promise((resolve) => {
    window.setTimeout(resolve, 2500);
  });

  return Promise.race([fontSettled, timeout]).finally(finalize);
})();

const translations = {
  en: {
    meta: {
      title: 'Noustelos Studio Santorini | Web Design & Development',
      description: 'Noustelos Studio creates custom AI-assisted websites, landing pages and creative web projects in Santorini, shaped with human design judgment and final QA.'
    },
    nav: {
      mainAria: 'Main navigation',
      toggleAria: 'Toggle menu',
      work: 'Work',
      domains: 'Domains',
      services: 'Services',
      about: 'About',
      contact: 'Contact',
      chatbot: 'Chat AI',
      aiLabHref: '/ai-lab.html'
    },
    lang: {
      switchAria: 'Switch language'
    },
    hero: {
      title: 'Designed in Santorini. Engineered for scale.',
      subtitle: 'A solo, AI-assisted software studio.',
      intro: 'Designed and built by Nick Karadimas',
      ctaWork: 'View My Work',
      ctaContact: 'Contact'
    },
    launch: {
      aria: 'AI Lab new release',
      kicker: 'AI Lab / New Release',
      copy: 'AskSantorini.ai is now live — an AI-powered concierge platform that connects travelers with verified local businesses in Santorini. Real-time answers, intelligent routing, and a closed-loop booking system. No app. No sign-up. Just ask.',
      cta: 'View the project'
    },
    work: {
      title: 'Selected Work',
      viewProject: 'View Project',
      reelClose: 'Close',
      askSantorini: {
        label: 'Featured Launch',
        desc: 'A free AI guide for Santorini visitors, designed to answer practical questions about beaches, sunsets, tours, food, transport and what to do today.',
        secondary: 'Built as a fast, premium MVP with a clear path toward affiliate tours, local partnerships and hotel concierge tools.',
        details: 'Project Details',
        detailsHref: '/asksantorini-details.html'
      },
      milai24: {
        label: 'In development',
        desc: 'An AI phone receptionist for Greek businesses. Mila answers every call on the live demo line, notes what the caller asked for and emails the owner a summary — tested end to end.'
      },
      runLogic: {
        label: 'Live',
        desc: 'A code animation demo: a dark metal tesseract, calculated in four dimensions and drawn live in the browser. Built with plain HTML, CSS and JavaScript plus Three.js, with no framework, in English and Greek.'
      },
      trustnoSi: {
        label: 'Live',
        desc: 'A magazine about artificial intelligence, in English and Greek. AI models write most of it, another AI directs them, and a human decides what gets published. It is also an experiment: can small models, running on a laptop, write something people want to finish reading?'
      },
      odontotos: {
        label: 'Design proposal',
        desc: 'A full redesign proposal for odontotos.gr, the site about the historic Diakopto–Kalavryta rack railway in Greece. You fly over the Vouraikos gorge on real satellite imagery, stop by stop, with films shot on the line. Five pages, in Greek and English. This is our proposal; the current website is by Web Host Pro (webhostpro.gr).',
        href: '/odontotos/?lang=en'
      },
      agromastoras: {
        label: 'Hero concept',
        desc: 'A 3D cardboard hero designed for agromastoras.gr, a farm-work service in Aigialeia, Greece. The site’s own mascot prunes a lemon tree above the Corinthian Gulf and cuts any dry branch you click. The same scene also became a 25-second promo reel. Both are design proposals; the original website is by Web Host Pro.',
        details: 'Project Details',
        detailsHref: '/agromastoras-details.html',
        reelHref: '/agromastoras-details.html#promo-reel'
      },
      askCarnivoresPortal: {
        label: 'Live · v1',
        details: 'Project Details',
        detailsHref: '/askcarnivore-details.html',
        desc: 'A community portal for the carnivore world — a bilingual directory of the creators, doctors and first-person accounts people actually follow, where every link goes straight to the source instead of to a summary. Live in English and Greek; the planned tools are not built yet.'
      },
      askCarnivore: {
        label: 'Live · v0',
        details: 'Project Details',
        detailsHref: '/askcarnivore-details.html',
        reelHref: '/assets/works/askcarnivore-reel-en.mp4',
        reelPoster: '/assets/works/askcarnivore-reel-en-poster.webp',
        desc: 'A switchboard for the carnivore-diet community — ask in plain language and get routed to the video that already answers it, rather than to a generated answer. Live and answering from a curated index of 19 topics; the scanner has no scheduler yet and the index is still growing.'
      },
      artifact: {
        alt: 'The Artifact AI chat playground preview',
        desc: 'An experimental AI chat playground with switchable personalities, a live persona tuner, voice input and read-aloud, and long-term memory — an experiment in making an AI assistant feel personal, fast and a little uncanny. The access code is available on request — just ask by email.',
        details: 'Project Details',
        detailsHref: '/artifact-details.html'
      },
      askSingapore: {
        label: 'Live',
        desc: 'A live, standalone AI travel guide for visitors to Singapore — real answers streamed from Agnes AI, previewing how the AskSantorini.ai experience translates to a second destination. It runs as a self-contained site, not connected to the AskSantorini engine.',
        saleKicker: 'Domain for sale',
        saleLink: 'asksingapore.ai is available for acquisition'
      },
      project1: {
        alt: '365orthodoxy project preview',
        label: 'Live',
        desc: 'A daily calendar of the Orthodox Church: whose name day it is, which saint is honoured, and a passage from Holy Scripture or the Church Fathers, in the original Greek with a translation. The site and the web widget are live in Greek and English. The phone app is in development.',
        href: 'https://365orthodoxy.com/en',
        details: 'Project Details',
        detailsHref: '/365orthodoxy-details.html',
        reelHref: '/assets/works/365orthodoxy-reel-en.mp4',
        reelPoster: '/assets/works/365orthodoxy-reel-en-poster.webp'
      },
      project8: {
        alt: 'Water Cycle System project preview',
        desc: 'A service landing page for pool care in Santorini, giving homeowners and businesses a clear view of maintenance options.',
        details: 'Project Details',
        detailsHref: '/water-cycle-details.html',
        reelHref: '/water-cycle-details.html#promo-reel'
      }
    },
    domains: {
      title: 'Domain Portfolio',
      intro: 'One proven concept — an AI travel concierge visitors reach by simply asking. The flagship runs it live. The rest is a portfolio of premium “Ask” domains — asksingapore.ai already live, the others carrying working demos — available for acquisition.',
      statusFlagship: 'Live · Flagship',
      statusForSale: 'Demo · For sale',
      statusLiveSale: 'Live · For sale',
      singaporeDetails: 'Details',
      singaporeDetailsHref: '/asksingapore-details.html',
      singaporeNotes: 'Notes',
      singaporeNotesHref: '/en/blog/',
      process: 'Acquisitions are handled via escrow.com. No listed prices — enquiries and offers:'
    },
    services: {
      title: 'Services',
      card1: {
        title: 'Website Design',
        desc: 'Custom responsive websites for hotels, tourism projects, local businesses and independent brands that need a clear, polished online presence.'
      },
      card2: {
        title: 'Landing Pages',
        desc: 'Focused landing pages for campaigns, products and services, built to explain the offer quickly and guide visitors toward action.'
      },
      card3: {
        title: 'Creative Web Projects',
        desc: 'Visual storytelling, interactive sections and experimental web concepts for projects that need more character than a standard business page.'
      },
      card4: {
        title: 'AI Lab',
        desc: 'We design and deploy Agentic AI Platforms as SaaS — intelligent systems that perceive, decide, and act autonomously within real business workflows. Built for tourism and hospitality.',
        live: 'Currently live:',
        tool: 'AI Lab tools:'
      },
      highlight: {
        kicker: 'AI Lab Highlight',
        title: 'AskSantorini.ai',
        desc: 'A live experiment in practical tourism AI: a lightweight visitor assistant for Santorini, built around real questions, local context and commercial use cases such as tours, hotel concierge pages and partner recommendations.',
        cta: 'Explore AskSantorini.ai'
      }
    },
    labtools: {
      title: 'AI Lab Tools',
      subtitle: 'Free, AI-powered diagnostics from the Noustelos AI Lab — practical readiness reports you can run in seconds.',
      badge: 'Free tool',
      aivis: {
        title: 'AI Visibility Scanner',
        desc: 'See how easily AI assistants like ChatGPT, Gemini, Claude and Perplexity can discover, parse and cite your site — a deterministic, signals-based score across 15 checks, from llms.txt and structured data to content depth. Indicative, not a guarantee of citation.',
        cta: 'Try it',
        href: '/ai-visibility-scanner.html'
      },
      saas: {
        title: 'SaaS Readiness Scanner',
        desc: 'Evaluate whether a digital project can become a scalable SaaS product — scoring productization, technical gaps, monetization paths and next steps as a structured report.',
        cta: 'Try it'
      },
      web: {
        title: 'Website Quality Scanner',
        desc: 'An AI-powered website readiness audit for clarity, SEO, trust signals and conversion — scoring a site across seven axes and separating builder fixes from client-dependent material.',
        cta: 'Try it',
        href: '/website-scanner.html'
      },
      gdpr: {
        title: 'GDPR Auto-Scanner',
        desc: 'An indicative GDPR & cookie-consent pre-audit — flags privacy policy, consent banner or CMP, third-party trackers and form data-collection from real page signals. Not legal advice.',
        cta: 'Try it',
        href: '/gdpr-scanner.html'
      }
    },
    faq: {
      title: 'Frequently Asked Questions',
      q1: 'What is Noustelos Studio?',
      a1: 'Noustelos Studio is a web design and development practice based in Santorini, Greece, led by Nick Karadimas. It builds custom, AI-assisted websites and landing pages for tourism, hospitality, local businesses and creative projects.',
      q2: 'What services does Noustelos Studio offer?',
      a2: 'Custom website design, focused landing pages, creative web projects, and agentic AI platforms delivered as SaaS — with a focus on tourism and hospitality.',
      q3: 'What is AskSantorini.ai?',
      a3: "AskSantorini.ai is the studio's flagship live product: a free, AI-powered guide for Santorini visitors that answers practical questions about beaches, sunsets, tours, food and transport.",
      q4: 'How can I work with Noustelos Studio?',
      a4: 'Use the contact section on this page to describe your project. Nick replies by email and shapes each project with human design judgment and final quality control.'
    },
    about: {
      title: 'About',
      p1: "I have been building things on the internet since the dial-up years — a Gen X kid with an x386, a copy of Basic and more patience than bandwidth, then hand-written HTML and CSS from 2008 on. Today I build custom websites, edge-native AI platforms and digital tools: a travel concierge that turns destination knowledge into bookable action, a pool-maintenance landing page, a digital Orthodox calendar. AskSantorini.ai is the deepest proof point, but the method is the same across all of them: lean, serverless, edge-native, built by one operator who needed the tool to exist.",
      p2: "I am not a traditional developer, and that is deliberate. I work as the operator: I direct AI agents the way a project manager directs an engineer — I set the architecture, question every decision and own the final result. That combination is what makes a one-person studio able to ship live domains, tools and platforms at a pace a small team would recognise.",
      p3: "I think in terms of simpler processes, not bigger ones: where most people add steps, I look for the one that removes them. And nothing ships because an agent said it works — everything built with AI is checked before it is trusted, which is why the result feels specific and genuinely useful, never another template.",
      p4: "The two most recent ones approach the same idea from opposite ends. AskCarnivores.com is a bilingual directory of carnivore-diet creators, doctors and first-person accounts, where every link goes straight to the source and nothing is generated. AskCarnivore.com is the other door: a first-version switchboard that routes a question to the people who already answered it, returning talks and videos rather than an answer of its own. Both are live, and both are deliberately early — the directory's calculators and the bot's deeper index are still being built."
    },
    contact: {
      title: "Let's Work Together",
      text: 'If you have a project that needs clear structure, strong visual direction and a clean online presence, get in touch.',
      email: 'Email Nick',
      github: 'GitHub Profile',
      directEmail: 'Studio Email',
      form: {
        nameLabel: 'Your name',
        emailLabel: 'Your email',
        messageLabel: 'Project brief',
        artifactLabel: "I'm interested in the Artifact access code",
        submit: 'Open email draft',
        gmailSubmit: 'Open in Gmail',
        note: 'This opens your email app with the message ready.',
        checking: 'Checking request...',
        opening: 'Opening email draft...',
        verificationError: 'We could not verify this request. Please try again.'
      }
    },
    chatbot: {
      button: 'AI Chat',
      openAria: 'Open AI Chat'
    },
    footer: {
      labAria: 'Open UX Lab',
      universeAria: 'Open universe page',
      topAria: 'Back to top',
      rights: 'Designed in Santorini | © {{year}} all rights reserved',
      privacy: 'Privacy Policy',
      privacyHref: '/privacy-policy-en.html'
    },
    cookie: {
      text: 'This site uses essential cookies for language and interface preferences.',
      accept: 'Accept',
      decline: 'Decline'
    }
  },
  gr: {
    meta: {
      title: 'Noustelos Studio Santorini | Web Design & Ανάπτυξη',
      description: 'Το Noustelos Studio δημιουργεί custom AI-assisted ιστοσελίδες, landing pages και creative web projects στη Σαντορίνη, με ανθρώπινη σχεδιαστική κρίση και τελικό QA.'
    },
    nav: {
      mainAria: 'Κύρια πλοήγηση',
      toggleAria: 'Εναλλαγή μενού',
      work: 'Portfolio',
      domains: 'Domains',
      services: 'Υπηρεσίες',
      about: 'Σχετικά',
      contact: 'Επικοινωνία',
      chatbot: 'Chat AI',
      aiLabHref: '/ai-lab-el.html'
    },
    lang: {
      switchAria: 'Αλλαγή γλώσσας'
    },
    hero: {
      title: 'Σχεδιασμένο στη Σαντορίνη. Φτιαγμένο για κλίμακα.',
      subtitle: 'Ένα solo, AI-assisted software studio.',
      intro: 'Σχεδιασμός και ανάπτυξη: Νίκος Καραδήμας',
      ctaWork: 'Δες τη Δουλειά μου',
      ctaContact: 'Επικοινωνία'
    },
    launch: {
      aria: 'Νέα κυκλοφορία AI Lab',
      kicker: 'AI Lab / Νέα Κυκλοφορία',
      copy: 'Το AskSantorini.ai είναι πλέον live — μια AI-powered concierge πλατφόρμα που συνδέει ταξιδιώτες με επαληθευμένες τοπικές επιχειρήσεις στη Σαντορίνη. Απαντήσεις σε πραγματικό χρόνο, έξυπνη δρομολόγηση και ένα ολοκληρωμένο σύστημα κράτησης. Χωρίς app. Χωρίς εγγραφή. Απλώς ρώτα.',
      cta: 'Δες το project'
    },
    work: {
      title: 'Επιλεγμένα Έργα',
      viewProject: 'Δες το Project',
      reelClose: 'Κλείσιμο',
      askSantorini: {
        label: 'Featured Launch',
        desc: 'Ένας δωρεάν AI οδηγός για επισκέπτες της Σαντορίνης, σχεδιασμένος να απαντά σε πρακτικές ερωτήσεις για παραλίες, ηλιοβασιλέματα, tours, φαγητό, μετακινήσεις και τι να κάνεις σήμερα.',
        secondary: 'Χτισμένο ως γρήγορο, premium MVP με καθαρή κατεύθυνση προς affiliate tours, τοπικές συνεργασίες και hotel concierge εργαλεία.',
        details: 'Λεπτομέρειες Project',
        detailsHref: '/asksantorini-details-el.html'
      },
      milai24: {
        label: 'Σε εξέλιξη',
        desc: 'Ψηφιακός γραμματέας τηλεφώνου με AI για ελληνικές επιχειρήσεις. Η Mila απαντά σε κάθε κλήση στη γραμμή demo, καταγράφει τι ζήτησε ο καλών και στέλνει στον ιδιοκτήτη σύνοψη με email — δοκιμασμένο από άκρη σε άκρη.'
      },
      runLogic: {
        label: 'Live',
        desc: 'Ένα code animation demo: ένα tesseract από σκούρο μέταλλο, που υπολογίζεται σε τέσσερις διαστάσεις και σχεδιάζεται ζωντανά στον browser. Φτιαγμένο με απλή HTML, CSS και JavaScript και με Three.js, χωρίς framework, στα αγγλικά και στα ελληνικά.'
      },
      trustnoSi: {
        label: 'Live',
        desc: 'Ένα περιοδικό για την τεχνητή νοημοσύνη, στα αγγλικά και στα ελληνικά. Τα περισσότερα κείμενα τα γράφουν μοντέλα AI, τα διευθύνει ένα άλλο AI, και τι δημοσιεύεται το αποφασίζει άνθρωπος. Είναι και ένα πείραμα: μπορούν μικρά μοντέλα, που τρέχουν σε ένα λάπτοπ, να γράψουν κάτι που θα θέλεις να διαβάσεις ως το τέλος;'
      },
      odontotos: {
        label: 'Πρόταση σχεδιασμού',
        desc: 'Πρόταση για πλήρη επανασχεδιασμό του odontotos.gr, του site για τον ιστορικό Οδοντωτό Διακοπτού–Καλαβρύτων. Πετάς πάνω από το φαράγγι του Βουραϊκού με αληθινή δορυφορική εικόνα, από στάση σε στάση, και βλέπεις βίντεο τραβηγμένα πάνω στη γραμμή. Πέντε σελίδες, στα ελληνικά και στα αγγλικά. Αυτή είναι η δική μας πρόταση· το σημερινό site είναι της Web Host Pro (webhostpro.gr).',
        href: '/odontotos/?lang=el'
      },
      agromastoras: {
        label: 'Πρόταση hero',
        desc: 'Ένα τρισδιάστατο χάρτινο hero για το agromastoras.gr, που κάνει αγροτικές εργασίες στην Αιγιάλεια. Η μασκότ του site κλαδεύει μια λεμονιά πάνω από τον Κορινθιακό και κόβει όποιο ξερό κλαδί πατήσεις. Από την ίδια σκηνή βγήκε και ένα promo reel 25 δευτερολέπτων. Και τα δύο είναι προτάσεις σχεδιασμού· το αρχικό site είναι της Web Host Pro.',
        details: 'Λεπτομέρειες Project',
        detailsHref: '/agromastoras-details-el.html',
        reelHref: '/agromastoras-details-el.html#promo-reel'
      },
      askCarnivoresPortal: {
        label: 'Live · v1',
        details: 'Λεπτομέρειες Project',
        detailsHref: '/askcarnivore-details-el.html',
        desc: 'Μια κοινοτική πύλη για τον κόσμο της carnivore — δίγλωσσος κατάλογος με τους creators, τους γιατρούς και τις προσωπικές μαρτυρίες που πραγματικά παρακολουθεί ο κόσμος, όπου κάθε σύνδεσμος πάει κατευθείαν στην πηγή αντί σε μια περίληψη. Live σε αγγλικά και ελληνικά· τα σχεδιαζόμενα εργαλεία δεν έχουν χτιστεί ακόμα.'
      },
      askCarnivore: {
        label: 'Live · v0',
        details: 'Λεπτομέρειες Project',
        detailsHref: '/askcarnivore-details-el.html',
        reelHref: '/assets/works/askcarnivore-reel-el.mp4',
        reelPoster: '/assets/works/askcarnivore-reel-el-poster.webp',
        desc: 'Ένας κόμβος δρομολόγησης για την carnivore κοινότητα — ρωτάς με απλά λόγια και δρομολογείσαι στο βίντεο που ήδη απαντά, αντί σε μια παραγόμενη απάντηση. Live και απαντά από curated index 19 θεμάτων· ο scanner δεν τρέχει ακόμα προγραμματισμένα και το index μεγαλώνει.'
      },
      artifact: {
        alt: 'Προεπισκόπηση The Artifact AI chat playground',
        desc: 'Ένα πειραματικό AI chat playground με εναλλασσόμενες προσωπικότητες, live persona tuner, φωνητική εισαγωγή και read-aloud, και μακροπρόθεσμη μνήμη — ένα πείραμα στο πώς ένας AI assistant μπορεί να νιώθει προσωπικός, γρήγορος και λίγο uncanny. Ο κωδικός εισόδου παρέχεται κατόπιν αιτήματος μέσω email.',
        details: 'Λεπτομέρειες Project',
        detailsHref: '/artifact-details-el.html'
      },
      askSingapore: {
        label: 'Live',
        desc: 'Ένας live, αυτόνομος AI οδηγός για επισκέπτες της Σιγκαπούρης — πραγματικές απαντήσεις σε streaming από το Agnes AI, μια προεπισκόπηση του πώς μεταφέρεται η εμπειρία του AskSantorini.ai σε έναν δεύτερο προορισμό. Τρέχει ως αυτοτελές site, χωρίς σύνδεση με το engine του AskSantorini.',
        saleKicker: 'Domain προς πώληση',
        saleLink: 'Το asksingapore.ai είναι διαθέσιμο προς εξαγορά'
      },
      project1: {
        alt: 'Προεπισκόπηση project 365orthodoxy',
        label: 'Live',
        desc: 'Ένα ψηφιακό εορτολόγιο για κάθε μέρα: ποιος γιορτάζει, ποιον άγιο τιμά η Εκκλησία και ένα απόσπασμα από την Αγία Γραφή ή τους Πατέρες, στα αρχαία και με μετάφραση. Το site και το web widget είναι live, στα ελληνικά και στα αγγλικά. Η εφαρμογή για κινητά είναι σε εξέλιξη.',
        href: 'https://365orthodoxy.com/',
        details: 'Λεπτομέρειες Project',
        detailsHref: '/365orthodoxy-details-el.html',
        reelHref: '/assets/works/365orthodoxy-reel-el.mp4',
        reelPoster: '/assets/works/365orthodoxy-reel-el-poster.webp'
      },
      project8: {
        alt: 'Προεπισκόπηση project Water Cycle System',
        desc: 'Service landing page για φροντίδα πισίνας στη Σαντορίνη, δίνοντας σε ιδιοκτήτες και επιχειρήσεις καθαρή εικόνα των υπηρεσιών.',
        details: 'Λεπτομέρειες Project',
        detailsHref: '/water-cycle-details-el.html',
        reelHref: '/water-cycle-details-el.html#promo-reel'
      }
    },
    domains: {
      title: 'Χαρτοφυλάκιο Domains',
      intro: 'Ένα αποδεδειγμένο concept — ένας AI ταξιδιωτικός concierge που οι επισκέπτες φτάνουν απλώς ρωτώντας. Το flagship το τρέχει live. Τα υπόλοιπα είναι ένα χαρτοφυλάκιο premium “Ask” domains — το asksingapore.ai ήδη live, τα άλλα με λειτουργικό demo — διαθέσιμα προς εξαγορά.',
      statusFlagship: 'Live · Flagship',
      statusForSale: 'Demo · Προς πώληση',
      statusLiveSale: 'Live · Προς πώληση',
      singaporeDetails: 'Λεπτομέρειες',
      singaporeDetailsHref: '/asksingapore-details-el.html',
      singaporeNotes: 'Κείμενα',
      singaporeNotesHref: '/el/blog/',
      process: 'Οι εξαγορές γίνονται μέσω escrow.com. Χωρίς αναρτημένες τιμές — ερωτήματα και προσφορές:'
    },
    services: {
      title: 'Υπηρεσίες',
      card1: {
        title: 'Σχεδιασμός Ιστοσελίδων',
        desc: 'Custom responsive ιστοσελίδες για ξενοδοχεία, τουριστικά projects, τοπικές επιχειρήσεις και ανεξάρτητα brands που χρειάζονται καθαρή, προσεγμένη online παρουσία.'
      },
      card2: {
        title: 'Landing Pages',
        desc: 'Στοχευμένα landing pages για καμπάνιες, προϊόντα και υπηρεσίες, χτισμένα για να εξηγούν γρήγορα την πρόταση και να οδηγούν τον επισκέπτη σε δράση.'
      },
      card3: {
        title: 'Δημιουργικά Web Projects',
        desc: 'Visual storytelling, διαδραστικές ενότητες και πειραματικά web concepts για projects που χρειάζονται περισσότερο χαρακτήρα από μια απλή business σελίδα.'
      },
      card4: {
        title: 'AI Lab',
        desc: 'Σχεδιάζουμε και αναπτύσσουμε Agentic AI Platforms ως SaaS — ευφυή συστήματα που αντιλαμβάνονται, αποφασίζουν και δρουν αυτόνομα μέσα σε πραγματικές επαγγελματικές ροές εργασίας. Φτιαγμένα για τουρισμό και φιλοξενία.',
        live: 'Ήδη σε παραγωγή:',
        tool: 'Εργαλεία AI Lab:'
      },
      highlight: {
        kicker: 'AI Lab Highlight',
        title: 'AskSantorini.ai',
        desc: 'Ένα live πείραμα σε πρακτικό tourism AI: ένας ελαφρύς visitor assistant για τη Σαντορίνη, χτισμένος γύρω από πραγματικές ερωτήσεις, τοπικό context και εμπορικά use cases όπως tours, hotel concierge pages και partner recommendations.',
        cta: 'Explore AskSantorini.ai'
      }
    },
    labtools: {
      title: 'Εργαλεία AI Lab',
      subtitle: 'Δωρεάν AI-powered διαγνωστικά από το Noustelos AI Lab — πρακτικά reports ετοιμότητας που τρέχεις σε δευτερόλεπτα.',
      badge: 'Δωρεάν εργαλείο',
      aivis: {
        title: 'AI Visibility Scanner',
        desc: 'Δες πόσο εύκολα μπορούν βοηθοί AI όπως ChatGPT, Gemini, Claude και Perplexity να εντοπίσουν, να διαβάσουν και να παραθέσουν τον ιστότοπό σου — ντετερμινιστική βαθμολογία από σήματα, σε 15 ελέγχους, από llms.txt και δομημένα δεδομένα μέχρι βάθος περιεχομένου. Ενδεικτικό, όχι εγγύηση παράθεσης.',
        cta: 'Δοκίμασέ το',
        href: '/ai-visibility-scanner-el.html'
      },
      saas: {
        title: 'SaaS Readiness Scanner',
        desc: 'Αξιολόγησε αν ένα ψηφιακό project μπορεί να γίνει scalable SaaS προϊόν — βαθμολογεί productization, τεχνικά κενά, μονόδρομους εσόδων και επόμενα βήματα σε δομημένο report.',
        cta: 'Δοκίμασέ το'
      },
      web: {
        title: 'Έλεγχος Ποιότητας Website',
        desc: 'Ένα AI-powered audit ετοιμότητας website για σαφήνεια, SEO, trust signals και conversion — βαθμολογεί ένα site σε επτά άξονες και ξεχωρίζει τις διορθώσεις του developer από το υλικό που εξαρτάται από τον πελάτη.',
        cta: 'Δοκίμασέ το',
        href: '/website-scanner-el.html'
      },
      gdpr: {
        title: 'GDPR Auto-Scanner',
        desc: 'Ένας ενδεικτικός προέλεγχος GDPR & συναίνεσης cookies — επισημαίνει πολιτική απορρήτου, banner ή CMP συναίνεσης, trackers τρίτων και συλλογή δεδομένων μέσω φορμών από τα πραγματικά σήματα μιας σελίδας. Δεν αποτελεί νομική συμβουλή.',
        cta: 'Δοκίμασέ το',
        href: '/gdpr-scanner-el.html'
      }
    },
    faq: {
      title: 'Συχνές Ερωτήσεις',
      q1: 'Τι είναι το Noustelos Studio;',
      a1: 'Το Noustelos Studio είναι μια πρακτική web design και ανάπτυξης με βάση τη Σαντορίνη, με επικεφαλής τον Νίκο Καραδήμα. Φτιάχνει custom, AI-assisted ιστοσελίδες και landing pages για τουρισμό, φιλοξενία, τοπικές επιχειρήσεις και δημιουργικά projects.',
      q2: 'Τι υπηρεσίες προσφέρει το Noustelos Studio;',
      a2: 'Custom σχεδιασμό ιστοσελίδων, στοχευμένα landing pages, δημιουργικά web projects και agentic AI πλατφόρμες ως SaaS — με έμφαση στον τουρισμό και τη φιλοξενία.',
      q3: 'Τι είναι το AskSantorini.ai;',
      a3: 'Το AskSantorini.ai είναι το flagship live προϊόν του studio: ένας δωρεάν, AI-powered οδηγός για επισκέπτες της Σαντορίνης που απαντά σε πρακτικές ερωτήσεις για παραλίες, ηλιοβασιλέματα, tours, φαγητό και μετακινήσεις.',
      q4: 'Πώς μπορώ να συνεργαστώ με το Noustelos Studio;',
      a4: 'Χρησιμοποίησε την ενότητα επικοινωνίας σε αυτή τη σελίδα για να περιγράψεις το project σου. Ο Νίκος απαντά με email και διαμορφώνει κάθε project με ανθρώπινη σχεδιαστική κρίση και τελικό quality control.'
    },
    about: {
      title: 'Σχετικά',
      p1: "Φτιάχνω πράγματα στο internet από την εποχή του dial-up — ένα παιδί της Gen X με έναν x386, μια Basic και περισσότερη υπομονή από ταχύτητα σύνδεσης, και από το 2008 HTML και CSS γραμμένα στο χέρι. Σήμερα φτιάχνω custom websites, edge-native AI πλατφόρμες και ψηφιακά εργαλεία: έναν travel concierge που μετατρέπει τη γνώση ενός προορισμού σε πράξη και κρατήσεις, μια landing page για συντήρηση πισίνας, ένα ψηφιακό ορθόδοξο ημερολόγιο. Το AskSantorini.ai είναι η πληρέστερη απόδειξη, αλλά η μέθοδος είναι ίδια σε όλα: lean, serverless, edge-native — φτιαγμένα από έναν operator που χρειαζόταν το εργαλείο να υπάρξει.",
      p2: "Δεν είμαι κλασικός developer, και αυτό είναι συνειδητή επιλογή. Δουλεύω ως operator: κατευθύνω AI agents όπως ένας project manager κατευθύνει έναν μηχανικό — ορίζω την αρχιτεκτονική, αμφισβητώ κάθε απόφαση και αναλαμβάνω το τελικό αποτέλεσμα. Αυτός ο συνδυασμός είναι που επιτρέπει σε ένα studio ενός ανθρώπου να βγάζει live domains, εργαλεία και πλατφόρμες με ρυθμό που θα αναγνώριζε μια μικρή ομάδα.",
      p3: "Σκέφτομαι σε λογική απλούστερων διαδικασιών, όχι μεγαλύτερων: εκεί που οι περισσότεροι προσθέτουν βήματα, εγώ ψάχνω αυτό που τα αφαιρεί. Και τίποτα δεν βγαίνει live επειδή το είπε ένας agent — ό,τι φτιάχνεται με AI ελέγχεται πριν το εμπιστευτείς, γι' αυτό το αποτέλεσμα νιώθει συγκεκριμένο και πραγματικά χρήσιμο, ποτέ άλλο ένα template.",
      p4: "Τα δύο πιο πρόσφατα πιάνουν την ίδια ιδέα από τις δύο άκρες. Το AskCarnivores.com είναι ένας δίγλωσσος κατάλογος δημιουργών, γιατρών και προσωπικών μαρτυριών για την carnivore διατροφή, όπου κάθε σύνδεσμος πάει κατευθείαν στην πηγή και τίποτα δεν παράγεται από AI. Το AskCarnivore.com είναι η άλλη πόρτα: ένα switchboard πρώτης έκδοσης που δρομολογεί μια ερώτηση σε όσους την έχουν ήδη απαντήσει, επιστρέφοντας ομιλίες και βίντεο αντί για δική του απάντηση. Και τα δύο είναι live, και τα δύο συνειδητά σε πρώιμο στάδιο — τα εργαλεία του καταλόγου και το βαθύτερο index του bot είναι ακόμα υπό κατασκευή."
    },
    contact: {
      title: 'Ας Συνεργαστούμε',
      text: 'Αν έχεις ένα project που χρειάζεται καθαρή δομή, δυνατή οπτική κατεύθυνση και προσεγμένη online παρουσία, επικοινώνησε μαζί μου.',
      email: 'Email στον Νίκο',
      github: 'GitHub Profile',
      directEmail: 'Studio Email',
      form: {
        nameLabel: 'Το όνομά σου',
        emailLabel: 'Το email σου',
        messageLabel: 'Σύντομο project brief',
        artifactLabel: 'Με ενδιαφέρει ο κωδικός πρόσβασης για το Artifact',
        submit: 'Άνοιγμα email draft',
        gmailSubmit: 'Άνοιγμα στο Gmail',
        note: 'Ανοίγει την εφαρμογή email με το μήνυμα έτοιμο.',
        checking: 'Γίνεται έλεγχος αιτήματος...',
        opening: 'Άνοιγμα email draft...',
        verificationError: 'Δεν μπορέσαμε να επαληθεύσουμε το αίτημα. Δοκίμασε ξανά.'
      }
    },
    chatbot: {
      button: 'AI Chat',
      openAria: 'Άνοιγμα AI Chat'
    },
    footer: {
      labAria: 'Άνοιγμα UX Lab',
      universeAria: 'Άνοιγμα σελίδας universe',
      topAria: 'Επιστροφή στην κορυφή',
      rights: 'Σχεδιασμένο στη Σαντορίνη | © {{year}} όλα τα δικαιώματα διατηρούνται',
      privacy: 'Πολιτική Απορρήτου',
      privacyHref: '/privacy-policy.html'
    },
    cookie: {
      text: 'Αυτός ο ιστότοπος χρησιμοποιεί απαραίτητα cookies για γλώσσα και προτιμήσεις περιβάλλοντος.',
      accept: 'Αποδοχή',
      decline: 'Απόρριψη'
    }
  }
};

const getNestedValue = (obj, path) => {
  return path.split('.').reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : null), obj);
};

const applyLanguage = (lang) => {
  const safeLang = translations[lang] ? lang : 'en';
  const langContent = translations[safeLang];

  document.documentElement.lang = safeLang === 'gr' ? 'el' : 'en';

  document.querySelectorAll('[data-i18n]').forEach((element) => {
    const key = element.getAttribute('data-i18n');
    const value = getNestedValue(langContent, key);

    if (typeof value === 'string') {
      const resolvedValue = value.replace('{{year}}', currentYear);

      if (key === 'footer.rights') {
        element.innerHTML = resolvedValue;
      } else {
        element.textContent = resolvedValue;
      }
    }
  });

  document.querySelectorAll('[data-i18n-attr]').forEach((element) => {
    const mappings = element
      .getAttribute('data-i18n-attr')
      .split(';')
      .map((entry) => entry.trim())
      .filter(Boolean);

    mappings.forEach((mapping) => {
      const [attrName, key] = mapping.split(':').map((part) => part.trim());
      const value = getNestedValue(langContent, key);

      if (attrName && typeof value === 'string') {
        element.setAttribute(attrName, value);
      }
    });
  });

  if (langToggle) {
    langToggle.querySelectorAll('[data-lang-option]').forEach((option) => {
      const optionLang = option.getAttribute('data-lang-option');
      option.classList.toggle('is-active', optionLang === safeLang);
    });
  }

  safeStorage.set('siteLanguage', safeLang);
};

const applyDynamicYear = () => {
  document.querySelectorAll('[data-current-year]').forEach((element) => {
    element.textContent = currentYear;
  });
};

const getCurrentLanguageContent = () => {
  const storedLang = safeStorage.get('siteLanguage');
  const safeLang = translations[storedLang] ? storedLang : 'en';

  return translations[safeLang];
};

const setContactFormNote = (key) => {
  if (!contactFormNote) {
    return;
  }

  const value = getNestedValue(getCurrentLanguageContent(), key);

  if (typeof value === 'string') {
    contactFormNote.textContent = value;
  }
};

const loadRecaptcha = (() => {
  let recaptchaLoadPromise = null;

  return () => {
    if (!isRecaptchaConfigured) {
      return Promise.resolve(null);
    }

    if (window.grecaptcha && typeof window.grecaptcha.execute === 'function') {
      return Promise.resolve(window.grecaptcha);
    }

    if (recaptchaLoadPromise) {
      return recaptchaLoadPromise;
    }

    recaptchaLoadPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(recaptchaSiteKey)}`;
      script.async = true;
      script.defer = true;
      script.dataset.recaptchaV3 = 'true';
      script.onload = () => resolve(window.grecaptcha || null);
      script.onerror = reject;
      document.head.appendChild(script);
    });

    return recaptchaLoadPromise;
  };
})();

const executeRecaptcha = async (action) => {
  if (!isRecaptchaConfigured) {
    return null;
  }

  const grecaptcha = await loadRecaptcha();

  if (!grecaptcha || typeof grecaptcha.ready !== 'function' || typeof grecaptcha.execute !== 'function') {
    throw new Error('reCAPTCHA is unavailable');
  }

  return new Promise((resolve, reject) => {
    grecaptcha.ready(() => {
      grecaptcha.execute(recaptchaSiteKey, { action }).then(resolve).catch(reject);
    });
  });
};

const setupMailLinks = () => {
  if (!obfuscatedMailLinks.length) {
    return;
  }

  obfuscatedMailLinks.forEach((link) => {
    const user = link.getAttribute('data-mail-user');
    const domain = link.getAttribute('data-mail-domain');

    if (!user || !domain) {
      return;
    }

    const email = `${user}@${domain}`;
    const subject = link.getAttribute('data-mail-subject');
    if (link.hasAttribute('data-mail-text')) {
      // Show the address to humans without printing it in the static HTML
      // (the test suite forbids plain emails in index.html — scraper guard).
      link.textContent = email;
    }
    link.addEventListener('click', (event) => {
      event.preventDefault();
      window.location.href = subject
        ? `mailto:${email}?subject=${encodeURIComponent(subject)}`
        : `mailto:${email}`;
    });
  });
};

const setupContactForm = () => {
  if (!contactForm) {
    return;
  }

  contactForm.querySelectorAll('input, textarea').forEach((field) => {
    field.addEventListener('input', () => {
      field.classList.remove('is-invalid');
    });
  });

  const gmailButton = contactForm.querySelector('.js-gmail');
  const contactButtons = [contactSubmitButton, gmailButton].filter(Boolean);
  const setContactButtonsDisabled = (disabled) => {
    contactButtons.forEach((btn) => { btn.disabled = disabled; });
  };

  // mode: 'mailto' opens the user's default mail app; 'gmail' opens Gmail web compose.
  // preOpened is a window handle opened synchronously on the click (for 'gmail') so the
  // popup blocker doesn't swallow the new tab after the awaited reCAPTCHA call.
  const sendContact = async (mode, preOpened) => {
    const closePreOpened = () => {
      if (preOpened && !preOpened.closed) {
        preOpened.close();
      }
    };

    const formData = new FormData(contactForm);
    const botField = (formData.get('website') || '').toString().trim();

    if (botField) {
      closePreOpened();
      return;
    }

    const nameInput = contactForm.querySelector('[name="name"]');
    const emailInput = contactForm.querySelector('[name="email"]');
    const messageInput = contactForm.querySelector('[name="message"]');
    const name = (formData.get('name') || '').toString().trim();
    const email = (formData.get('email') || '').toString().trim();
    const message = (formData.get('message') || '').toString().trim();
    const wantsArtifact = formData.get('artifact') === 'yes';

    nameInput && nameInput.classList.remove('is-invalid');
    emailInput && emailInput.classList.remove('is-invalid');
    messageInput && messageInput.classList.remove('is-invalid');

    const emailValid = Boolean(email) && (!emailInput || emailInput.checkValidity());

    if (!name || !emailValid || !message) {
      if (!name && nameInput) nameInput.classList.add('is-invalid');
      if (!emailValid && emailInput) emailInput.classList.add('is-invalid');
      if (!message && messageInput) messageInput.classList.add('is-invalid');
      closePreOpened();
      return;
    }

    setContactButtonsDisabled(true);

    try {
      setContactFormNote(isRecaptchaConfigured ? 'contact.form.checking' : 'contact.form.note');
      const recaptchaToken = await executeRecaptcha('contact_submit');

      if (recaptchaTokenInput) {
        recaptchaTokenInput.value = recaptchaToken || '';
      }
    } catch (_error) {
      setContactFormNote('contact.form.verificationError');
      setContactButtonsDisabled(false);
      closePreOpened();
      return;
    }

    const subject = encodeURIComponent(
      wantsArtifact ? `Artifact access request from ${name}` : `Project inquiry from ${name}`
    );
    const body = encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\n\nProject brief:\n${message}` +
      (wantsArtifact ? '\n\n---\nI would like the Artifact access code.' : '')
    );

    if (contactFormNote) {
      contactFormNote.textContent = ''; // Clear it to avoid double announcement
    }

    const statusEl = document.querySelector('#contact-status');
    if (statusEl) {
      statusEl.textContent = getNestedValue(getCurrentLanguageContent(), 'contact.form.opening') || 'Opening email draft...';
    }

    if (mode === 'gmail') {
      const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=info@noustelos.gr&su=${subject}&body=${body}`;
      if (preOpened && !preOpened.closed) {
        preOpened.location.href = gmailUrl;
      } else {
        window.open(gmailUrl, '_blank', 'noopener') || (window.location.href = gmailUrl);
      }
    } else {
      window.location.href = `mailto:info@noustelos.gr?subject=${subject}&body=${body}`;
    }

    window.setTimeout(() => {
      setContactButtonsDisabled(false);
      setContactFormNote('contact.form.note');
    }, 1200);
  };

  contactForm.addEventListener('submit', (event) => {
    event.preventDefault();
    sendContact('mailto', null);
  });

  if (gmailButton) {
    gmailButton.addEventListener('click', () => {
      // Open the tab now, inside the user gesture, then redirect it post-reCAPTCHA.
      const preOpened = window.open('about:blank', '_blank');
      sendContact('gmail', preOpened);
    });
  }
};

const setupCookieConsent = () => {
  if (!cookieBanner || !cookieAccept || !cookieDecline) {
    return;
  }

  const consentKey = 'siteCookieConsent';
  const existingConsent = safeStorage.get(consentKey);

  if (!existingConsent) {
    cookieBanner.hidden = false;
  }

  const setConsent = (value) => {
    safeStorage.set(consentKey, value);
    cookieBanner.hidden = true;
  };

  cookieAccept.addEventListener('click', () => setConsent('accepted'));
  cookieDecline.addEventListener('click', () => setConsent('declined'));
};

const preferredLanguage = (() => {
  const storedLang = safeStorage.get('siteLanguage');

  if (storedLang === 'en' || storedLang === 'gr') {
    return storedLang;
  }

  return 'en';
})();

applyLanguage(preferredLanguage);
applyDynamicYear();
setupMailLinks();
setupContactForm();
setupCookieConsent();

if (isRecaptchaConfigured) {
  loadRecaptcha().catch(() => {
    // Keep contact flow functional even if Google script is blocked.
  });
}

if (navToggle && menu) {
  const menuLinks = menu.querySelectorAll('a');
  const firstFocusable = navToggle;
  const lastFocusable = menuLinks[menuLinks.length - 1];

  const toggleMenu = (forceClose = false) => {
    const isOpen = forceClose ? false : !menu.classList.contains('open');
    menu.classList.toggle('open', isOpen);
    navToggle.setAttribute('aria-expanded', String(isOpen));
    
    // Manage inert or visibility if needed, but here we just manage focus
    if (isOpen) {
      // Small delay to ensure menu is visible before focusing if needed, 
      // but let's stick to standard behavior.
    }
  };

  navToggle.addEventListener('click', () => toggleMenu());

  menuLinks.forEach((link) => {
    link.addEventListener('click', () => toggleMenu(true));
  });

  // Esc key support
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (menu.classList.contains('open')) {
        toggleMenu(true);
        navToggle.focus();
      }
      if (cookieBanner && !cookieBanner.hidden) {
        cookieBanner.hidden = true;
      }
    }
    
    // Focus Trap for Menu
    if (e.key === 'Tab' && menu.classList.contains('open')) {
      if (e.shiftKey) { // Shift + Tab
        if (document.activeElement === firstFocusable) {
          e.preventDefault();
          lastFocusable.focus();
        }
      } else { // Tab
        if (document.activeElement === lastFocusable) {
          e.preventDefault();
          firstFocusable.focus();
        }
      }
    }
  });
}

if (langToggle) {
  langToggle.addEventListener('click', () => {
    const currentLang = safeStorage.get('siteLanguage') || preferredLanguage;
    const nextLang = currentLang === 'en' ? 'gr' : 'en';
    applyLanguage(nextLang);
  });
}

if (topLinks.length) {
  topLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      history.replaceState(null, '', '#top');
    });
  });
}

if (sectionNavLinks.length) {
  const sectionMap = new Map();
  let ticking = false;

  sectionNavLinks.forEach((link) => {
    const targetId = link.getAttribute('href');

    if (!targetId || targetId === '#top' || targetId === '#home') {
      return;
    }

    const targetSection = document.querySelector(targetId);

    if (targetSection) {
      sectionMap.set(link, targetSection);
    }
  });

  const updateActiveMenuLink = () => {
    ticking = false;

    const headerHeight = siteHeader ? siteHeader.offsetHeight : 0;
    const triggerLine = headerHeight + 2;
    let activeLink = null;

    sectionMap.forEach((section, link) => {
      const rect = section.getBoundingClientRect();

      if (rect.top <= triggerLine && rect.bottom > triggerLine) {
        activeLink = link;
      }
    });

    sectionNavLinks.forEach((link) => {
      link.classList.toggle('is-active', link === activeLink);
    });
  };

  const requestActiveUpdate = () => {
    if (ticking) {
      return;
    }

    ticking = true;
    window.requestAnimationFrame(updateActiveMenuLink);
  };

  window.addEventListener('scroll', requestActiveUpdate, { passive: true });
  window.addEventListener('resize', requestActiveUpdate);
  window.addEventListener('load', requestActiveUpdate);

  requestActiveUpdate();
}

(function initHeroSymbol() {
  const wrap = document.querySelector('.hero-mark-wrap');
  const canvas = document.querySelector('.hero-mark-canvas');
  const interactionRegion = wrap;
  const THREE_FALLBACK_CDN = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js';

  if (!wrap || !canvas || !interactionRegion) {
    return;
  }

  wrap.classList.add('webgl-pending');

  function markNoWebgl() {
    wrap.classList.add('no-webgl');
    wrap.classList.remove('webgl-pending');
  }

  function loadThreeFallback() {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = THREE_FALLBACK_CDN;
      script.async = true;
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }

  function boot() {
    if (typeof THREE === 'undefined') {
      markNoWebgl();
      return;
    }

    const isDesktopViewport = window.matchMedia('(min-width: 900px)').matches;
    const useDesktopSubtle = isDesktopViewport && !isIpadLikeDevice;

    const EFFECT_RADIUS = useDesktopSubtle ? 3.0 : 4.6;
    const EFFECT_DEPTH = useDesktopSubtle ? 0.68 : 1.9;
    const SHADOW_ALPHA = 0.07;
    const SHADOW_BLUR = 72;
    const SHADOW_OPACITY = 0.34;
    const EFFECT_LERP = useDesktopSubtle ? 0.12 : 0.22;
    const PROXIMITY_PADDING = useDesktopSubtle ? 18 : 0;
    const BASE_ROTATION = 0;
    const heroMarkStyles = getComputedStyle(document.documentElement);
    const heroMarkColor =
      heroMarkStyles.getPropertyValue('--hero-mark').trim() ||
      heroMarkStyles.getPropertyValue('--glass-gray-text').trim() ||
      '#737b85';
    const heroMarkAlpha =
      parseFloat(heroMarkStyles.getPropertyValue('--hero-mark-alpha')) || 0.5;

    let renderer;

    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance'
      });
    } catch (_error) {
      markNoWebgl();
      return;
    }

    const scene = new THREE.Scene();
    let aspect = 1;
    const cameraDistance = 5.35;
    const camera = new THREE.OrthographicCamera(
      -cameraDistance * aspect,
      cameraDistance * aspect,
      cameraDistance,
      -cameraDistance,
      0.01,
      100
    );
    camera.position.set(0, -4, 7);
    camera.lookAt(0, 0, 0);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(2, 2);

    const displacement = new THREE.Vector3(999, 999, 0);
    const displacementTarget = new THREE.Vector3(999, 999, 0);

    function buildTexture({ shadow }) {
      const textureCanvas = document.createElement('canvas');
      textureCanvas.width = 1024;
      textureCanvas.height = 1024;

      const ctx = textureCanvas.getContext('2d');
      if (!ctx) {
        return null;
      }

      ctx.clearRect(0, 0, textureCanvas.width, textureCanvas.height);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const markX = textureCanvas.width * 0.5;
      const markY = textureCanvas.height * 0.32;
      const markFont = '700 560px "Space Grotesk", sans-serif';

      if (shadow) {
        ctx.fillStyle = `rgba(0, 0, 0, ${SHADOW_ALPHA})`;
        ctx.filter = `blur(${SHADOW_BLUR}px)`;
        ctx.font = markFont;
        ctx.fillText('/>', markX, markY + 14);
        ctx.filter = 'none';
      } else {
        ctx.fillStyle = heroMarkColor;
        ctx.globalAlpha = heroMarkAlpha;
        ctx.font = markFont;
        ctx.fillText('/>', markX, markY);
        ctx.globalAlpha = 1;
      }

      const texture = new THREE.CanvasTexture(textureCanvas);
      texture.generateMipmaps = false;
      texture.minFilter = THREE.LinearFilter;
      texture.magFilter = THREE.LinearFilter;
      texture.needsUpdate = true;

      return texture;
    }

    const textTexture = buildTexture({ shadow: false });
    const shadowTexture = buildTexture({ shadow: true });

    if (!textTexture || !shadowTexture) {
      renderer.dispose();
      markNoWebgl();
      return;
    }

    const geometry = new THREE.PlaneGeometry(16.8, 16.8, 180, 180);

    const shadowMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uTexture: { value: shadowTexture },
        uDisplacement: { value: displacement },
        uRadius: { value: EFFECT_RADIUS },
        uOpacity: { value: SHADOW_OPACITY }
      },
      vertexShader: `
      varying vec2 vUv;
      varying float vDist;
      uniform vec3 uDisplacement;

      void main() {
        vUv = uv;
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vDist = length(uDisplacement - worldPosition.xyz);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
      fragmentShader: `
      varying vec2 vUv;
      varying float vDist;
      uniform sampler2D uTexture;
      uniform float uRadius;
      uniform float uOpacity;

      void main() {
        vec4 color = texture2D(uTexture, vUv);
        if (color.a < 0.02) {
          discard;
        }

        if (vDist < uRadius) {
          float fade = smoothstep(0.0, uRadius * 1.2, vDist);
          color.a *= fade;
        }
        color.a *= uOpacity;
        gl_FragColor = color;
      }
    `,
      transparent: true,
      depthWrite: false
    });

    const symbolMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uTexture: { value: textTexture },
        uDisplacement: { value: displacement },
        uRadius: { value: EFFECT_RADIUS },
        uDepth: { value: EFFECT_DEPTH }
      },
      vertexShader: `
      varying vec2 vUv;
      uniform vec3 uDisplacement;
      uniform float uRadius;
      uniform float uDepth;

      float easeInOutCubic(float x) {
        return x < 0.5 ? 4.0 * x * x * x : 1.0 - pow(-2.0 * x + 2.0, 3.0) / 2.0;
      }

      float mapValue(float value, float min1, float max1, float min2, float max2) {
        return min2 + (value - min1) * (max2 - min2) / (max1 - min1);
      }

      void main() {
        vUv = uv;
        vec3 newPosition = position;

        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        float dist = length(uDisplacement - worldPosition.xyz);

        if (dist < uRadius) {
          float mapped = mapValue(dist, 0.0, uRadius, 1.0, 0.0);
          float influence = easeInOutCubic(mapped) * uDepth;
          newPosition.z += influence;
        }

        gl_Position = projectionMatrix * modelViewMatrix * vec4(newPosition, 1.0);
      }
    `,
      fragmentShader: `
      varying vec2 vUv;
      uniform sampler2D uTexture;

      void main() {
        vec4 color = texture2D(uTexture, vUv);
        if (color.a < 0.02) {
          discard;
        }

        gl_FragColor = color;
      }
    `,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide
    });

    const shadowPlane = new THREE.Mesh(geometry, shadowMaterial);
    shadowPlane.position.set(0, -0.22, -0.22);
    shadowPlane.rotation.z = BASE_ROTATION;
    scene.add(shadowPlane);

    const symbolPlane = new THREE.Mesh(geometry, symbolMaterial);
    symbolPlane.rotation.z = BASE_ROTATION;
    scene.add(symbolPlane);

    const hitPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(500, 500),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 })
    );
    scene.add(hitPlane);

    function updatePointer(event) {
      const rect = wrap.getBoundingClientRect();
      const left = rect.left - PROXIMITY_PADDING;
      const top = rect.top - PROXIMITY_PADDING;
      const width = rect.width + PROXIMITY_PADDING * 2;
      const height = rect.height + PROXIMITY_PADDING * 2;

      const isNear =
        event.clientX >= left &&
        event.clientX <= left + width &&
        event.clientY >= top &&
        event.clientY <= top + height;

      if (!isNear) {
        resetPointer();
        return;
      }

      const x = (event.clientX - left) / width;
      const y = (event.clientY - top) / height;

      pointer.x = x * 2 - 1;
      pointer.y = -(y * 2 - 1);

      raycaster.setFromCamera(pointer, camera);
      const intersects = raycaster.intersectObject(hitPlane);

      if (intersects.length > 0) {
        const point = intersects[0].point;
        displacementTarget.set(point.x, point.y, point.z);
      }
    }

    function resetPointer() {
      displacementTarget.set(999, 999, 0);
    }

    function onPointerDown(event) {
      if (event.pointerId !== undefined && interactionRegion.setPointerCapture) {
        try {
          interactionRegion.setPointerCapture(event.pointerId);
        } catch (_err) {
          // Ignore pointer capture failures on unsupported browsers.
        }
      }
      updatePointer(event);
    }

    function onPointerUp(event) {
      if (event.pointerId !== undefined && interactionRegion.releasePointerCapture) {
        try {
          interactionRegion.releasePointerCapture(event.pointerId);
        } catch (_err) {
          // Ignore pointer capture failures on unsupported browsers.
        }
      }
      resetPointer();
    }

    function resize() {
      const rect = wrap.getBoundingClientRect();
      const width = Math.max(1, Math.floor(rect.width));
      const height = Math.max(1, Math.floor(rect.height));

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, useDesktopSubtle ? 1 : 1.75));
      renderer.setSize(width, height, false);

      aspect = width / height;
      camera.left = -cameraDistance * aspect;
      camera.right = cameraDistance * aspect;
      camera.top = cameraDistance;
      camera.bottom = -cameraDistance;
      camera.updateProjectionMatrix();
    }

    let animFrameId = null;
    let isAnimating = false;

    function animate() {
      if (!isAnimating) return;
      displacement.lerp(displacementTarget, EFFECT_LERP);
      renderer.render(scene, camera);
      animFrameId = requestAnimationFrame(animate);
    }

    function startAnimation() {
      if (isAnimating) return;
      isAnimating = true;
      animFrameId = requestAnimationFrame(animate);
    }

    function stopAnimation() {
      isAnimating = false;
      if (animFrameId !== null) {
        cancelAnimationFrame(animFrameId);
        animFrameId = null;
      }
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        stopAnimation();
      } else {
        startAnimation();
      }
    });

    let resizeTicking = false;

    function onResize() {
      if (resizeTicking) return;
      resizeTicking = true;
      requestAnimationFrame(() => {
        resize();
        resizeTicking = false;
      });
    }

    interactionRegion.addEventListener('pointerenter', updatePointer);
    interactionRegion.addEventListener('pointerdown', onPointerDown);
    interactionRegion.addEventListener('pointermove', updatePointer);
    interactionRegion.addEventListener('pointerup', onPointerUp);
    interactionRegion.addEventListener('pointercancel', onPointerUp);
    interactionRegion.addEventListener('pointerleave', resetPointer);
    window.addEventListener('resize', onResize);

    resize();
    startAnimation();
    wrap.classList.remove('webgl-pending');
    wrap.classList.add('is-ready');
  }

  brandFontReady.then(() => {
    if (typeof THREE === 'undefined') {
      loadThreeFallback()
        .then(boot)
        .catch(markNoWebgl);
      return;
    }

    boot();
  });
})();

// Scroll reveal animation
(function () {
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const style = document.createElement('style');
  style.textContent = [
    '.reveal{opacity:0;transform:translateY(22px);transition:opacity 440ms ease,transform 440ms ease}',
    '.reveal.is-visible{opacity:1;transform:translateY(0)}'
  ].join('');
  document.head.appendChild(style);

  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );

  document
    .querySelectorAll('.project-card, .service-card, .section-heading, .about-block p, .contact-block p')
    .forEach(function (el) {
      el.classList.add('reveal');
      observer.observe(el);
    });
})();

// Promo reel of a Work card: opens over the page and downloads only on click.
// Without JS (or <dialog>) the link simply opens the video file.
(function () {
  const dialog = document.querySelector('#reel-dialog');
  if (!dialog || !dialog.showModal) return;
  const video = dialog.querySelector('video');

  document.querySelectorAll('[data-reel-poster]').forEach(function (link) {
    link.addEventListener('click', function (event) {
      if (event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      dialog.setAttribute('aria-label', link.dataset.reelTitle + ' promo reel');
      if (video.src !== link.href) {
        video.poster = link.dataset.reelPoster;
        video.src = link.href;
      }
      dialog.showModal();
      const started = video.play();
      if (started) started.catch(function () {});
    });
  });

  dialog.addEventListener('click', function (event) {
    if (event.target !== video) dialog.close();
  });
  dialog.addEventListener('close', function () {
    video.pause();
    video.currentTime = 0;
  });
})();
