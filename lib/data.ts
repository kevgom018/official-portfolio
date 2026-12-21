// Single source of truth for all site content.
// Facts come from the resume (public/resume.pdf) or from Kevin directly (About copy, hobbies). Never invent any.

export const profile = {
  name: "Kevin J. Gómez Guzmán",
  shortName: "Kevin Gómez",
  role: "Software engineering student",
  school: "University of Puerto Rico, Mayagüez",
  location: "Mayagüez, Puerto Rico",
  coordinates: "18.2011° N, 67.1391° W",
  email: "kevin.gomez6@upr.edu",
  github: "https://github.com/kevgom018",
  linkedin: "https://www.linkedin.com/in/kevin-g%C3%B3mez-31222b1a7",
  thesis: "Software engineering student building things that run themselves.",
  intro:
    "Focused on robotics and artificial intelligence, plus web and mobile apps when someone needs one. I'm from Puerto Rico, studying at UPR Mayagüez, and I'm looking for my next internship.",
};

// Paragraphs support inline links written as [label](https://…).
export const about = {
  paragraphs: [
    "Coming from a family of engineers, engineering always came naturally to me. Then robotics introduced me to many of the challenges and opportunities in the field. This brought up my passion for software specifically, because it's the one that powers those physical systems, and so much more in our world. I think robotics is the most exciting kind of programming there is, and I love seeing something I (or anyone) built come to life in the physical world.",
    "I spent a little under three years on AON Robotics, our university VEX U team, with the last year as co-captain and software lead, when we won the VEX U Puerto Rico championship in January 2026. A lot of what I learned there wasn't code, but keeping 20 people aligned towards the same goal: to deliver two high-quality competition robots at once. On new teams I try to pick up whatever needs doing next. I ask for help when I don't know much about something, and I'm glad to help others with the parts I do know.",
    "I've done two internships so far: AI/ML at Persistent Technology in summer of 2025, and software engineering at L3Harris in the second half of 2026. I've also built web and mobile apps for my university and for FT Innovations, a local startup, where I worked on the [MiUni](https://www.miunipr.com/) app for college students. Next I'm looking for work in robotics, AI, or ideally both, on a team where I'll get a chance to learn from the people around me. I'm based in Puerto Rico but happy to relocate.",
    "Outside of school I like to play any kind of sports with my friends. My favorite way to unwind is heading out to a local river or a nearby beach. I also like to read, and I try to keep up with the latest in robotics and AI.",
  ],
  education: {
    degree: "B.S. Software Engineering",
    school: "University of Puerto Rico, Mayagüez",
    period: "Aug 2023 — May 2028 (expected)",
    gpa: "3.94 cumulative · 4.00 major",
    memberships: [
      "IEEE Computer Society",
      "Cypher++ competitive programming team",
      "CAHSI — Computing Alliance of HSIs",
      "National Society of Leadership & Success",
    ],
  },
};

export type Stat = {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  label: string;
};

export const stats: Stat[] = [
  { value: 4, decimals: 2, label: "major GPA at UPR Mayagüez" },
  {
    value: 11,
    suffix: "/12",
    label: "autonomous rounds won at the 2026 national championship",
  },
  { value: 20, label: "engineers led as robotics co-captain" },
  {
    value: 90,
    prefix: "~",
    suffix: "%",
    label: "navigation error cut with LiDAR + vision",
  },
];

export type Mission = {
  org: string;
  role: string;
  period: string;
  location: string;
  status: "active" | "complete";
  /** Optional link for the organization name. */
  url?: string;
  bullets: string[];
  tags: string[];
};

