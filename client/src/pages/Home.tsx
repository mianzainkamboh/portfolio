import { useState, type FormEvent } from "react";
import SiteHeader, { type ServiceGroup } from "@/components/SiteHeader";
import WorkflowStage from "@/components/WorkflowStage";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Code2,
  Cpu,
  Database,
  ExternalLink,
  GitBranch,
  Linkedin,
  Mail,
  MapPin,
  Network,
  Smartphone,
  Send,
  Sparkles,
} from "lucide-react";

const skills = [
  {
    icon: Code2,
    label: "ENGINEERING",
    items: [
      ["Python", "98%"],
      ["TypeScript", "92%"],
      ["C++", "85%"],
    ],
  },
  {
    icon: Network,
    label: "INTELLIGENCE",
    items: [
      ["LLM orchestration", "96%"],
      ["Neural nets", "90%"],
      ["LangChain / RAG", "94%"],
    ],
  },
  {
    icon: GitBranch,
    label: "AUTOMATION",
    items: [
      ["n8n / workflows", "98%"],
      ["CI/CD pipelines", "90%"],
      ["Browser automation", "95%"],
    ],
  },
  {
    icon: Database,
    label: "INFRASTRUCTURE",
    items: [
      ["PostgreSQL / Redis", "92%"],
      ["FastAPI / Node.js", "95%"],
      ["Docker / K8s", "88%"],
    ],
  },
];

const timeline = [
  {
    year: "FEB 2025 — NOW",
    role: "AI Automation Engineer",
    tag: "BIZSCALE · FOUNDER",
    icon: Cpu,
    copy: "Running 20+ live workflows for marketing agencies: blog posting across 50+ WordPress sites, client reporting from GSC and GA4, citations tracking for 70+ businesses, and client onboarding cut from 3+ hours to 15 minutes. Deployed LLM and RAG chatbots on 10+ client websites, all on self-hosted n8n infrastructure.",
  },
  {
    year: "JUL 2025 — NOV 2025",
    role: "Mobile App Developer",
    tag: "LARGIFY SOLUTIONS",
    icon: Smartphone,
    copy: "Developed UI components and backend integrations for a salon management mobile application using Flutter, covering user-friendly interfaces and core application functionality.",
  },
  {
    year: "2022 — NOW",
    role: "Freelance Developer",
    tag: "INDEPENDENT",
    icon: Code2,
    copy: "Built Flutter mobile apps including a Job Prediction App with TensorFlow models and Nearfix, a skilled worker finder. Also delivered machine learning systems for expense prediction, price prediction, and face recognition.",
  },
];

type Project = {
  number: string;
  service: string;
  navLabel: string;
  eyebrow: string;
  title: string;
  copy: string;
  points?: string[];
  tags: string[];
};

