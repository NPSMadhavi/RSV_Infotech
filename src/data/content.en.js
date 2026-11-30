/* All page copy lives here.
   Headline "tokens": { text, hl } segments and { br } line breaks.
   br: 'always' | 'mobile' (phones only) | 'desktop' (≥821px only).
   hl: true → the phrase finishes in the brand accent colour. */

export const nav = {
  links: [
    { label: "Home", href: "/" },
    { label: "About Us", href: "/about" },
    { label: "Services", href: "/services" },
    { label: "Contact", href: "/contact" },
  ],
  cta: {
    label: "Get Free IT Consultation",
    short: "Free IT Consultation",
    href: "/contact",
  },
};

/* Nav language switcher (components/LanguageSwitcher.jsx). Labels are in each language's own script.
   The site copy is English-only until translations are added. */
export const languages = [
  { code: "en", label: "English", short: "EN" },
  { code: "zh", label: "\u4e2d\u6587", short: "\u4e2d\u6587" },
  { code: "ms", label: "Melayu", short: "MS" },
  {
    code: "ta",
    label: "\u0ba4\u0bae\u0bbf\u0bb4\u0bcd",
    short: "\u0ba4\u0bae\u0bbf\u0bb4\u0bcd",
  },
];

export const hero = {
  eyebrow: "Singapore's Trusted IT Partner Since 2008",
headline: [
  { text: "Custom Software. " },
  { text: "Smarter IT.", hl: true },
  { br: "always" },
  { text: "Built Around " },
  { text: "Your Business" },
],
  sub: "From cybersecurity and cloud infrastructure to AI automation — RSV Infotech delivers end-to-end IT solutions that keep Singapore businesses competitive and secure.",
  cta: { label: "Get Free IT Consultation", href: "/contact" },
};

export const about = {
  eyebrow: "About us",
  statement: [
    { text: "RSV Infotech Pte Ltd", orange: true },
    {
      text: " is a Singapore-based IT Solutions Provider established in 2008 with over ",
    },
    { text: "15 years of industry experience.", orange: true },
    { text: " We specialize in " },
    { text: "Managed IT Services," },
    { text: " Cloud Computing, VoIP, " },
    { text: "Networking," },
    {
      text: " IT Security, Data Backup & Recovery, Custom Software Development, and ",
    },
    { text: "AI-powered automation.", orange: true },
  ],
  cta: { label: "Discover More", href: "/about" },
  // y = where each point sits on the curve (0 top … 1 bottom of the band)
  stats: [
    { count: 15, suffix: "+", label: "Years of experience", y: 0.3 },
    { count: 100, suffix: "+", label: "Clients", y: 0.62 },
    { text: "24/7", label: "Support available", y: 0.84 },
    { count: 8, suffix: "", label: "IT services", y: 0.76 },
  ],
};

export const services = {
  eyebrow: "Our services",
  headline: [
    { text: "The Right Technology for " },
    { br: "desktop" },
    { text: "Every Stage of Growth" },
  ],
  // x = left offset on desktop · speed = parallax rate · theme = card colour
  items: [
    {
      slug: "custom-software",
      title: "Custom Software Development",
      page: "/services/custom-software-development",
      body: "Create tailored digital applications that streamline workflows and address your unique business requirements.",
      icon: "code",
      theme: "blue",
      x: 5,
      speed: 0.06,
    },
    {
      slug: "managed-it",
      page: "/services/managed-it-services",
      title: "Managed IT Services",
      body: "Keep your business running smoothly with proactive IT management, system monitoring, maintenance and technical support.",
      icon: "server",
      theme: "orange",
      x: 58,
      speed: -0.04,
    },
    {
      slug: "cloud",
      page: "/services/cloud-computing-hosting",
      title: "Cloud Computing & Hosting",
      body: "Build a flexible and scalable IT environment with cloud infrastructure, hosting and migration solutions.",
      icon: "cloud",
      theme: "sky",
      x: 30,
      speed: 0.07,
    },
    {
      slug: "voip",
      page: "/services/voip-ip-telephony",
      title: "VoIP & IP Telephony",
      body: "Improve business communication with modern voice systems and unified communication solutions.",
      icon: "phone",
      theme: "white",
      x: 67,
      speed: -0.05,
    },
    {
      slug: "it-security",
      page: "/services/it-security",
      title: "IT Security",
      body: "Protect your business systems, networks and sensitive information with comprehensive security solutions.",
      icon: "shield",
      theme: "blue",
      x: 8,
      speed: 0.05,
    },
    {
      slug: "backup-recovery",
      page: "/services/data-backup-recovery",
      title: "Data Backup & Recovery",
      body: "Safeguard critical business data and maintain operational continuity with dependable backup and recovery strategies.",
      icon: "backup",
      theme: "orange",
      x: 55,
      speed: -0.06,
    },
    {
      slug: "ai-automation",
      page: "/services/ai-powered-business-automation",
      title: "AI-Powered Business Automation",
      body: "Use intelligent technologies to automate repetitive processes, improve productivity and make data-driven decisions.",
      icon: "ai",
      theme: "sky",
      x: 26,
      speed: 0.07,
    },
    {
      slug: "firewall-vpn",
      page: "/services/firewall-vpn-solutions",
      title: "Firewall & VPN Solutions",
      body: "Secure your business network and enable protected remote connectivity with reliable firewall and VPN solutions.",
      icon: "firewall",
      theme: "white",
      x: 64,
      speed: -0.04,
    },
  ],
};

