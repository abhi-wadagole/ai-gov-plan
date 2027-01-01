/* Plan data. Employer and framework names are deliberately generic so this can live in a public repo. */
window.PHASES = ['', 'AIGP', 'Hands-on', 'Policy and ISO', 'Credibility'];

window.PLAN = [
  { w: 1, f: 'Setup, baseline and I.A', h: 10, p: 1, s: 'Exam booked, baseline scores logged, I.A notes done', t: 'Join IAPP and book the exam for Week 10 (test center or OnVUE). Read the candidate handbook and the full Body of Knowledge v2.1 once, start to finish. Buy the official IAPP practice exam (100 questions) but do NOT open it until Week 9. Pick a third-party question bank (see the AIGP tab). Take a 25 to 30 question mixed diagnostic and log the score per domain in the AIGP tab. Then study I.A: AI definitions and types, risks and harms, traits that call for governance, responsible AI principles. Make flashcards.' },
  { w: 2, f: 'Domain I: I.B, I.C and Gate 1', h: 12, p: 1, s: 'Gate 1 passed (Domain I quiz at 80% or better)', t: 'I.B: governance roles and duties (developer, provider, deployer, user), cross-functional collaboration, training and awareness, tailoring to size and risk tolerance. I.C: life-cycle policies, updating privacy, security, data and IP policies for AI, third-party risk policies and contracts. Do a 20 question Domain I quiz at the end of the week and log it. Below 80%: repair (see the AIGP tab rules).' },
  { w: 3, f: 'Domain II: II.A and II.B', h: 12, p: 1, s: 'II.A and II.B notes, flashcards and 15 question check', t: 'II.A: how privacy law applies to AI: transparency, lawful basis, purpose limitation, minimization, privacy by design, controller duties, special-category data. II.B: IP limits on training data, nondiscrimination law, consumer protection, product liability. Sunday: 20 question mixed review of Domain I to keep it fresh.' },
  { w: 4, f: 'Domain II: II.C, II.D and Gate 2', h: 12, p: 1, s: 'Gate 2 passed (Domain II quiz at 80% or better)', t: 'II.C: EU AI Act: risk tiers, risk management, data governance, documentation, human oversight, transparency, general-purpose model rules, penalties, role differences (provider vs deployer). Use the post-Omnibus dates and check which dates your exam sources assume. II.D: OECD principles, NIST AI RMF and Playbook, core ISO AI standards. Domain II quiz (25 questions) at the end of the week.' },
  { w: 5, f: 'Domain III: III.A and III.B', h: 12, p: 1, s: 'III.A and III.B notes, flashcards and 15 question check', t: 'III.A: business context and use case, impact assessments, policies and ethics in design, design and build risks, documentation. III.B: data governance (rights, quality, fitness), lineage and provenance, training and testing (bias, security, validation), documenting training. Sunday: 20 question mixed review of Domains I and II.' },
  { w: 6, f: 'Domain III: III.C, Gate 3 and repair', h: 12, p: 1, s: 'Gate 3 passed (Domain III quiz at 80% or better)', t: 'III.C (the heaviest subsection): release readiness, model cards, conformity, continuous monitoring, maintenance and retraining, audits, incident management, learning from incidents, public disclosures. Domain III quiz (25 questions) mid-weekend. Use the rest of the week to repair weak spots from Gates 1 and 2.' },
  { w: 7, f: 'Domain IV: IV.A and IV.B', h: 12, p: 1, s: 'IV.A and IV.B notes, flashcards and 15 question check', t: 'IV.A: use case context, differences among model types, deployment options and adaptation techniques. IV.B: impact assessment for the chosen system, key terms and risks in vendor and licensing agreements, proprietary model risks and opportunities. Sunday: 25 question mixed review of Domains I to III.' },
  { w: 8, f: 'Domain IV: IV.C and Gate 4', h: 12, p: 1, s: 'Gate 4 passed (Domain IV quiz at 80% or better)', t: 'IV.C (the heaviest subsection): policies and ethics in deployment, user training, continuous monitoring and retraining, performance assessment, post-market monitoring plans, secondary uses and downstream harms, external communication, deactivation controls. Domain IV quiz (25 questions) at the end of the week.' },
  { w: 9, f: 'Mock exams and repair', h: 14, p: 1, s: 'Two mocks done and go or no-go decision made', t: 'Mon: full timed mock A (third-party, 100 questions, 3 hours, exam conditions). Tue to Thu: review every miss against the BoK, repair the weakest subsections, re-quiz them. Sat: open the official IAPP practice exam and sit it timed, once. Sun: go or no-go decision using the AIGP tab (all four gates passed or at most one flagged, and both mocks at 75% or better).' },
  { w: 10, f: 'Exam week', h: 10, p: 1, s: 'AIGP exam sat', t: 'Light review only, no new material: skim flashcards and your error log. Check ID and exam logistics the day before. Sit the exam on your booked day. The passing score is 300 on a 100 to 500 scale. If the decision in Week 9 was no-go, check IAPP\'s rescheduling rules and move the date rather than sitting unready.' },
  { w: 11, f: 'Buffer and launch', h: 6, p: 2, s: 'LinkedIn post: what I learned', t: 'If you passed: announce, update your profile, start CPE tracking. If not: book a retake (fee applies, verify on the IAPP store) and drill the weakest domains. Create the GitHub portfolio repo for your projects. Set up the lab: Python, a local open model, repo structure.' },
  { w: 12, f: 'Project 1: AI system inventory, build', h: 12, p: 2, s: 'Inventory register v1', t: 'Build a register for a fictional utility: system, owner, purpose, data, vendor, EU tier, NIST risk notes. Include columns for shadow AI and AI embedded in SaaS tools.' },
  { w: 13, f: 'Project 1: ship', h: 12, p: 2, s: 'Project 1 on GitHub plus a post', t: 'Add classification logic and a README. Get a colleague to review it. Publish. Start the two-posts-a-week LinkedIn habit.' },
  { w: 14, f: 'Project 2: NIST RMF gap assessment, build', h: 12, p: 2, s: 'Assessment template and scoring', t: 'Build a repeatable assessment against Govern, Map, Measure and Manage subcategories with a scoring rubric and an evidence column.' },
  { w: 15, f: 'Project 2: GenAI profile and ship', h: 12, p: 2, s: 'Project 2 on GitHub plus a sample impact assessment', t: 'Add NIST AI 600-1 (GenAI Profile) risks. Run the assessment on a sanitized Copilot-style deployment. Add a sample AI system impact assessment (employers keep asking for evidence they can audit). Write the executive summary. Publish.' },
  { w: 16, f: 'LLM red-team lab setup', h: 12, p: 2, s: 'Working lab with a local model', t: 'Install PyRIT and Garak and stand up a local open model. Read the OWASP Top 10 for LLM Applications (2025). Run first scans and keep a findings log.' },
  { w: 17, f: 'Red-team methods and test plan', h: 12, p: 2, s: 'Test plan mapped to OWASP and NIST AI 600-1', t: 'Prompt injection, system prompt leakage, data exfiltration, jailbreak families. Write the test plan before running anything. Skim NIST AI 100-2 for the attack taxonomy.' },
  { w: 18, f: 'Project 3: run the tests', h: 12, p: 2, s: 'Raw results and notes', t: 'Execute the plan, tune, rerun. Capture reproducible evidence (prompts, outputs, versions). Note what automated tools miss.' },
  { w: 19, f: 'Project 3: red-team report', h: 12, p: 2, s: 'Project 3 on GitHub with a CI test job', t: 'Write the OWASP-mapped report: severity, evidence, recommended controls, residual risk. Wire a Garak run into a CI job so tests rerun when a model or prompt changes; the market is moving from one-off tests to continuous testing. Publish with a short post.' },
  { w: 20, f: 'Agentic AI risks', h: 12, p: 2, s: 'Agentic risk notes plus agent identity notes', t: 'Read the OWASP Top 10 for Agentic Applications (2026): goal hijacking, tool misuse, identity abuse, memory poisoning, cascading failures. Read the NIST AI Agent Standards Initiative material (launched Feb 2026) and the NCCoE agent identity and authorization concept paper. Map each risk to your own agent governance work.' },
  { w: 21, f: 'Build a small agent workflow', h: 12, p: 2, s: 'Demo multi-agent workflow', t: 'Build a small multi-agent workflow (LangGraph or similar) with tool calls and an MCP server. You need to have built one to govern one.' },
  { w: 22, f: 'Controls for agents', h: 12, p: 2, s: 'Draft agent identity and logging standard', t: 'Try the Microsoft Agent Governance Toolkit (open source, MIT) on your demo. Draft a short standard for agent identity, least-privilege scoping, delegation to a named human and audit logging, mapped to NIST SP 800-53 AC, IA, AU and SR control families. Compare runtime enforcement with what a written policy can do.' },
  { w: 23, f: 'Project 4: agentic risk assessment', h: 12, p: 2, s: 'Project 4 on GitHub', t: 'Write the risk assessment for your demo workflow: threats, controls, tiering, human-oversight design, monitoring. Reuse the tiering ideas from your own framework.' },
  { w: 24, f: 'Phase 2 review and article 1', h: 8, p: 2, s: 'Long-form article 1 published', t: 'Review what you shipped. Write a 1,500 to 2,500 word article tying the projects together. Note which AIGP domains you can now teach and which you cannot. Set pacing for Phase 3.' },
  { w: 25, f: 'ISO/IEC 42001 deep read', h: 12, p: 3, s: 'Clause and control notes', t: 'Read ISO/IEC 42001 clauses and Annex A controls and learn the Statement of Applicability. The standard is paid: check your employer\'s standards library or the ISO store.' },
  { w: 26, f: 'Crosswalk: ISO, NIST, EU', h: 12, p: 3, s: 'Crosswalk v2 at clause level', t: 'Extend your Week 5 crosswalk to clause level. Note what each framework requires that the others do not.' },
  { w: 27, f: 'Project 5: AI management system, scope', h: 12, p: 3, s: 'AIMS scope and policy draft', t: 'For a utility AI program: context, interested parties, scope, AI policy, roles. Include supply-chain and talent items.' },
  { w: 28, f: 'Project 5: SoA and gap analysis', h: 12, p: 3, s: 'Project 5 on GitHub', t: 'Statement of Applicability, gap analysis, internal-audit checklist and improvement plan. Publish.' },
  { w: 29, f: 'Responsible AI: fairness testing', h: 12, p: 3, s: 'Fairness notebook', t: 'Use your data science strengths: fairness metrics and bias testing on a public dataset with an open-source library. Explain the trade-offs for a non-technical reader.' },
  { w: 30, f: 'Responsible AI: explainability and documentation', h: 12, p: 3, s: 'Model card and one-page risk memo', t: 'Explainability methods, model cards, human oversight design. Write a model card and a one-page risk memo for the fairness notebook model.' },
  { w: 31, f: 'Oxford AI Governance course, start', h: 10, p: 3, s: 'Early modules done', t: 'Enroll in Oxford Said\'s AI Governance course on Coursera (the certificate is paid). Work the early modules and pick a capstone topic.' },
  { w: 32, f: 'Oxford AI Governance course, finish', h: 10, p: 3, s: 'Course capstone submitted', t: 'Finish the modules and capstone. Choose a capstone that doubles as a policy artifact for your portfolio.' },
  { w: 33, f: 'Policy sprint: GenAI acceptable use', h: 12, p: 3, s: 'GenAI acceptable-use policy template', t: 'Draft a GenAI acceptable-use policy template for regulated industries. Test it against three real scenarios and revise.' },
  { w: 34, f: 'Policy sprint: incidents and vendors', h: 12, p: 3, s: 'Three-document policy pack published', t: 'Draft an AI incident response playbook and an AI vendor due-diligence framework. Publish the pack with the acceptable-use template.' },
  { w: 35, f: 'Executive communication', h: 12, p: 3, s: 'Three one-pagers', t: 'Write one-pagers on: what the EU AI Act means for utilities, agentic AI risk, and what good looks like in year one. Translate for executives, do not summarize.' },
  { w: 36, f: 'Internal presentation', h: 12, p: 3, s: 'Case-study talk delivered at work', t: 'Deliver a case-study talk on your governance work. Collect the questions; they become your FAQ and your next article.' },
  { w: 37, f: 'Framework: consolidate', h: 12, p: 3, s: 'Revised framework outline', t: 'Revisit the open critiques of your own framework (talent, supply chain risk, agentic tiering, adoption). Align controls to NIST, ISO 42001 and EU tiers. Get the right internal reviewers on critical-infrastructure security intersections.' },
  { w: 38, f: 'Framework: whitepaper draft', h: 12, p: 3, s: 'Whitepaper draft', t: 'Draft a sanitized public version. Confirm with your employer\'s communications and legal teams what can be published before sharing it externally.' },
  { w: 39, f: 'Credential decision and CFPs', h: 12, p: 4, s: 'Second credential chosen', t: 'Choose the second credential. Options the market is rewarding: ISO/IEC 42001 lead implementer or auditor (fits the evidence and audit skills gap), ISACA AAIR or AAIA (AAISM needs CISM or CISSP), or EC-Council CRAGE. Verify prerequisites, cost and renewal rules, and ask your employer about sponsorship. List conferences with open calls for proposals.' },
  { w: 40, f: 'Talk proposals and cohorts', h: 10, p: 4, s: 'Two talk proposals submitted', t: 'Submit at least two talk proposals (utility and energy events, IAPP events). Check whether a future AI Governance Taskforce cohort (12 weeks, 8 hrs a week) fits.' },
  { w: 41, f: 'Second credential: study 1', h: 12, p: 4, s: 'Notes and flashcards', t: 'Work through the credential\'s official outline. Build flashcards. One timed practice set per week from here.' },
  { w: 42, f: 'Second credential: study 2', h: 12, p: 4, s: 'Notes and flashcards', t: 'Continue the outline. Tie each topic back to one of your five projects.' },
  { w: 43, f: 'Second credential: study 3', h: 12, p: 4, s: 'Notes and flashcards', t: 'Continue the outline. Review weak areas from last week\'s practice set.' },
  { w: 44, f: 'Second credential: study 4', h: 12, p: 4, s: 'Practice set reviewed', t: 'Finish new material. Start full-length practice.' },
  { w: 45, f: 'Second credential: practice exams', h: 12, p: 4, s: 'Two practice exams reviewed', t: 'Full timed practice exams. Targeted review only.' },
  { w: 46, f: 'Second credential: exam', h: 10, p: 4, s: 'Second credential exam sat', t: 'Light review, then sit the exam.' },
  { w: 47, f: 'Light week (Thanksgiving)', h: 6, p: 4, s: 'One post about the credential', t: 'Rest. Light reading only.' },
  { w: 48, f: 'Capstone article, draft', h: 12, p: 4, s: 'Article draft', t: 'Write the long-form piece: AI governance for critical infrastructure, drawing on your projects, the frameworks and what you learned.' },
  { w: 49, f: 'Capstone article, publish', h: 12, p: 4, s: 'Article published', t: 'Edit, add diagrams, get two reviewers, publish. Cross-post a summary to LinkedIn.' },
  { w: 50, f: 'AIGP maintenance and CPE plan', h: 10, p: 4, s: 'CPE log started', t: 'Track CPE toward the 20 needed per two-year term (confirm with IAPP what counts). Renew membership or plan the maintenance fee.' },
  { w: 51, f: 'Light week (holidays)', h: 6, p: 4, s: 'Year review notes', t: 'Read-only week. Write down what worked and what did not.' },
  { w: 52, f: 'Annual review and 2028 plan', h: 4, p: 4, s: '2028 plan drafted', t: 'Compare hours and milestones against plan. Pick 2028 themes. Archive the portfolio repo for the year.' }
];