const projects: Project[] = [
  {
    number: "01",
    service: "Content Automation",
    navLabel: "AI Content System",
    eyebrow: "CONTENT_AUTOMATION",
    title: "AI Content Automation System for SEO Agencies",
    copy: "SEO agencies need large amounts of content every month: Google Business Profile posts, social posts, guest posts and Web 2.0 articles. I built an n8n system that turns a keyword sheet into SEO-optimized drafts, so the team spends its time reviewing instead of writing from zero.",
    points: [
      "Produces guest posts, Web 2.0 articles, PDF submission content, GBP posts and social captions",
      "Adds keywords, meta titles, meta descriptions, headings and FAQs",
      "Checks every article against SEO rules and flags problems for human review",
      "Creates formatted Google Docs and updates the tracking sheet automatically",
    ],
    tags: ["n8n", "OPENAI API", "GOOGLE SHEETS", "GOOGLE DOCS", "JAVASCRIPT"],
  },
  {
    number: "02",
    service: "Content Automation",
    navLabel: "Blog Posting System",
    eyebrow: "AI_AUTOMATION",
    title: "Automatic Blog Posting System",
    copy: "An intelligent workflow that transforms a single blog title into a complete, SEO-optimized post, then publishes it to 50+ WordPress sites with images, tags, categories, and schema markup. Saves 20+ hours a week.",
    tags: ["n8n", "AI AUTOMATION", "SEO", "SCHEMA MARKUP"],
  },
  {
    number: "03",
    service: "Agency Operations",
    navLabel: "Client Reporting",
    eyebrow: "CLIENT_REPORTING",
    title: "Automated Client Reporting",
    copy: "A reporting pipeline that pulls live GSC and GA4 data into styled slides and converts them to PDF, fully replacing manual monthly exports.",
    tags: ["n8n", "GA4 API", "GSC API", "GOTENBERG", "GROQ"],
  },
  {
    number: "04",
    service: "Agency Operations",
    navLabel: "Client Onboarding",
    eyebrow: "WORKFLOW_AUTO",
    title: "Client Onboarding Automation",
    copy: "A Google Chat-triggered workflow that creates Drive folders, fills sheet templates, and provisions access. It cuts client onboarding from 3+ hours to 15 minutes.",
    tags: ["n8n", "GOOGLE CHAT", "GOOGLE DRIVE", "GOOGLE SHEETS"],
  },
  {
    number: "05",
    service: "Local SEO",
    navLabel: "Citations Tracker",
    eyebrow: "LOCAL_SEO",
    title: "Citations Tracker",
    copy: "A monitoring system that watches business listings for 70+ businesses and sends real-time alerts for listing drift and broken backlinks.",
    tags: ["n8n", "LOCAL SEO", "MONITORING", "ALERTS"],
  },
  {
    number: "06",
    service: "Local SEO",
    navLabel: "Google Business Profile",
    eyebrow: "GBP_AUTOMATION",
    title: "Google Business Profile Automation",
    copy: "Scheduled Google Business Profile posting across multiple accounts from one workflow, saving 8+ hours a week.",
    tags: ["n8n", "GOOGLE BUSINESS PROFILE", "SCHEDULING"],
  },
  {
    number: "07",
    service: "AI Chatbots",
    navLabel: "Website Chatbots",
    eyebrow: "AI_CHATBOT",
    title: "AI Chatbot for 10+ Websites",
    copy: "Context-aware chatbots powered by LLMs and RAG, customized for business needs with multilingual support and seamless integration into existing platforms.",
    tags: ["RAG", "LLM", "MULTI-SITE", "INTEGRATION"],
  },
  {
    number: "08",
    service: "Content Automation",
    navLabel: "Schema Generation",
    eyebrow: "SEO_OPTIMIZATION",
    title: "Schema Generation for Blog SEO",
    copy: "An automation system that generates JSON-LD structured data for Article, NewsArticle, and FAQ schemas, improving search visibility and enabling rich snippets for content teams.",
    tags: ["SCHEMA MARKUP", "SEO", "JSON-LD"],
  },
  {
    number: "09",
    service: "Mobile Apps",
    navLabel: "Job Prediction App",
    eyebrow: "ML_COGNITION",
    title: "Job Prediction App",
    copy: "A Flutter mobile experience integrated with TensorFlow ML models to predict job suitability and career recommendations, backed by Firestore for real-time data.",
    tags: ["FLUTTER", "TENSORFLOW", "FIRESTORE", "ML"],
  },
  {
    number: "10",
    service: "Mobile Apps",
    navLabel: "Nearfix Worker Finder",
    eyebrow: "MOBILE_APP",
    title: "Nearfix — Skilled Worker Finder",
    copy: "A mobile application that helps users find nearby skilled workers such as electricians, plumbers, and mechanics through intelligent filtering and recommendation concepts.",
    tags: ["FLUTTER", "MOBILE", "ML-ASSISTED", "UI/UX"],
  },
  {
    number: "11",
    service: "Machine Learning",
    navLabel: "Expense Prediction",
    eyebrow: "ML_PREDICTION",
    title: "Expense Prediction System",
    copy: "A machine learning system that predicts future expenses from past spending data, identifying patterns and presenting the output through a clean visualization layer.",
    tags: ["PYTHON", "ML", "PREDICTION", "DATA ANALYSIS"],
  },
  {
    number: "12",
    service: "Machine Learning",
    navLabel: "Price Prediction",
    eyebrow: "DATA_SCIENCE",
    title: "Price Prediction Model",
    copy: "A regression model that predicts prices from multiple input features through careful preprocessing, feature selection, and model training.",
    tags: ["PYTHON", "REGRESSION", "ML", "DATA SCIENCE"],
  },
  {
    number: "13",
    service: "Machine Learning",
    navLabel: "Face Recognition",
    eyebrow: "COMPUTER_VISION",
    title: "Face Recognition System",
    copy: "A computer vision system for face identification and verification, trained for authentication use cases with OpenCV and machine learning models.",
    tags: ["PYTHON", "COMPUTER VISION", "ML", "OPENCV"],
  },
];

const serviceGroups = projects.reduce<ServiceGroup[]>((groups, project) => {
  const link = { label: project.navLabel, href: `#project-${project.number}` };
  const group = groups.find(({ title }) => title === project.service);
  if (group) group.links.push(link);
  else groups.push({ title: project.service, links: [link] });
  return groups;
}, []);

const EMAIL = "zain.kamboh003@gmail.com";