export const why = {
  eyebrow: "Why choose us",
  headline: [
    { text: "More Than " },
    { text: "IT Services. " },
    { br: "always" },
    { text: "A Technology Partner " },
    { br: "always" },
    { text: "You Can Rely On" },
  ],
  video: {
    src: "/why.mp4",
    poster: "/why-poster.jpg",
    label:
      "Footage of an IT team at work, code on screen, a server room and a security dashboard",
  },
  items: [
    {
      title: "Cutting-edge Technology",
      body: "Leveraging the latest innovations including AI, cloud, and advanced security.",
    },
    {
      title: "Tailored Solutions",
      body: "Customized IT services designed specifically for your business needs.",
    },
    {
      title: "Proven Track Record",
      body: "Established history of successful implementations and satisfied clients.",
    },
  ],
};

export const contact = {
  eyebrow: "Contact",
  headline: [
    { text: "Let's Build a Smarter " },
    { br: "always" },
    { text: "Technology Future " },
    { br: "always" },
    { text: "Together.", hl: true },
  ],
  email: "connectme@myrsv.com",
  details: [
    {
      label: "Address",
      lines: [
        "10 Ubi Crescent, #07-52,",
        "Ubi Tech Park Lobby C,",
        "Singapore 408564",
      ],
      href: "https://maps.google.com/?q=10+Ubi+Crescent+%2307-52+Ubi+Tech+Park+Singapore+408564",
    },
    {
      label: "Phone",
      links: [
        { text: "+65 6229 7788" },
        { text: "+65 8860 2526" },
      ],
    },
    { label: "Business hours", lines: ["Mon – Fri", "9:00 AM – 6:00 PM SGT"] },
  ],
  badge: {
    title: ["Let's", "talk"],
    caption: "",
    ring: ["SEND MESSAGE", "SINGAPORE SINCE 2008", "GET FREE IT CONSULTATION"],
    href: "/contact",
  },
};

export const footer = {
  blurb:
    "Singapore's trusted IT partner since 2008. Delivering innovative technology solutions for businesses.",
  social: [
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/company/rsv-infotech",
      icon: "linkedin",
    },
    {
      label: "Facebook",
      href: "https://www.facebook.com/rsvinfotechsg",
      icon: "facebook",
    },
  ],
  quickLinks: [
    { label: "Home", href: "/" },
    { label: "About Us", href: "/about" },
    { label: "Services", href: "/services" },
    { label: "Why Choose Us", href: "/#why" },
    { label: "Contact", href: "/contact" },
  ],
  services: [
    { label: "IT Services", href: "/services/managed-it-services" },
    { label: "IT Networking", href: "/services/firewall-vpn-solutions" },
    { label: "IT Security", href: "/services/it-security" },
    { label: "Data Backup & Recovery", href: "/services/data-backup-recovery" },
    { label: "Cloud Technologies", href: "/services/cloud-computing-hosting" },
    { label: "VoIP Services", href: "/services/voip-ip-telephony" },
    {
      label: "Software Development",
      href: "/services/custom-software-development",
    },
    { label: "AI Solutions", href: "/services/ai-powered-business-automation" },
  ],
  legal: [
    { label: "Privacy Policy", href: "/privacy-policy" },
    { label: "Terms of Service", href: "/terms-of-service" },
  ],
  tagline: "Singapore • Since 2008",
  company: "RSV Infotech Pte Ltd",
  wordmark: "RSV INFOTECH",
};

/* Services page (/services): headline + hover list.
   labels = short caption on each preview tile · tiles = preview colour per service. */
