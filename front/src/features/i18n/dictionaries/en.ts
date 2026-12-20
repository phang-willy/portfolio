import type { Dictionary } from "@/features/i18n/dictionaries/fr";

export const en: Dictionary = {
  meta: {
    homeTitle: "Portfolio - Full-stack developer",
    homeDescription: "Portfolio - Full-stack developer",
    legalsTitle: "Legal notice",
    legalsDescription:
      "Legal information about this site: publisher, hosting, and terms of use.",
    stacksMarqueeAria: "Technologies and tools - scrolling skills strip",
  },
  a11y: {
    opensInNewWindow: "opens in a new window",
    scrollTop: "Back to top",
    loading: "Loading the page",
    loadingFailed: "The page did not finish loading.",
    loadingRetry: "Try again",
  },
  nav: {
    homeSr: "Home",
    projects: "Projects",
    contact: "Contact",
    openMenu: "Open menu",
    menuSr: "Open menu",
    closeMenu: "Close menu",
    closeMenuSr: "Close menu",
  },
  footer: {
    legals: "Legal notice",
    contact: "Contact",
    home: "Home",
    projects: "Projects",
    tagline:
      "Full-stack developer based in Paris. I build marketing sites, business apps, extensions and e-commerce platforms.",
    navTitle: "Navigation",
    ctaTitle: "Have a project in mind?",
    ctaBody: "A mission, a collaboration, or simply a conversation.",
    cta: "Contact me",
    rights: "All rights reserved.",
  },
  language: {
    menuLabel: "Language",
    french: "Français",
    english: "English",
    triggerAria: "Choose language",
    srCurrentFr: "Current language: French",
    srCurrentEn: "Current language: English",
    srSwitchToFrench: "Switch to French",
    srSwitchToEnglish: "Switch to English",
  },
  theme: {
    triggerAria: "Choose display theme",
    light: "Light",
    dark: "Dark",
    system: "System",
    srCurrentLight: "Current theme: light",
    srCurrentDark: "Current theme: dark",
    srCurrentSystem: "Current theme: system",
    srSelectLight: "Use light theme",
    srSelectDark: "Use dark theme",
    srSelectSystem: "Use system theme",
  },
  presentation: {
    titleLine1: "Full-stack",
    titleLine2: "Developer",
    greeting1: "Hello, I'm Willy PHANG",
    greeting2: "Passionate about web development!",
    greeting3: "I build marketing sites, business apps, extensions and e-commerce platforms.",
    profileImageAlt: "PHANG Willy",
  },
  about: {
    badge: "About",
    line1: "Development is not just a job",
    line2: "It's my passion.",
    mapAvailability:
      "Available in Paris and the greater area, in France, and in all European Union member states.",
  },
  githubStats: {
    contributions: "GitHub contributions",
    repositories: "Repositories (created & collaboration)",
    currentStreak: "Current streak",
    longestStreak: "Longest streak",
  },
  services: {
    badge: "Services",
    titleLine1: "Services designed",
    titleLine2: "for your goals",
    intro:
      "As a Full-stack developer, I support your projects from design to production with reliable, performant solutions tailored to your business.",
    contactCta: "Contact me",
    learnMoreForService: "Contact me about {service}",
  },
  experiences: {
    badge: "Experience",
    title: "A snapshot of my journey",
    description: "Key milestones in my path as a developer.",
    present: "Present",
    empty: "No experience to show yet.",
  },
  project: {
    metaTitle: "Projects",
    metaDescription: "Explore my projects: context, tech stack, and outcomes.",
    fallbackTitle: "Project",
    badge: "Projects",
    title: "Explore my projects",
    description:
      "Discover my projects with their context and the technologies used",
    hoverHint: "Hover a project on desktop to learn more.",
    seeAll: "See all my projects",
    open: "See more",
    empty: "No projects to show yet.",
    page: {
      title: "Explore my projects",
      intro:
        "Discover my projects with their context, the technologies used, and the results achieved.",
    },
    detail: {
      backToProjects: "Back to projects",
      heroPreview: "Preview",
      stacks: "Stacks / Tags",
      links: "Links",
      siteDemo: "Live site / demo",
      sourceCode: "Source code",
      information: "Details",
      created: "Created:",
      updated: "Last updated:",
    },
  },
  message: {
    quote1a: "If you have made it this far, thank you for your time.",
    quote1b:
      "I enjoy building useful, performant, polished products-with the same standards whether it is a marketing site, a business app, or an e-commerce platform.",
    quote2:
      "My goal is simple: help you turn an idea into a concrete, durable, pleasant-to-use solution.",
    quote3:
      "If my approach resonates with you, I would be glad to discuss your project.",
    name: "Willy PHANG",
    role: "Full-stack developer",
    profileAlt: "PHANG Willy - Full-stack developer",
    sectionAriaLabel: "Message",
  },
  contact: {
    metaTitle: "Contact",
    metaDescription:
      "A project in mind? You can reach out for a mission, a collaboration, or simply to chat about a web project.",
    title: "Contact",
    intro:
      "A project in mind? You can reach out for a mission, a collaboration, or simply to chat about a web project.",
    legalLeadIn:
      "By submitting this form, you agree to the processing of the data described in the",
    legalLink: "legal notice",
    legalSuffix: ".",
    form: {
      optional: "(optional)",
      submitSending: "Sending…",
      submitUnavailable: "Unavailable",
      submit: "Send",
      submitHintBlocked: "Fill all required fields to enable sending.",
      submitHintFooter:
        "Complete all required fields-the send button will enable automatically.",
      submitHintRequired: "Fields marked with an asterisk are required.",
      success: "Your message was sent successfully. Thank you!",
      errors: {
        rateLimitHealthcheck:
          "Too many service checks. Wait and reload the page.",
        invalidServerResponse: "Invalid server response. Try again later.",
        genericSubmit: "Something went wrong. Try again later.",
        network: "Could not reach the server. Check your connection.",
        unavailableGeneric:
          "The contact form is temporarily unavailable.\nWe apologize for the inconvenience.\nFor any request, please use the contact details in the legal notice.",
      },
      fields: {
        firstName: "First name",
        lastName: "Last name",
        email: "Email address",
        phone: "Phone",
        company: "Company",
        title: "Subject",
        message: "Message",
      },
    },
    email_brevo: {
      OBJECT: "Thank you very much for your message!",
      BODY: {
        LINE1: "Hello, good evening",
        LINE2: "Thank you for your message.",
        LINE3: "We have received your request regarding",
      },
      LABEL: {
        LASTNAME: "LASTNAME :",
        FIRSTNAME: "FIRSTNAME :",
        EMAIL: "EMAIL :",
        PHONENUMBER: "PHONE NUMBER :",
        COMPANY: "COMPANY :",
        TITLE: "TITLE :",
        MESSAGE: "MESSAGE :",
      },
      FOOTER: {
        FOLLOW: "Find me on",
        UNFOLLOW: "Unfollow",
      },
    },
  },
  legals: {
    title: "Legal notice",
    publicationDirector: "Publication director",
    hosting: "Hosting",
    contact: "Contact",
    emailLabel: "Email:",
    phoneLabel: "Phone:",
    linkedInLabel: "LinkedIn:",
    contactLinkPrefix: "Contact:",
    contactPageLink: "Contact page",
    cookies: "Cookies",
    cookiesBody:
      "This site sets a technical cookie named “locale”, used solely to remember your language preference (French or English) and keep the site working as intended (including the home page and language switching). It is not used for advertising, analytics, or behavioural tracking.",
    personalData: "Personal data",
    pData1:
      "Information sent via the contact form (first name, last name, email, phone, company, title, message) is used only to respond to contact requests.",
    pData2Lead:
      "This data is stored so your request can be answered. A confirmation email is sent through",
    pData2Brevo: "Brevo (formerly Sendinblue)",
    pData2Trail:
      ", which receives the name, email address, phone number, company, title, and message in order to send that email.",
    pData3:
      "Personal data is not used for marketing and is not sold or passed on to any other third party.",
    pData4: "Data is kept only as long as needed to handle the request.",
    pData5Lead: "Under the",
    gdpr: "General Data Protection Regulation (GDPR)",
    pData5Trail:
      ", you have the right to access, rectify, and delete your data. You can exercise these rights by contacting:",
  },
};