export const missions: Mission[] = [
  {
    org: "L3Harris Technologies",
    role: "Software engineering intern",
    period: "Jun 2026 — Dec 2026",
    location: "Greenville, TX",
    status: "active",
    bullets: [
      "Maintained several ground-to-aircraft software systems for defense applications, working in Linux environments on self-hosted Jira, GitLab, Jenkins, and JFrog.",
      "Led development of a DevSecOps automation tool (Python, Flask, REST APIs) that bridges Jira and GitLab, keeping project management and version control in sync.",
      "Ran static and dependency vulnerability scanning, triage, and remediation with Black Duck Coverity across large, multi-team codebases.",
      "Obtained a DoD Secret clearance to carry out ~90% of required duties across classified platforms and software.",
    ],
    tags: ["Python", "Flask", "DevSecOps", "Linux", "Coverity"],
  },
  {
    org: "Persistent Technology Inc.",
    role: "AI / ML intern",
    period: "Jun 2025 — Jul 2025",
    location: "Alexandria, VA",
    status: "complete",
    bullets: [
      "Collaborated on an agentic system performing retrieval-augmented generation, built on Microsoft Autogen.",
      "Led development of the evaluation framework for the NLP RAG system using DeepEval, Azure OpenAI, Ollama, and vLLM.",
    ],
    tags: ["Autogen", "DeepEval", "Azure OpenAI", "vLLM", "RAG"],
  },
  {
    org: "AON Robotics",
    role: "Co-captain · Software lead",
    period: "Jan 2024 — May 2026",
    location: "Mayagüez, PR",
    status: "complete",
    bullets: [
      "Led a 20-person team through two full robot builds to a National Champions Award and an Excellence Award.",
      "Designed the motion-profiling algorithm behind smooth, swift autonomous navigation.",
      "Fused GPS into the drivetrain for ~20% more successful navigations to objectives; added LiDAR and computer vision to cut objective error by ~90%.",
      "Implemented PID control for autonomous navigation, arm movement, and competition-specific tasks.",
    ],
    tags: ["C/C++", "Motion profiling", "PID", "LiDAR", "Computer vision"],
  },
  {
    org: "FT Innovations LLC",
    role: "Mobile app developer",
    period: "Aug 2025 — May 2026",
    location: "Mayagüez, PR",
    status: "complete",
    url: "https://www.miunipr.com/",
    bullets: [
      "Built mobile apps across diverse industries, including a tutoring feature for the MiUni app.",
      "Shipped an iOS + Android app that connects users with freelancers, built on Flutter, Firebase, and the Gemini API.",
    ],
    tags: ["Flutter", "Dart", "Firebase", "Gemini API"],
  },
  {
    org: "UPRM Asuntos Académicos",
    role: "Full-stack developer",
    period: "Jan 2025 — Jun 2025",
    location: "Mayagüez, PR",
    status: "complete",
    bullets: [
      "Built a web app for police reports and on-campus security, and another for students and professors to find course syllabi.",
      "Maintained and updated 7 websites across campus offices, from Enrollment to Graduate Studies.",
    ],
    tags: ["PHP", "Laravel", "MySQL", "WordPress"],
  },
  {
    org: "ProtheX Innovations",
    role: "Junior programmer · Undergraduate research",
    period: "Sep 2024 — May 2025",
    location: "Mayagüez, PR",
    status: "complete",
    bullets: [
      "Trained a linear-regression model to read human EMG signals and identify hand gestures.",
      "Deployed it on a Raspberry Pi with Google's LiteRT to drive a working prosthetic arm.",
    ],
    tags: ["Python", "LiteRT", "Raspberry Pi", "EMG"],
  },
];

export type Project = {
  name: string;
  tagline: string;
  description: string;
  role: string;
  status: "in development" | "deployed" | "champion";
  tags: string[];
  featured?: boolean;
  /** Source repo. Leave out for private or client code. */
  github?: string;
  /** Live site, store listing, or demo. */
  url?: string;
};

// Cards show a "GitHub" and/or "Live" link when github/url are set.
export const projects: Project[] = [
  {
    name: "AON Robotics autonomy code",
    tagline: "Autonomous navigation for VEX U robots",
    description:
      "Motion profiling, PID control, GPS, and a LiDAR + camera setup that let the robot find objects and correct its path. At the January 2026 Puerto Rico championship it won 11 of 12 autonomous rounds.",
    role: "Software lead, AON Robotics",
    status: "champion",
    tags: ["C/C++", "LiDAR", "Computer vision", "PID"],
    featured: true,
    github: "https://github.com/AON-Robotics/Push-Back",
  },
  {
    name: "EMG prosthetic hand",
    tagline: "Reading muscle signals to move a prosthetic hand",
    description:
      "Undergraduate research. I trained a linear regression model on EMG signals to recognize hand gestures, then ran it on a Raspberry Pi with LiteRT to control a prosthetic arm.",
    role: "Junior programmer, ProtheX",
    status: "deployed",
    tags: ["Python", "LiteRT", "Raspberry Pi"],
  },
  {
    name: "Freelancer marketplace",
    tagline: "Mobile app for hiring freelancers",
    description:
      "An iOS and Android app that connects people with freelancers, built with Flutter and Firebase. It uses the Gemini API for its AI features.",
    role: "Mobile developer, FT Innovations",
    status: "deployed",
    tags: ["Flutter", "Firebase", "Gemini API"],
    github: "https://github.com/kevgom018/miuni_entrance_project",
  },
  {
    name: "Blue Drop",
    tagline: "A university student planner that organizes itself",
    description:
      "A personal project I've been working on since 2024. A Selenium script reads a student's email and Moodle, pulls out homework, exams, and meetings, and orders them by due date and how much work they look like. Still in progress.",
    role: "Creator · Lead developer",
    status: "in development",
    tags: ["Python", "Selenium", "AI"],
    featured: true,
    // TODO: add github once kevgom018/Christian-Kevin-Organizer is cleaned up and renamed.
  },
  {
    name: "Campus safety platform",
    tagline: "Police and security reports for UPRM",
    description:
      "A web app for filing and handling campus police and security reports at UPR Mayagüez.",
    role: "Full-stack developer, UPRM",
    status: "deployed",
    tags: ["PHP", "MySQL", "Web"],
  },
  {
    name: "Syllabus finder",
    tagline: "Course syllabus search for UPRM",
    description:
      "A search tool for students and professors to find course syllabi across departments.",
    role: "Full-stack developer, UPRM",
    status: "deployed",
    tags: ["PHP", "MySQL", "Web"],
  },
];