export const servicesPage = {
  back: { label: "Back to home", href: "/" },
  eyebrow: "Our services",
  headline: [
    { text: "The Right Technology for " },
    { br: "desktop" },
    { text: "Every Stage of Growth." },
  ],
  labels: [
    "Development",
    "Managed IT",
    "Cloud",
    "Telephony",
    "Security",
    "Backup",
    "Automation",
    "Network",
  ],
  tiles: ["t1", "t2", "t3", "t1", "t2", "t3", "t1", "t2"],
};

/* About page (/about): about.statement as the centred lead + stats (about.stats), the home
   page video, mission, core expertise, then the home page video (why.video) and why.items. */
export const aboutPage = {
  back: { label: "Back to home", href: "/" },
  eyebrow: "About us",
  // one short line under each stat, same order as about.stats — placeholder copy, client to approve
  statDesc: [
    "Serving Singapore businesses since 2008.",
    "Enterprises and SMEs supported across Singapore.",
    "Help when you need it, around the clock.",
    "From managed IT and cloud to security and AI automation.",
  ],
  mission: {
    eyebrow: "Our mission",
    text: "Our mission is to help businesses stay ahead of the curve through technology-driven strategies, leveraging innovation, and ensuring secure, reliable infrastructure.",
  },
  expertise: {
    eyebrow: "Our core expertise",
    headline: [
      { text: "The Capabilities Behind " },
      { br: "desktop" },
      { text: "Every Solution We Deliver." },
    ],
    // icon = key in components/serviceArt ICONS · body is placeholder copy (from the service
    // descriptions), client to approve
    items: [
      {
        title: "IT Infrastructure",
        icon: "server",
        body: "Networks, servers and workplace systems designed, monitored and maintained so your operations keep running.",
      },
      {
        title: "Cloud Solutions",
        icon: "cloud",
        body: "Cloud infrastructure, hosting and migration that give your business a flexible, scalable IT environment.",
      },
      {
        title: "Cybersecurity",
        icon: "shield",
        body: "Layered protection for your systems, networks and sensitive data, backed by dependable backup and recovery.",
      },
      {
        title: "AI Development",
        icon: "ai",
        body: "AI-powered automation that takes repetitive work off your team and turns your data into faster decisions.",
      },
    ],
  },
  // Why choose us cards (same order as why.items): icon = serviceArt ICONS key,
  // tag = footer label (placeholder copy, client to approve)
  whyCards: [
    { icon: "ai", tag: "AI · Cloud · Security", theme: "blue" },
    { icon: "code", tag: "Built around you", theme: "orange" },
    { icon: "shield", tag: "Since 2008", theme: "navy" },
  ],
  whyHeadline: [
    { text: "More Than IT Services." },
    { br: "desktop" },
    { text: " A Technology Partner You Can Rely On." },
  ],
};

/* Consultation pop-up (components/ConsultModal.jsx) — opened by the "Get Free IT Consultation"
   buttons and the "Let's talk" badge. The form fields come from contactPage.form. */
export const consultModal = {
  eyebrow: "Let\u2019s talk",
  title: "Get Your Free IT Consultation",
  sub: "Tell us what you need help with and our team will get back to you.",
};

/* Contact page (/contact). Phone, email, address and hours come from `contact` above. */
export const contactPage = {
  back: { label: "Back to home", href: "/" },
  eyebrow: "Contact us",
  headline: [{ text: "Let’s Build a Smarter Technology Future Together." }],
  // placeholder copy, client to approve
  sub: "Tell us what you need help with, from managed IT and cloud to security and custom software, and our team will get back to you.",
  form: {
    title: "Get Your Free IT Consultation",
    fields: [
      {
        id: "name",
        label: "Name",
        type: "text",
        placeholder: "Your full name",
        autoComplete: "name",
      },
      {
        id: "email",
        label: "Email address",
        type: "email",
        placeholder: "We’ll get back to you here",
        autoComplete: "email",
      },
      {
        id: "phone",
        label: "Phone",
        type: "tel",
        placeholder: "So we can call you back",
        autoComplete: "tel",
        optional: true,
      },
      {
        id: "message",
        label: "Your message",
        type: "textarea",
        placeholder: "Tell us what you need help with",
      },
    ],
    submit: "Send Message",
    note: "Protected by Google reCAPTCHA v3. Privacy & Terms.",
    subject: "IT consultation enquiry from",
  },
  direct: {
    title: "Prefer a Direct Approach?",
    hours: "Mon – Fri: 9:00 AM – 6:00 PM SGT",
  },
  office: {
    title: "Visit Our Office",
    address: "10 Ubi Crescent, #07-52, Ubi Tech Park Lobby C, Singapore 408564",
    directions: {
      label: "Get Directions",
      href: "https://www.google.com/maps/search/?api=1&query=10+Ubi+Crescent+%2307-52+Ubi+Tech+Park+Singapore+408564",
    },
  },
};