window.MILESTONES = [
  { n: 'Join IAPP and book the AIGP exam', w: 1 },
  { n: 'Sit the AIGP exam', w: 10 },
  { n: 'Project 1 published: AI inventory', w: 13 },
  { n: 'Project 2 published: NIST gap assessment', w: 15 },
  { n: 'Project 3 published: LLM red-team report', w: 19 },
  { n: 'Project 4 published: agentic risk assessment', w: 23 },
  { n: 'Article 1 published', w: 24 },
  { n: 'Project 5 published: ISO 42001 AIMS', w: 28 },
  { n: 'Oxford course certificate', w: 32 },
  { n: 'Policy pack published', w: 34 },
  { n: 'Internal presentation delivered', w: 36 },
  { n: 'Framework whitepaper draft', w: 38 },
  { n: 'Two talk proposals submitted', w: 40 },
  { n: 'Second credential exam sat', w: 46 },
  { n: 'Capstone article published', w: 49 },
  { n: 'Annual review done', w: 52 }
];

/* d = JS weekday (0 = Sunday). h = planned hours. Times are a template: move them to your real windows. */
window.RHYTHM = [
  { d: 1, b: 'Deep study', h: 1.5, x: 'New material: one Body of Knowledge topic or one framework section' },
  { d: 2, b: 'Practice and recall', h: 1.5, x: 'Practice questions, flashcards, error log' },
  { d: 3, b: 'Deep study or lab', h: 1.5, x: 'Continue the topic or take the next hands-on lab step' },
  { d: 4, b: 'Build', h: 1.5, x: 'Portfolio project work' },
  { d: 5, b: 'Review and ship', h: 1, x: 'Log hours and status, queue next week, draft one post' },
  { d: 6, b: 'Long build block', h: 3.5, x: 'Project work or writing that needs uninterrupted time' },
  { d: 0, b: 'Plan and scan', h: 1.5, x: '30 min news scan (IAPP, NIST, EU AI Office, state law trackers), 30 min flashcards, 30 min planning the week' }
];

