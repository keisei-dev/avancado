export type LegalSection = {
  id: string;
  title: string;
  body: string[];
};

export type LegalDoc = {
  eyebrow: string;
  title: string;
  intro: string;
  updated: string;
  sections: LegalSection[];
};

export const TERMS: LegalDoc = {
  eyebrow: "Community agreement",
  title: "Terms & Conditions",
  intro:
    "The rules for using Avancado, a community for pet owners in Vancouver.",
  updated: "December 3, 2026",
  sections: [
    {
      id: "about",
      title: "About Avancado",
      body: [
        "Avancado is a community app for pet owners in Vancouver. You can share moments, post lost and found alerts, ask neighbours for pet-sitting help, and find pet-friendly places.",
      ],
    },
    {
      id: "who",
      title: "Who can join",
      body: [
        "You must be at least 19 years old (the age of majority in British Columbia) to create an account.",
        "Use your real name and accurate information. One account per person.",
      ],
    },
    {
      id: "account",
      title: "Your account",
      body: [
        "Keep your password private. You are responsible for what happens on your account.",
        "Tell us right away if you think someone else is using your account.",
      ],
    },
    {
      id: "guidelines",
      title: "Community guidelines",
      body: [
        "Be kind and respectful. No harassment, hate, threats or bullying.",
        "Only post photos you took or have permission to share.",
        "No selling or rehoming animals for money, no ads and no spam.",
        "Keep lost pet posts accurate, and mark them as found when your pet is home.",
      ],
    },
    {
      id: "sitting",
      title: "Sitter board",
      body: [
        "The Sitter board connects neighbours for voluntary pet care. Avancado does not handle payments and is not part of any arrangement between members.",
        "Owners are responsible for sharing accurate care notes, health needs and emergency contacts. Sitters agree to follow the care plan and keep the owner updated.",
        "Reviews must be honest and about the sitting experience only.",
      ],
    },
    {
      id: "map",
      title: "Pet-friendly map",
      body: [
        "Place details come from the community and can change. Please check rules, opening hours and leash requirements before you visit.",
      ],
    },
    {
      id: "content",
      title: "Your content",
      body: [
        "You keep ownership of what you post. You allow Avancado to show it in the app so the community can see it.",
        "We may remove content that breaks these terms.",
      ],
    },
    {
      id: "action",
      title: "Reports and account action",
      body: [
        "Members can report a community post, a sitter request or a map place. Our team reviews every report.",
        "We may hide content, limit features or close accounts to protect people and pets.",
      ],
    },
    {
      id: "liability",
      title: "Our responsibility",
      body: [
        "Avancado is provided “as is”. We work hard to keep it safe, but we cannot check every member or guarantee any arrangement.",
        "Members are responsible for their own decisions, meetings and pet care.",
      ],
    },
    {
      id: "changes",
      title: "Changes to these terms",
      body: [
        "We may update these terms. If the changes are important, we will let you know in the app before they apply.",
      ],
    },
  ],
};

export const PRIVACY: LegalDoc = {
  eyebrow: "Your information",
  title: "Privacy Policy",
  intro:
    "What we collect, why we need it, who can see it, and the choices you have. We follow British Columbia’s Personal Information Protection Act (PIPA).",
  updated: "December 3, 2026",
  sections: [
    {
      id: "collect",
      title: "What we collect",
      body: [
        "Account: name, email address, password (stored securely) and your neighbourhood.",
        "Profile and pets: photo, bio, sitting experience, pet profiles, care notes and health logs.",
        "Activity: posts, photos, comments, sitter requests, reviews, reports and messages.",
        "Identity verification: the ID photo you upload, only if you choose to get verified.",
      ],
    },
    {
      id: "use",
      title: "How we use it",
      body: [
        "To run the features you use: your profile, the community feed, the Sitter board, messages and the map.",
        "To keep the community safe: reviewing reports and verifying identities.",
        "We never sell your information and we do not show ads.",
      ],
    },
    {
      id: "visible",
      title: "Who can see what",
      body: [
        "Public: your name, photo, neighbourhood, bio, posts, pet names and reviews.",
        "Only you: your email, health logs and My pets details.",
        "Sitters on your request: the care notes you wrote for that request.",
        "Private: messages are only seen by the people in the conversation.",
        "We never show your exact address, only your neighbourhood.",
      ],
    },
    {
      id: "verification",
      title: "Identity verification",
      body: [
        "ID photos are stored privately and are only seen by Avancado administrators. They are never shown on your profile.",
        "Other members only see whether you are verified.",
      ],
    },
    {
      id: "services",
      title: "Services we use",
      body: [
        "Supabase stores our database, photos and login.",
        "Map tiles come from OpenStreetMap.",
        "When you create an AI care sheet, the pet details you choose are sent to Google Gemini to write it.",
      ],
    },
    {
      id: "cookies",
      title: "Cookies",
      body: [
        "We only use cookies to keep you logged in. No tracking or advertising cookies.",
      ],
    },
    {
      id: "choices",
      title: "Your choices",
      body: [
        "You can see and edit your information in your profile and My pets at any time.",
        "You can ask for a copy of your information, ask us to correct it, or deactivate your account in Settings. To delete it completely, email us at avancado2026@gmail.com.",
      ],
    },
    {
      id: "keep",
      title: "How long we keep it",
      body: [
        "We keep your information while your account is open. When you delete your account, we delete your personal information, except what we must keep for safety reports.",
      ],
    },
  ],
};

export const SAFETY: LegalDoc = {
  eyebrow: "Trust & care",
  title: "Safety Centre",
  intro: "Simple steps for safer conversations, meetups and pet care.",
  updated: "December 3, 2026",
  sections: [
    {
      id: "before",
      title: "Before you meet",
      body: [
        "Read the member’s profile, reviews and verification status.",
        "Chat in Avancado messages first, and meet in a public place for the first time.",
        "Trust your feelings. It is always okay to say no.",
      ],
    },
    {
      id: "sitting",
      title: "Planning a sitting",
      body: [
        "Owners: write clear care notes, including food, medication, behaviour and an emergency vet.",
        "Sitters: ask questions before you agree, and send the owner updates and photos during the sitting.",
        "Agree on what to do if plans change or something goes wrong.",
      ],
    },
    {
      id: "info",
      title: "Protect your information",
      body: [
        "Keep your phone number and address private until you are comfortable.",
        "Never share passwords, bank details or ID photos in messages.",
      ],
    },
    {
      id: "lost",
      title: "If your pet is lost",
      body: [
        "Post a Lost pet alert with a clear photo and where they were last seen.",
        "Also call local shelters, vets and animal control.",
        "Mark the post as found when your pet is home, so neighbours know.",
      ],
    },
    {
      id: "report",
      title: "Report a concern",
      body: [
        "Use Report on any community post, sitter request or map place. Reports are private, and our team reviews each one.",
        "If someone makes you feel unsafe, stop replying and email us at avancado2026@gmail.com.",
      ],
    },
    {
      id: "emergency",
      title: "Emergencies",
      body: [
        "If a person is in danger, call 911.",
        "If an animal is hurt or in danger, call an emergency vet or the BC SPCA.",
      ],
    },
  ],
};