export default function Home() {
  const [draft, setDraft] = useState<{ href: string; text: string } | null>(null);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");

  const copyDraft = async () => {
    if (!draft) return;
    try {
      await navigator.clipboard.writeText(draft.text);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "");
    const email = String(formData.get("email") ?? "");
    const subject = String(formData.get("subject") ?? "");
    const message = String(formData.get("message") ?? "");
    const body = `Name: ${name}\nEmail: ${email}\n\n${message}`;
    const href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setDraft({ href, text: `To: ${EMAIL}\nSubject: ${subject}\n\n${body}` });
    setCopyState("idle");
    window.location.href = href;
  };

  return (
    <div className="site-shell">
      <SiteHeader services={serviceGroups} />

      <main>
        <section className="hero section-pad" id="home">
          <div className="hero-grid" aria-hidden="true" />
          <div className="hero-orbit hero-orbit-one" aria-hidden="true" />
          <div className="hero-orbit hero-orbit-two" aria-hidden="true" />
          <div className="hero-flow" aria-hidden="true">
            <span className="flow-track flow-track-a" />
            <span className="flow-track flow-track-b" />
            <span className="flow-node flow-node-one" />
            <span className="flow-node flow-node-two" />
            <span className="flow-node flow-node-three" />
            <span className="flow-core" />
          </div>
          <div className="hero-content">
            <div className="eyebrow"><span className="eyebrow-line" /> AUTONOMOUS SYSTEMS ENGINEERING</div>
            <div className="hero-kicker">OPERATIVE_ID / 001 <span>GLOBAL · REMOTE</span><span className="hero-status"><i className="status-dot" /> AVAILABLE FOR SELECTED BUILDS</span></div>
            <h1>Make the system<br /><em>do the work.</em></h1>
            <p className="hero-copy">Zain Ul Abideen is an AI Automation Engineer building intelligent ecosystems that turn human intent into reliable machine execution.</p>
            <div className="hero-actions">
              <a className="button button-primary" href="#work">Explore the archive <ArrowRight size={17} /></a>
              <a className="button button-ghost" href="#contact">Start a conversation <ArrowUpRight size={16} /></a>
            </div>
          </div>
          <div className="hero-footnote"><span>SCROLL TO TRACE THE SYSTEM</span><ChevronDown size={16} /></div>
          <div className="hero-signal" aria-hidden="true"><span>SYS</span><span className="signal-bar"><i /><i /><i /><i /><i /></span><span>READY</span></div>
        </section>

        <section className="intro section-pad" id="about">
          <div className="section-index">01 <span>/</span> IDENTITY</div>
          <div className="intro-layout">
            <div className="portrait-wrap">
              <div className="portrait-frame">
                <img src="/images/zain.webp" width={900} height={900} loading="lazy" decoding="async" alt="Zain Ul Abideen, AI Automation Engineer" />
                <span className="portrait-corner portrait-corner-tl" />
                <span className="portrait-corner portrait-corner-br" />
              </div>
              <div className="portrait-caption"><span>PORTRAIT / 2026</span><span>LAHORE, PK</span></div>
            </div>
            <div className="intro-copy">
              <div className="section-label">IDENTITY_MATRIX</div>
              <h2>Fusing machine intelligence with <span>modular infrastructure.</span></h2>
              <p>My methodology centers on a simple idea: the strongest systems are built from interconnected modules that each do one thing exceptionally well. I design AI and automation workflows that learn, adapt, and keep complex operations moving.</p>
              <p>From RAG systems to intelligent CRM integrations, I translate ambiguous problems into clear, dependable infrastructure that teams can actually use.</p>
              <a className="text-link" href="#contact">Build something that compounds <ArrowRight size={15} /></a>
              <div className="stats-row">
                <div><strong>20+</strong><span>live workflows<br />in production</span></div>
                <div><strong>50+</strong><span>websites on<br />automated posting</span></div>
                <div><strong>40+ hrs</strong><span>manual work<br />removed weekly</span></div>
              </div>
            </div>
          </div>
          <div className="identity-meta">
            <div><span>CORE_NODE</span><strong>AI Architect</strong></div>
            <div><span>PROTOCOL</span><strong>Elite Automation</strong></div>
            <div><span>BASE_LOC</span><strong>Global / Remote</strong></div>
          </div>
        </section>

        <section className="expertise section-pad dark-section" id="expertise">
          <div className="section-index section-index-light">02 <span>/</span> EXPERTISE</div>
          <div className="section-heading-row">
            <div><div className="section-label mint-label">TECHNICAL_SPECIFICATIONS</div><h2>Deep capability.<br /><span>Useful output.</span></h2></div>
            <p>Every system is a balance between intelligence and reliability. These are the layers I work across to make that balance real.</p>
          </div>
          <div className="skill-grid">
            {skills.map(({ icon: Icon, label, items }) => (
              <article className="skill-card" key={label}>
                <div className="skill-card-top"><Icon size={20} /><span>0{skills.findIndex((skill) => skill.label === label) + 1}</span></div>
                <h3>{label}</h3>
                <div className="skill-list">
                  {items.map(([item, value]) => <div className="skill-row" key={item}><span>{item}</span><strong>{value}</strong><i style={{ width: value }} /></div>)}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="experience section-pad" id="experience">
          <div className="section-index">03 <span>/</span> CHRONOLOGY</div>
          <div className="section-heading-row experience-heading"><div><div className="section-label">CHRONOLOGY_LOG</div><h2>Experience that <span>ships.</span></h2></div><p>A record of turning emerging technology into products people can depend on.</p></div>
          <div className="timeline">
            {timeline.map(({ year, role, tag, icon: Icon, copy }) => (
              <article className="timeline-item" key={role}>
                <div className="timeline-marker"><Icon size={19} /><span /></div>
                <div className="timeline-year">{year}</div>
                <div className="timeline-body"><div className="section-label">{tag}</div><h3>{role}</h3><p>{copy}</p></div>
              </article>
            ))}
          </div>
        </section>

        <section className="work section-pad" id="work">
          <div className="section-index">04 <span>/</span> SELECTED WORK</div>
          <div className="section-heading-row work-heading"><div><div className="section-label">PROJECT_ARCHIVE</div><h2>Proof of <span>orchestration.</span></h2></div><p>Systems built to remove friction, recover attention, and give good ideas room to scale.</p></div>
          <div className="project-list">
            {projects.map((project) => (
              <article className="project-card" id={`project-${project.number}`} key={project.number}>
                <div className="project-number">{project.number}</div>
                <div className="project-main"><div className="project-eyebrow">{project.eyebrow}</div><h3>{project.title}</h3><p>{project.copy}</p>{project.points && <ul className="project-points">{project.points.map((point) => <li key={point}>{point}</li>)}</ul>}<div className="tag-list">{project.tags.map((tag) => <span key={tag}>{tag}</span>)}</div></div>
                <a className="project-link" href="#contact" aria-label={`Discuss ${project.title}`}><ExternalLink size={17} /><span>DISCUSS BUILD</span></a>
              </article>
            ))}
          </div>
        </section>

        <section className="contact section-pad dark-section" id="contact">
          <div className="section-index section-index-light">05 <span>/</span> COMMS</div>
          <div className="contact-layout">
            <div className="contact-intro"><div className="section-label mint-label">GET_IN_TOUCH</div><h2>Have a system<br />in mind?</h2><p>Bring the messy version. We’ll find the signal, define the architecture, and build the part that moves everything forward.</p><div className="contact-links"><a href={`mailto:${EMAIL}`}><Mail size={17} /> {EMAIL} <ArrowUpRight size={14} /></a><span><MapPin size={17} /> Lahore, Punjab, Pakistan</span><a href="https://www.linkedin.com/in/zain-ul-abideen-32a1512a5/" target="_blank" rel="noreferrer"><Linkedin size={17} /> LinkedIn profile <ArrowUpRight size={14} /></a></div></div>
            <form className="contact-form" onSubmit={handleSubmit}>
              {draft ? <div className="form-success" role="status"><span><Check size={18} /></span><h3>Almost there.</h3><p>Your email app should have opened with the message ready. Press send there to deliver it.</p><p>Nothing opened? Copy the message and email it to <a href={draft.href}>{EMAIL}</a>.</p><div className="form-success-actions"><button type="button" className="button button-primary" onClick={copyDraft}>{copyState === "copied" ? "Message copied" : "Copy message"}</button><button type="button" className="button button-ghost" onClick={() => setDraft(null)}>Write another</button></div>{copyState === "failed" && <p>Copying was blocked by your browser. Please select the text below.</p>}{copyState === "failed" && <pre>{draft.text}</pre>}</div> : <>
                <div className="form-heading"><span>TRANSMIT_MESSAGE</span><span>FORM / 001</span></div>
                <label><span>01 / NAME</span><input name="name" type="text" placeholder="Your name" required /></label>
                <label><span>02 / EMAIL</span><input name="email" type="email" placeholder="your@email.com" required /></label>
                <label><span>03 / SUBJECT</span><input name="subject" type="text" placeholder="Project inquiry" required /></label>
                <label><span>04 / MESSAGE</span><textarea name="message" placeholder="Tell me what you want the system to do..." rows={4} required /></label>
                <button className="button button-primary form-submit" type="submit">Send transmission <Send size={16} /></button>
              </>}
            </form>
          </div>
        </section>
      </main>

      <footer className="footer">
        <WorkflowStage />
        <div className="site-footer"><a className="wordmark" href="#home"><span className="wordmark-mark">[Z]</span><span>ZAIN.</span></a><span>AI AUTOMATION ENGINEER · 2026</span><span>BUILT FOR THE NEXT ITERATION <Sparkles size={14} /></span></div>
      </footer>
    </div>
  );
}