/* AIGP module: official structure from IAPP AIGP Body of Knowledge v2.1 (effective 2 Feb 2026). Competency lines are shortened. */
window.AIGP = {
  exam: { q: 100, scored: 85, mins: 180, pass: '300 on a 100 to 500 scale' },
  gate: 80, mock: 75, defaultDate: '2027-03-12',
  domains: [
    { id: 'I', name: 'Foundations of AI governance', qs: '16-20', week: 'Weeks 1-2', sec: [
      { id: 'I.A', name: 'Understanding AI and why it needs governance', qs: '4-6', wk: 1, c: ['Know accepted AI definitions and types', 'Identify AI risks and harms to individuals, groups, organizations and society', 'Identify AI traits that call for comprehensive governance', 'Identify and apply common responsible AI principles'] },
      { id: 'I.B', name: 'Setting organizational expectations for AI governance', qs: '5-7', wk: 2, c: ['Define roles and responsibilities for governance stakeholders', 'Build cross-functional collaboration into the program', 'Create and deliver AI training and awareness', 'Tailor governance to size, maturity, industry and risk tolerance', 'Distinguish duties of developers, providers, deployers and users'] },
      { id: 'I.C', name: 'Policies and procedures across the AI life cycle', qs: '6-8', wk: 2, c: ['Create and implement policies for oversight across the life cycle', 'Update existing privacy, security, data and IP policies for AI', 'Create and enforce policies, assessments and contracts for third-party risk'] }] },
    { id: 'II', name: 'How laws, standards and frameworks apply to AI', qs: '19-23', week: 'Weeks 3-4', sec: [
      { id: 'II.A', name: 'How existing data privacy laws apply to AI', qs: '4-6', wk: 3, c: ['Apply transparency, choice, lawful basis and purpose limitation to AI', 'Apply data minimization and privacy by design to AI', 'Apply controller obligations: assessments, transfers, breach notice', 'Handle sensitive and special-category data'] },
      { id: 'II.B', name: 'How other existing laws apply to AI', qs: '4-6', wk: 3, c: ['Apply IP laws, including limits on training data use', 'Apply nondiscrimination laws: employment, credit, housing, insurance', 'Apply consumer protection laws on unfair or deceptive practices', 'Apply product liability laws to design and manufacturing defects'] },
      { id: 'II.C', name: 'Main elements of AI-specific laws', qs: '6-8', wk: 4, c: ['Know the risk classification tiers and which uses fall into each', 'Know requirements for risk management, data governance, documentation, records', 'Know requirements for human oversight, transparency, quality management', 'Know distinct requirements for general-purpose AI models', 'Know enforcement frameworks and penalties', 'Know how requirements differ by role (provider, deployer)'] },
      { id: 'II.D', name: 'Main industry standards and tools for AI', qs: '3-5', wk: 4, c: ['OECD principles and practices for trustworthy AI', 'NIST AI Risk Management Framework and Playbook', 'The core ISO AI standards'] }] },
    { id: 'III', name: 'Governing AI development', qs: '21-25', week: 'Weeks 5-6', sec: [
      { id: 'III.A', name: 'Governing the design and building of the AI system', qs: '6-8', wk: 5, c: ['Define business context and use case', 'Perform or review an impact assessment', 'Apply policies and ethics to design and build', 'Identify and manage internal and external design and build risks', 'Document the design and build process'] },
      { id: 'III.B', name: 'Governing data collection and use in training and testing', qs: '6-8', wk: 5, c: ['Establish data governance: lawful rights, quality, fitness for purpose', 'Establish and document data lineage and provenance', 'Plan and run training and testing: bias, security, validation', 'Identify and manage issues and risks in training and testing', 'Document the training and testing process'] },
      { id: 'III.C', name: 'Governing release, monitoring and maintenance', qs: '8-10', wk: 6, c: ['Assess release readiness: model cards, conformity requirements', 'Monitor continuously; schedule maintenance and retraining', 'Periodically assess performance, reliability and safety: audits, testing', 'Manage and document incidents, issues and risks', 'Work with stakeholders to understand why incidents occur', 'Make public disclosures that meet transparency obligations'] }] },
    { id: 'IV', name: 'Governing AI deployment and use', qs: '21-25', week: 'Weeks 7-8', sec: [
      { id: 'IV.A', name: 'Key factors and risks in the decision to deploy', qs: '6-8', wk: 7, c: ['Understand use case context: objectives, data, workforce readiness', 'Understand differences among AI model types', 'Understand deployment options and adaptation techniques'] },
      { id: 'IV.B', name: 'Key activities to assess the AI system', qs: '5-7', wk: 7, c: ['Perform or review an impact assessment on the selected system', 'Identify and evaluate key terms and risks in vendor or licensing agreements', 'Identify risks and opportunities of deploying a proprietary model'] },
      { id: 'IV.C', name: 'Governing deployment and use', qs: '9-11', wk: 8, c: ['Apply policies and ethics to deployment: data governance, user training', 'Monitor continuously; schedule maintenance, updates, retraining', 'Periodically assess performance, reliability and safety', 'Document incidents, issues, risks and post-market monitoring plans', 'Forecast and reduce secondary uses and downstream harms', 'Establish external communication plans', 'Create policies and controls to deactivate or localize the system'] }] }
  ],
  banks: [
    { n: 'Official IAPP AIGP practice exam (100 questions, PDF, explanations)', u: 'https://store.iapp.org/aigp-practice-exam-digital/', u2: 'About $50 members, $60 non-members. The only official source. Save it for Week 9 and sit it once, timed.' },
    { n: 'Third-party Udemy practice-test courses', u: 'https://www.udemy.com/course/aigp-practice-exams/', u2: 'Many exist and quality varies. Screen: updated for BoK v2.1 (2026), explanations cite the BoK, recent reviews, and case-study style questions (about 30% of the real exam). Buy one or two, not six.' },
    { n: 'Your own questions', u: '', u2: 'Turn every miss into a flashcard with its BoK reference. Your error log is the most exam-like bank you will have.' }
  ]
};