export type System = {
  id: string;
  title: string;
  items: string[];
  /**
   * Where these were used: each entry is a project `name` or a mission `org`
   * exactly as written above. Shown as "used in" links on the skill card; a
   * name that doesn't match fails the build (see resolveWork).
   */
  usedIn?: string[];
};

export const systems: System[] = [
  {
    id: "sys.01",
    title: "Autonomy & robotics",
    usedIn: ["AON Robotics autonomy code", "EMG prosthetic hand"],
    items: [
      "Motion profiling",
      "PID control",
      "LiDAR",
      "Computer vision",
      "GPS navigation",
      "Raspberry Pi",
    ],
  },
  {
    id: "sys.02",
    title: "AI / machine learning",
    usedIn: ["Persistent Technology Inc.", "EMG prosthetic hand", "Blue Drop"],
    items: [
      "Autogen",
      "RAG systems",
      "DeepEval",
      "Azure OpenAI",
      "Ollama",
      "vLLM",
      "LiteRT",
      "Open WebUI",
    ],
  },
  {
    id: "sys.03",
    title: "Languages",
    items: ["C/C++", "Python", "Java", "Dart", "PHP", "JavaScript"],
  },
  {
    id: "sys.04",
    title: "Web & mobile",
    usedIn: [
      "Freelancer marketplace",
      "Campus safety platform",
      "Syllabus finder",
      "L3Harris Technologies",
      "Blue Drop",
    ],
    items: [
      "Flutter",
      "Laravel",
      "Flask",
      "REST APIs",
      "MySQL",
      "Firebase",
      "WordPress",
      "HTML & CSS",
      "Selenium",
    ],
  },
  {
    id: "sys.05",
    title: "DevSecOps & tooling",
    usedIn: ["L3Harris Technologies"],
    items: [
      "Linux",
      "Git & GitHub",
      "GitLab",
      "Jenkins",
      "JFrog",
      "Jira",
      "Coverity",
    ],
  },
  {
    id: "sys.06",
    title: "Leadership & communication",
    usedIn: ["AON Robotics"],
    items: [
      "Team leadership",
      "Public speaking",
      "Conflict resolution",
      "Teamwork",
    ],
  },
];

export const awards = [
  {
    place: "1st",
    field: "of 4 teams",
    title: "VEX U National Championship, Puerto Rico",
    date: "Jan 2026",
    detail: "11 of 12 autonomous wins",
  },
  {
    place: "2nd",
    field: "of 6 teams",
    title: "VEX U National Championship, Puerto Rico",
    date: "Feb 2025",
    detail: "6 of 9 autonomous wins",
  },
  {
    place: "1st",
    field: "of 8 teams",
    title: "ICPC Caribbean Regionals",
    date: "Nov 2024",
    detail: "competitive programming",
  },
  {
    place: "2nd",
    field: "of 100",
    title: "Calculus competition, UPR Mayagüez",
    date: "Mar 2024",
    detail: "mathematics",
  },
];

// ---------------------------------------------------------------------------
// In-page anchors for individual projects and roles (used by skills "used in").

const slug = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const projectAnchor = (name: string) => `project-${slug(name)}`;
export const missionAnchor = (org: string) => `work-${slug(org)}`;

export type WorkLink = {
  label: string;
  href: string;
  kind: "project" | "experience";
};

/** Turns a `usedIn` name into a link to that project card or experience entry. */
export function resolveWork(name: string): WorkLink {
  const project = projects.find((p) => p.name === name);
  if (project)
    return { label: name, href: `/#${projectAnchor(name)}`, kind: "project" };
  const mission = missions.find((m) => m.org === name);
  if (mission)
    return {
      label: name,
      href: `/#${missionAnchor(name)}`,
      kind: "experience",
    };
  throw new Error(
    `usedIn: "${name}" doesn't match any project name or mission org in lib/data.ts`,
  );
}

export const waypoints = [
  { id: "about", index: "01", label: "About" },
  { id: "missions", index: "02", label: "Experience" },
  { id: "projects", index: "03", label: "Projects" },
  { id: "systems", index: "04", label: "Skills" },
  { id: "contact", index: "05", label: "Contact" },
] as const;