/* Hero layer model: five stacked layers that split apart on hover (on touch screens,
   when scrolled into view). Bottom (01) to top (05); each card links to a service. */
export const heroModel = {
  label: "How our IT layers fit together",
  hint: "Hover to see how it works",
  layers: [
    {
      no: "01",
      title: "Connectivity",
      sub: "Networking · VoIP · Firewall & VPN",
      icons: [
        "nodes",
        "phone",
        "swap"
      ],
      href: "/services/firewall-vpn-solutions"
    },
    {
      no: "02",
      title: "Cloud & Data",
      sub: "Hosting · Backup · Recovery",
      icons: [
        "cloud",
        "db",
        "lock"
      ],
      href: "/services/cloud-computing-hosting"
    },
    {
      no: "03",
      title: "Managed IT & Security",
      sub: "Monitoring · Protection · Support",
      tag: "Core layer",
      icons: [
        "shield",
        "gauge",
        "headset"
      ],
      href: "/services/managed-it-services"
    },
    {
      no: "04",
      title: "Software & Automation",
      sub: "Custom apps · AI · Workflows",
      icons: [
        "code",
        "brain",
        "cog"
      ],
      href: "/services/custom-software-development"
    },
    {
      no: "05",
      title: "Business Outcomes",
      sub: "Uptime · Insights · Growth",
      icons: [
        "chart",
        "trend",
        "star"
      ],
      href: "/services"
    }
  ]
};

/* Individual service pages (/services/:slug, pages/ServiceDetailPage.jsx).
   Add a service by adding an entry here and a `page` link on its services.items entry.
   icon = key in ServiceDetailPage ICONS. */
export const serviceDetails = {
  "custom-software-development": {
    meta: { title: "Custom Software Development — RSV Infotech" },
    back: { label: "Back to services", href: "/services" },
    eyebrow: "Our services",
    title: "Custom Software Development",
    lead: "In today’s rapidly evolving digital landscape, bespoke software solutions can give your business the competitive edge it needs. At RSV Infotech, we combine technical expertise with industry knowledge to deliver software that not only meets your current needs but is also built to scale with your business.",
    approach: {
      eyebrow: "Our approach",
      text: "Our expert development team follows industry best practices and employs the latest technologies to create robust, scalable, and secure software solutions. From requirement analysis and system architecture to development, testing, and deployment—we handle the entire software development lifecycle with precision and care.",
      visual: {
        kind: "code",
        title: "Modern Development Practices",
        sub: "Using cutting-edge technologies and methodologies",
      },
    },
    offerings: {
      eyebrow: "What we build",
      title: "Our Software Development Services",
      cols: 4,
      items: [
        {
          icon: "code",
          title: "Custom Software Development",
          body: "Tailored software solutions designed to address your unique business challenges and requirements.",
        },
        {
          icon: "globe",
          title: "Web Application Development",
          body: "Modern, responsive web applications built with the latest technologies to ensure performance and scalability.",
        },
        {
          icon: "mobile",
          title: "Mobile App Development",
          body: "Native and cross-platform mobile applications for iOS and Android that deliver outstanding user experiences.",
        },
        {
          icon: "db",
          title: "Database Solutions",
          body: "Robust database architecture and management to ensure data integrity, security, and performance.",
        },
        {
          icon: "api",
          title: "API Development & Integration",
          body: "Seamless integration of third-party applications and services with your existing systems.",
        },
        {
          icon: "branch",
          title: "DevOps Solutions",
          body: "Streamlined development processes, continuous integration, and deployment pipelines for faster time-to-market.",
        },
        {
          icon: "shield",
          title: "Application Security",
          body: "Comprehensive security testing and hardening to protect your applications and data from threats.",
        },
        {
          icon: "chart",
          title: "Data Analytics & Reporting",
          body: "Custom dashboards and reporting tools to transform your data into actionable business intelligence.",
        },
      ],
    },
    process: {
      kind: "steps",
      eyebrow: "How we work",
      title: "Our Development Process",
      steps: [
        {
          title: "Discovery & Requirements Analysis",
          body: "We work closely with you to understand your business processes, challenges, and objectives to define clear project requirements.",
        },
        {
          title: "Planning & System Architecture",
          body: "Our architects design a robust system architecture that ensures scalability, security, and optimal performance.",
        },
        {
          title: "Agile Development",
          body: "We follow agile methodologies with regular sprints and client reviews to ensure transparency and allow for adjustments during the development process.",
        },
        {
          title: "Quality Assurance & Testing",
          body: "Our rigorous testing processes ensure your software is reliable, secure, and performs optimally across all intended platforms.",
        },
        {
          title: "Deployment & Integration",
          body: "We handle the deployment process and ensure seamless integration with your existing systems and workflows.",
        },
        {
          title: "Maintenance & Support",
          body: "Our relationship doesn’t end at deployment. We provide ongoing support, maintenance, and updates to keep your software performing at its best.",
        },
      ],
    },
    band: {
      eyebrow: "Let’s talk",
      title: "Have a Software Idea? Let’s Build It Together.",
      sub: "Tell us about your project and our team will recommend the right approach for your business.",
      cta: "Get Free IT Consultation",
      call: "Prefer to talk?",
    },
  },
  "managed-it-services": {
    meta: { title: "Managed IT Services — RSV Infotech" },
    back: { label: "Back to services", href: "/services" },
    eyebrow: "Our services",
    title: "Managed IT Services",
    lead: "Our managed IT services provide comprehensive technology support for your business, allowing you to focus on core operations while we handle your IT infrastructure. We offer proactive monitoring, maintenance, and support to ensure your systems are always running optimally.",
    approach: {
      eyebrow: "Your IT team",
      text: "With RSV Infotech as your managed services provider, you gain a team of experienced IT professionals dedicated to maximizing your technology investments and minimizing costly downtime.",
      visual: { kind: "monitor" },
    },
    offerings: {
      label: "Key benefits",
      cols: 3,
      items: [
        {
          icon: "gauge",
          title: "Proactive Management",
          body: "We monitor your IT infrastructure 24/7, identifying and resolving issues before they impact your business operations.",
        },
        {
          icon: "clock",
          title: "Rapid Response Support",
          body: "Our technical support team is available whenever you need assistance, ensuring minimal downtime for your business.",
        },
        {
          icon: "shield",
          title: "System Security",
          body: "Comprehensive security measures to protect your data and systems from threats, including regular updates and patch management.",
        },
      ],
    },
    process: {
      kind: "grid",
      eyebrow: "How we work",
      title: "Our IT Service Approach",
      steps: [
        {
          icon: "wrench",
          title: "Preventative Maintenance",
          body: "Regular system health checks, updates, and optimization to prevent issues before they occur and extend the life of your technology investments.",
        },
        {
          icon: "bulb",
          title: "Technology Consulting",
          body: "Strategic guidance on technology decisions, helping you select and implement solutions that align with your business goals and budget.",
        },
        {
          icon: "headset",
          title: "Helpdesk Support",
          body: "Responsive technical assistance for your team, available through multiple channels to quickly resolve day-to-day technology challenges.",
        },
        {
          icon: "lock",
          title: "Data Protection",
          body: "Comprehensive backup and recovery solutions to safeguard your business data against loss, with regular testing to ensure recoverability.",
        },
      ],
    },
    band: {
      eyebrow: "Let’s talk",
      title: "Ready to Optimize Your IT Operations?",
      sub: "Contact our team today to discuss how our managed IT services can support your business needs and improve your technology experience.",
      cta: "Get Started",
      call: "Prefer to talk?",
    },
  },
  "cloud-computing-hosting": {
    meta: { title: "Cloud Computing & Hosting — RSV Infotech" },
    back: { label: "Back to services", href: "/services" },
    eyebrow: "Our services",
    title: "Cloud Computing & Hosting",
    lead: "Our cloud technology services help businesses leverage the power, scalability, and flexibility of cloud computing. We design and implement cloud solutions that transform how your business operates, improving efficiency and reducing costs.",
    approach: {
      eyebrow: "Your cloud partner",
      text: "With RSV Infotech as your cloud partner, you gain access to certified cloud experts who can guide your digital transformation journey from assessment and planning to migration and ongoing management.",
      visual: { kind: "cloud" },
    },
    offerings: {
      label: "Key benefits",
      cols: 3,
      items: [
        {
          icon: "cloud",
          title: "Cloud Migration",
          body: "Seamless migration of your applications, data, and infrastructure to the cloud with minimal disruption to your business operations.",
        },
        {
          icon: "db",
          title: "Cloud Infrastructure",
          body: "Design and management of scalable, secure cloud infrastructure tailored to your specific business requirements.",
        },
        {
          icon: "chart",
          title: "Cloud Optimization",
          body: "Continuous monitoring and optimization of your cloud environment to maximize performance while controlling costs.",
        },
      ],
    },
    band: {
      eyebrow: "Let’s talk",
      title: "Ready to Move to the Cloud?",
      sub: "Contact our cloud experts today to discuss how we can help your business leverage the benefits of cloud computing.",
      cta: "Discuss Cloud Solutions",
      call: "Prefer to talk?",
    },
  },
  "data-backup-recovery": {
    meta: {
      title: "Data Backup & Recovery | RSV Infotech",
      description:
        "Protect your critical business data with reliable backup, secure storage, disaster recovery and data recovery solutions from RSV Infotech.",
    },
    back: { label: "Back to services", href: "/services" },
    eyebrow: "Our services",
    title: "Data Backup & Recovery",
    lead: "Protect your critical business data with reliable backup and recovery solutions. We help businesses secure important information, recover lost data, and maintain business continuity with dependable data protection strategies.",
    approach: {
      eyebrow: "Your Data, Protected",
      text: "With RSV Infotech as your data protection partner, you gain peace of mind knowing your critical business information is protected through reliable backup strategies, secure storage solutions, and efficient recovery planning.",
      visual: { kind: "monitor" },
    },
    offerings: {
      label: "Key benefits",
      cols: 3,
      items: [
        {
          icon: "db",
          title: "Automated Data Backup",
          body: "Protect your business information with scheduled and automated backups. Keep your files, databases, applications, and critical business data securely backed up and ready for recovery when needed.",
        },
        {
          icon: "shield",
          title: "Disaster Recovery",
          body: "Minimize business disruption with structured disaster recovery solutions. Restore critical systems, applications, and data following unexpected failures, cyber incidents, or infrastructure disruptions.",
        },
        {
          icon: "db",
          title: "Data Recovery & Protection",
          body: "Recover important business information and strengthen data protection with reliable recovery procedures, secure storage practices, and continuous backup monitoring.",
        },
      ],
    },
    capabilities: {
      items: [
        {
          icon: "cloud",
          title: "Secure Cloud Backup",
          body: "Store business-critical data in secure cloud environments with flexible backup and storage solutions.",
        },
        {
          icon: "gauge",
          title: "Backup Monitoring & Management",
          body: "Monitor backup operations, identify failures, and maintain consistent backup processes to help ensure data availability.",
        },
        {
          icon: "branch",
          title: "Business Continuity Planning",
          body: "Develop practical recovery strategies to reduce downtime and help your business continue operating during unexpected disruptions.",
        },
      ],
    },
    why: {
      eyebrow: "Why RSV Infotech",
      title: "Why Choose RSV Infotech?",
      items: [
        "Reliable backup and recovery strategies.",
        "Protection for critical business information.",
        "Flexible on-premises and cloud backup options.",
        "Proactive backup monitoring and management.",
        "Structured disaster recovery planning.",
        "Professional technical support and assistance.",
      ],
    },
    band: {
      eyebrow: "Let's Protect Your Business",
      title: "Keep Your Business Data Safe and Secure.",
      sub: "Don't leave your critical business information unprotected. Connect with our experts to explore reliable backup and recovery solutions that help safeguard your data and maintain business continuity.",
      cta: "Discuss Backup Solutions",
      call: "Prefer to talk?",
    },
  },
  "voip-ip-telephony": {
    meta: { title: "VoIP & IP Telephony — RSV Infotech" },
    back: { label: "Back to services", href: "/services" },
    eyebrow: "Our services",
    title: "VoIP & IP Telephony",
    lead: "Our VoIP services provide modern voice communication solutions that enhance collaboration while reducing costs. We design and implement flexible phone systems that adapt to your business needs while offering advanced features traditional systems can’t match.",
    approach: {
      eyebrow: "Your VoIP partner",
      text: "With RSV Infotech as your VoIP partner, you gain reliable, feature-rich communication tools that integrate seamlessly with your business operations and support remote work capabilities.",
      visual: { kind: "voice" },
    },
    offerings: {
      label: "Key benefits",
      cols: 3,
      items: [
        {
          icon: "phone",
          title: "IP Phone Systems",
          body: "Complete VoIP phone system solutions with advanced features like auto-attendant, call routing, voicemail-to-email, and more.",
        },
        {
          icon: "mobile",
          title: "Unified Communications",
          body: "Integrated solutions that combine voice, video, messaging, and presence for seamless communication across your organization.",
        },
        {
          icon: "globe",
          title: "SIP Trunking",
          body: "Connect your existing phone system to the internet with SIP trunking services, reducing costs while adding flexibility.",
        },
      ],
    },
    band: {
      eyebrow: "Let’s talk",
      title: "Ready to Modernize Your Business Communications?",
      sub: "Contact our VoIP experts today to discuss how we can help your business implement modern voice communication solutions.",
      cta: "Discuss VoIP Solutions",
      call: "Prefer to talk?",
    },
  },
  "it-security": {
    meta: { title: "IT Security — RSV Infotech" },
    back: { label: "Back to services", href: "/services" },
    eyebrow: "Our services",
    title: "IT Security",
    lead: "In today’s digital landscape, cybersecurity is not optional. Our IT security services provide comprehensive protection for your business against evolving cyber threats, ensuring your data, systems, and reputation remain secure.",
    approach: {
      eyebrow: "Your security partner",
      text: "With RSV Infotech as your security partner, you gain access to advanced threat protection, proactive monitoring, and rapid incident response to safeguard your business assets.",
      visual: {
        kind: "shield",
        title: "Advanced Threat Protection",
        sub: "Enterprise-grade security for modern businesses",
      },
    },
    offerings: {
      label: "Key benefits",
      cols: 3,
      items: [
        {
          icon: "shield",
          title: "Network Security",
          body: "Comprehensive protection for your network infrastructure, including firewalls, intrusion detection, and secure access controls.",
          bullets: [
            "Advanced firewall protection",
            "Intrusion detection systems",
            "24/7 network monitoring",
          ],
        },
        {
          icon: "lock",
          title: "Data Protection",
          body: "Advanced solutions to secure your sensitive data, including encryption, access controls, and data loss prevention measures.",
          bullets: [
            "End-to-end data encryption",
            "Secure access management",
            "Data loss prevention",
          ],
        },
        {
          icon: "doc",
          title: "Threat Management",
          body: "Proactive monitoring and rapid response to security incidents, keeping your business protected against emerging threats.",
          bullets: [
            "Real-time threat monitoring",
            "Incident response planning",
            "Vulnerability assessments",
          ],
        },
      ],
    },
    stats: [
      { value: "5,000+", label: "Threats blocked monthly" },
      { value: "250+", label: "Protected businesses" },
      { value: "99%", label: "Success rate" },
      { value: "15", label: "Years experience" },
    ],
    tiles: [
      {
        art: "encrypt",
        title: "Data Encryption",
        sub: "Protecting your sensitive information",
      },
      {
        art: "protect",
        title: "Active Protection",
        sub: "Real-time monitoring and defense",
      },
      {
        art: "comply",
        title: "Compliance & Auditing",
        sub: "Meeting industry regulations and standards",
      },
    ],
    chips: {
      title: "Common Threats We Protect Against",
      items: [
        { icon: "alert", label: "Ransomware" },
        { icon: "eye", label: "Phishing" },
        { icon: "code2", label: "Zero-day Exploits" },
        { icon: "speed", label: "DDoS Attacks" },
      ],
    },
    band: {
      eyebrow: "Let’s talk",
      title: "Ready to Secure Your Business?",
      sub: "Contact our security experts today to discuss how we can help protect your business from cybersecurity threats.",
      cta: "Speak to Security Experts",
      call: "Prefer to talk?",
    },
  },
  "ai-powered-business-automation": {
    meta: { title: "AI-Powered Business Automation — RSV Infotech" },
    back: { label: "Back to services", href: "/services" },
    eyebrow: "Our services",
    title: "AI-Powered Business Automation",
    lead: "Artificial Intelligence is no longer just a futuristic concept—it’s a powerful tool that’s transforming businesses across every industry. At RSV Infotech, we develop practical AI solutions that solve real business challenges, automate processes, and deliver measurable ROI.",
    approach: {
      eyebrow: "Our AI team",
      text: "Our team of AI specialists, data scientists, and engineers work together to design and implement AI systems that are not only technologically advanced but also aligned with your specific business objectives.",
      visual: { kind: "neural" },
    },
    offerings: {
      eyebrow: "What we build",
      title: "Our AI Services",
      cols: 4,
      items: [
        {
          icon: "brain",
          title: "Machine Learning Solutions",
          body: "Custom ML models that learn from your data to make predictions, identify patterns, and provide actionable insights.",
        },
        {
          icon: "trend",
          title: "Predictive Analytics",
          body: "Advanced analytics solutions that forecast trends, customer behavior, and business outcomes to drive strategic decision-making.",
        },
        {
          icon: "chat",
          title: "Intelligent Chatbots",
          body: "Conversational AI assistants that enhance customer service, automate support, and improve user engagement.",
        },
        {
          icon: "camera",
          title: "Computer Vision",
          body: "Image and video analysis solutions for object detection, facial recognition, and visual inspection automation.",
        },
        {
          icon: "text",
          title: "Natural Language Processing",
          body: "Text analysis solutions that understand sentiment, classify content, and extract valuable information from unstructured data.",
        },
        {
          icon: "cog",
          title: "AI for Process Automation",
          body: "Intelligent process automation that reduces manual tasks, minimizes errors, and increases operational efficiency.",
        },
        {
          icon: "star",
          title: "AI-Powered Recommendations",
          body: "Recommendation engines that suggest relevant products, content, or actions to enhance user experience and increase conversions.",
        },
        {
          icon: "flask",
          title: "AI Research & Development",
          body: "Collaborative AI research to explore innovative applications of artificial intelligence for your specific industry challenges.",
        },
      ],
    },
    why: {
      eyebrow: "Why AI",
      title: "Why Choose AI Solutions?",
      items: [
        "Make faster, data-driven decisions with predictive analytics",
        "Automate repetitive tasks and free up human resources",
        "Personalize customer experiences at scale",
        "Extract insights from unstructured data (text, images, etc.)",
        "Gain competitive advantage through innovation",
      ],
    },
    process: {
      kind: "steps",
      eyebrow: "How we work",
      title: "Our AI Approach",
      sub: "We follow a proven methodology to ensure your AI initiative delivers tangible business value.",
      steps: [
        {
          title: "Business Understanding",
          body: "We start by defining clear business objectives and KPIs.",
        },
        {
          title: "Data Assessment",
          body: "We evaluate available data sources and quality requirements.",
        },
        {
          title: "Solution Design",
          body: "We architect a solution that balances sophistication with practicality.",
        },
        {
          title: "Model Development",
          body: "We develop and train AI models using your data.",
        },
        {
          title: "Integration & Deployment",
          body: "We seamlessly integrate AI capabilities into your systems.",
        },
        {
          title: "Monitoring & Optimization",
          body: "We continuously improve the AI system based on real-world performance.",
        },
      ],
    },
    band: {
      eyebrow: "Let’s talk",
      title: "Ready to Leverage AI for Your Business?",
      sub: "Contact our AI experts today to discuss how intelligent solutions can drive growth, efficiency, and innovation for your organization.",
      cta: "Schedule a Discovery Call",
      call: "Prefer to talk?",
    },
  },
  "firewall-vpn-solutions": {
    meta: {
      title: "Firewall & VPN Solutions — RSV Infotech"
    },
    back: {
      label: "Back to services",
      href: "/services"
    },
    eyebrow: "Our services",
    title: "Firewall & VPN Solutions",
    lead: "Our IT networking services provide the foundation for your business technology, ensuring reliable connectivity, optimal performance, and robust security for your data and applications.",
    approach: {
      eyebrow: "Your networking partner",
      text: "With RSV Infotech as your networking partner, you gain access to certified network engineers with extensive experience designing, implementing, and managing enterprise-grade networks for businesses of all sizes.",
      visual: {
        kind: "network"
      }
    },
    offerings: {
      label: "Key benefits",
      cols: 3,
      items: [
        {
          icon: "nodes",
          title: "Network Infrastructure",
          body: "Design and implementation of reliable network infrastructure tailored to your business requirements and future growth plans."
        },
        {
          icon: "wifi",
          title: "Wireless Solutions",
          body: "Secure, high-performance wireless networks with complete coverage for your facility and support for modern devices."
        },
        {
          icon: "swap",
          title: "Firewall & VPN",
          body: "Advanced security solutions to protect your network perimeter and enable secure remote access for your team."
        }
      ]
    },
    process: {
      kind: "grid",
      eyebrow: "How we work",
      title: "Our Networking Expertise",
      steps: [
        {
          icon: "search",
          title: "Network Assessment",
          body: "Comprehensive evaluation of your existing network infrastructure to identify performance bottlenecks, security vulnerabilities, and opportunities for improvement."
        },
        {
          icon: "pulse",
          title: "Network Monitoring",
          body: "Proactive 24/7 monitoring of your network infrastructure to ensure optimal performance, early problem detection, and rapid resolution of issues."
        },
        {
          icon: "route",
          title: "SD-WAN Implementation",
          body: "Modern software-defined wide area network solutions that improve performance, enhance security, and reduce costs for multi-location businesses."
        },
        {
          icon: "shield",
          title: "Network Security",
          body: "Advanced security measures including next-generation firewalls, intrusion detection, and prevention systems to protect your network from threats."
        }
      ]
    },
    band: {
      eyebrow: "Let’s talk",
      title: "Ready to Upgrade Your Network?",
      sub: "Contact our networking experts today to discuss how we can help improve your connectivity, security, and performance.",
      cta: "Get Network Assessment",
      call: "Prefer to talk?"
    }
  },
};

serviceDetails["backup-recovery"] = serviceDetails["data-backup-recovery"];
