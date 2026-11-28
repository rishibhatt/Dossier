import type { Post } from "./posts"

/**
 * Portfolio-website posts by profession and by job-search step. Each targets one query, answers it in the first
 * lines of each section, links the real examples gallery and ends in the resume-to-website builder. Same rules as
 * posts.ts: no invented statistics, and claims about Dossier must match what ships.
 */
export const PORTFOLIO_POSTS: readonly Post[] = [
  {
    slug: "what-to-put-on-a-portfolio-website",
    title: "What to put on a portfolio website: the 7 parts that matter",
    seoTitle: "What to put on a portfolio website: 7 parts",
    description: "What to put on a portfolio website, in the order visitors read it: headline, proof of work, experience, contact. With what to leave out and a checklist.",
    ogTitle: "What goes on a portfolio website, in the order people read it",
    ogDescription: "Seven parts, the order that keeps a recruiter reading, and the things to cut.",
    query: "what to put on a portfolio website",
    category: "Portfolio",
    published: "2026-11-29",
    tool: "resume-to-website",
    toolPitch: "Upload your resume PDF and get these sections filled in from it. Free for one site.",
    body: [
      { t: "p", text: "A portfolio website needs seven things: a headline that says what you do, two to four pieces of work with results, a short version of your experience, your skills, proof from other people, a way to contact you, and one link you can share. Everything else is optional. This guide covers each part in the order a visitor reads it, then what to leave out." },

      { t: "h2", text: "1. A headline that names your job" },
      { t: "p", text: "The first screen should answer one question: what do you do, and for whom? Write your name, your role and one specific line under it. \"Product designer for booking and travel apps\" tells a recruiter where you fit. \"Creative thinker who loves design\" could be anyone." },
      { t: "p", text: "Use the job title people search for. If the job ads say \"Financial analyst\", do not call yourself a \"numbers storyteller\". Match the title on your resume and LinkedIn so the three agree." },

      { t: "h2", text: "2. Your work, with results" },
      { t: "p", text: "Show two to four pieces of work, best first. For each one, give the problem, your part and the result in a few lines. The result is the line people remember: \"Cut month-end close from 9 days to 6\" or \"Course completion went from half the class to most of it\"." },
      { t: "p", text: "Work does not have to be visual. A product manager can show a launch, an accountant an audit or a process fix, a teacher a unit plan with outcomes. If you have no work to show yet, see [portfolio website for freshers](/blog/portfolio-website-for-freshers)." },

      { t: "h2", text: "3. Experience, shorter than your resume" },
      { t: "p", text: "List your roles with dates and one result each. The full detail lives in your resume PDF, so link it. Visitors who want more will download it, and everyone else gets the outline in ten seconds." },

      { t: "h2", text: "4. Skills, grouped by use" },
      { t: "p", text: "Group skills by what you do with them: \"Analysis: SQL, Excel, Power BI\" reads better than a cloud of thirty logos. Leave out skill bars and percentages. \"Excel 90%\" means nothing; the project where you used it means a lot." },

      { t: "h2", text: "5. Proof from other people" },
      { t: "p", text: "One or two short quotes from a manager, client or professor carry more weight than anything you write about yourself. Use real quotes with the person's name and role, and ask before you publish them. Certifications, awards and press mentions belong here too." },

      { t: "h2", text: "6. A way to contact you" },
      { t: "p", text: "Email, LinkedIn and your resume PDF, visible without scrolling to the bottom on a phone. A contact form is optional; a plain email link works everywhere and never breaks." },

      { t: "h2", text: "7. One link you can share" },
      { t: "p", text: "A portfolio only works if people open it. Pick a short address, then put it in your resume header, LinkedIn Featured section, email signature and every application form with a \"website\" field. See [how to add your portfolio link to your resume](/blog/how-to-add-portfolio-link-to-resume) and [how to add it to LinkedIn](/blog/how-to-add-portfolio-to-linkedin)." },

      { t: "h2", text: "What to leave out" },
      { t: "ul", items: [
        "A long \"about me\" before any work. Put two lines about you under the headline and move on.",
        "Every project you have ever done. Three strong ones beat ten mixed ones.",
        "Personal details a resume would leave out: date of birth, marital status, home address.",
        "Animations that delay the first line of text, especially on phones.",
        "Dead links. Check every link the week you apply.",
      ] },

      { t: "h2", text: "A checklist before you publish" },
      { t: "ol", items: [
        "Can a stranger say what you do after five seconds on the first screen?",
        "Does each piece of work have a result in its first two lines?",
        "Does the title match your resume and LinkedIn?",
        "Do the email link and resume PDF work on a phone?",
        "Is the page title your name and role, so it reads well in search results and link previews?",
      ] },
      { t: "p", text: "To see how other people laid these parts out, browse the [portfolio examples](/portfolio-examples): real sites people built from their resumes and chose to share." },

      { t: "h2", text: "The fast way to build it" },
      { t: "p", text: "Most of these parts are already in your resume. [Dossier](/tools/resume-to-website) reads your resume PDF and sets it out as a portfolio site with your headline, experience and skills filled in. You add the work and the quotes, pick a look, and publish at one link. One site is free." },
      { t: "tip", text: "Write the result line for each piece of work first, before the description. If you cannot write a result, that piece may not belong on the page." },
    ],
    faq: [
      { q: "What should be on a portfolio website?", a: "A headline that says what you do, two to four pieces of work with results, a short experience section, grouped skills, quotes or credentials from other people, contact details and a link to your resume PDF." },
      { q: "How many projects should a portfolio website have?", a: "Two to four. Visitors read the first one or two closely and skim the rest, so lead with the work closest to the job you want." },
      { q: "Should I put my resume on my portfolio website?", a: "Yes, as a PDF link. Keep the site's experience section short and let the PDF carry the full detail for anyone who wants it." },
      { q: "Do I need a portfolio website if my work is not visual?", a: "It helps in most fields. Product managers, accountants, teachers and marketers can show launches, process fixes, lesson plans or campaigns with results, which a resume can only list." },
    ],
  },
  {
    slug: "product-manager-portfolio-website",
    title: "Product manager portfolio website: what to show when your work is decisions",
    seoTitle: "Product manager portfolio: what to show",
    description: "A product manager portfolio shows how you decide, not how a screen looks. What to include, how to write a PM case study, and how to handle NDA work.",
    ogTitle: "How to build a product manager portfolio when your work is decisions",
    ogDescription: "Case studies, NDA work, and the first screen a hiring manager reads.",
    query: "product manager portfolio",
    category: "Portfolio",
    published: "2026-11-29",
    tool: "resume-to-website",
    toolPitch: "Upload your PM resume and get a portfolio site with your launches and experience filled in. Free for one site.",
    body: [
      { t: "p", text: "A product manager portfolio is a short website with two or three case studies that show how you found a problem, chose what to build, shipped it and measured the result. Hiring managers read it to judge your judgement, so the writing matters more than the design. This guide covers what to include, how to structure a PM case study, and what to do when your best work is under NDA." },

      { t: "h2", text: "Do product managers need a portfolio?" },
      { t: "p", text: "It is not required, and many PMs are hired without one. It helps most when you are switching into product, moving up to a senior role, or applying to companies where many candidates have similar resumes. A resume says \"Launched X\". A case study shows why X, what you cut, and what happened after." },

      { t: "h2", text: "The first screen" },
      { t: "p", text: "Your name, your title and the kind of product you work on: \"Product manager, B2B payments and billing\" or \"Associate PM, consumer mobile apps\". Under it, one line of proof, such as the scale of what you own. Then links to LinkedIn, your resume PDF and email." },

      { t: "h2", text: "How to write a PM case study" },
      { t: "p", text: "Use the same six-part structure for each one, and keep it to one screen of reading per part:" },
      { t: "ol", items: [
        "Context: the product, the users and your role, in two sentences.",
        "Problem: what was wrong and how you knew. Name the signal: support tickets, a funnel drop, interviews, a sales blocker.",
        "Options: two or three things you could have done, and why you picked one. This is the part hiring managers read most closely.",
        "What shipped: scope, what you cut, who you worked with.",
        "Result: the metric that moved, with the time frame. If it did not move, say so and say what you learned.",
        "What you would do differently. One honest line beats a page of polish.",
      ] },
      { t: "p", text: "Pick case studies that match the job. For a growth PM role, lead with an experiment. For a platform role, lead with the API or internal tool. The [product manager resume example](/resume-examples/product-manager) and [PM keyword list](/resume-keywords/product-manager) show the language hiring teams use." },

      { t: "h2", text: "What if my work is under NDA?" },
      { t: "p", text: "Describe the problem and the method in general terms and leave out what is confidential. Replace exact numbers with relative ones (\"cut drop-off by about a third\"), rename internal tools, and do not use screenshots of internal systems. If you are unsure, ask your manager what can be shared. A well-written, anonymised case study still shows how you think." },

      { t: "h2", text: "What else belongs on the page" },
      { t: "ul", items: [
        "Experience: roles with one outcome each. Link the resume PDF for the rest.",
        "Skills grouped by use: discovery (interviews, surveys), delivery (roadmaps, specs), data (SQL, analytics tools).",
        "A short quote from an engineering lead or designer you worked with, with their permission.",
        "Writing samples if you have them: a public spec, a blog post, a talk.",
      ] },

      { t: "h2", text: "Mistakes that cost interviews" },
      { t: "ul", items: [
        "Case studies that describe features and skip the decision. \"We built a dashboard\" is not a case study.",
        "Taking credit for the whole team's work. Say what you did and who did the rest.",
        "Long frameworks pasted in. One sentence on the method is enough.",
        "No result. If a launch has no number, say what you watched and what changed.",
      ] },

      { t: "h2", text: "Build it in an evening" },
      { t: "p", text: "Your resume already holds the launches, dates and outcomes. [Dossier](/tools/resume-to-website) turns the PDF into a portfolio site, then you add a case study per launch and publish at one link, free for one site. For layouts other people used, see the [portfolio examples](/portfolio-examples)." },
      { t: "tip", text: "Write the \"options\" part of each case study first. If you cannot name the alternatives you turned down, the case study will read like a feature list." },
    ],
    faq: [
      { q: "What should a product manager portfolio include?", a: "Two or three case studies covering the problem, the options you considered, what shipped and the result, plus a short experience section, grouped skills, a resume PDF and contact links." },
      { q: "How do I make a PM portfolio with NDA work?", a: "Describe the problem and your method in general terms, use relative numbers instead of exact ones, rename internal tools and leave out screenshots of internal systems. Check with your manager if you are unsure." },
      { q: "How long should a PM case study be?", a: "Short enough to read in three to five minutes. Six short parts (context, problem, options, what shipped, result, what you would change) is enough." },
    ],
  },
  {
    slug: "marketing-portfolio-website",
    title: "Marketing portfolio website: how to show campaigns that worked",
    seoTitle: "Marketing portfolio website: what to include",
    description: "How to build a marketing portfolio website: which campaigns to show, how to write each one up with results, and what to do when the numbers belong to a client.",
    ogTitle: "A marketing portfolio that shows campaign results",
    ogDescription: "Which campaigns to pick, how to write them up, and how to handle client numbers.",
    query: "marketing portfolio",
    category: "Portfolio",
    published: "2026-11-29",
    tool: "resume-to-website",
    toolPitch: "Upload your marketing resume and get a portfolio site you can add campaigns to. Free for one site.",
    body: [
      { t: "p", text: "A marketing portfolio website shows three to five campaigns or pieces of work, each with the goal, what you did, the channel and the result. Hiring managers want to see that you can tie work to numbers, so a plain page with clear results beats a gallery of ads with no context. This guide covers what to pick, how to write each piece up, and how to show client work you cannot fully share." },

      { t: "h2", text: "What a marketing portfolio should show" },
      { t: "p", text: "Pick work that matches the role. A performance marketer leads with paid campaigns and tests. A content marketer leads with articles and the traffic or leads they brought. A brand or social role leads with creative and reach. Mixing everything together makes it hard to see what you are best at." },
      { t: "ul", items: [
        "Campaigns: goal, audience, channel, budget range if you can share it, result.",
        "Content: the piece, where it ran, and what it did (search rankings, signups, shares).",
        "Experiments: what you tested, the result, and what you changed after.",
        "Email or lifecycle work: the sequence, the trigger and the conversion change.",
      ] },

      { t: "h2", text: "How to write up one campaign" },
      { t: "p", text: "Keep each write-up to five short parts. Lead with the result, because that is the line a busy reader keeps:" },
      { t: "ol", items: [
        "Result first: \"Brought cost per lead down by a quarter in eight weeks.\"",
        "Goal and audience: who you were trying to reach and why.",
        "What you did: channels, creative, targeting, and the one decision that mattered most.",
        "Your part: if a team ran it, say which pieces were yours.",
        "Proof: a screenshot of the ad or post, a chart with labels, or a link to the live piece.",
      ] },

      { t: "h2", text: "Client numbers you cannot share" },
      { t: "p", text: "Use relative numbers (\"doubled organic signups\") instead of absolute ones, blur client names or describe them by type (\"a mid-size D2C skincare brand\"), and ask before showing work you made for a client. If you have a portfolio clause in your contract, it usually says what you can show. When in doubt, ask." },

      { t: "h2", text: "No campaigns yet?" },
      { t: "p", text: "Run a small one for yourself, a friend's business or a student society: a newsletter, a local ads test with a small budget, a content series. Real results from a small project beat invented results from a big one, and interviewers will ask about the numbers. See the [digital marketing specialist resume example](/resume-examples/digital-marketing-specialist) and the [digital marketer keywords](/resume-keywords/digital-marketer) for the skills to name." },

      { t: "h2", text: "Rest of the page" },
      { t: "ul", items: [
        "Headline: role and specialty, such as \"Performance marketer, paid search and social for e-commerce\".",
        "Experience: short, with one result per role. Link the full [marketing manager style resume](/resume-examples/marketing-manager) as a PDF.",
        "Tools grouped by use: ads platforms, analytics, email, design.",
        "A quote from a client or manager, with permission.",
      ] },

      { t: "h2", text: "Build it from your resume" },
      { t: "p", text: "[Dossier](/tools/resume-to-website) turns your marketing resume into a portfolio site with your experience and skills set out, and you add a section per campaign. Publish at one link, free for one site. To see real sites people made, browse the [portfolio examples](/portfolio-examples)." },
      { t: "tip", text: "Label every chart. A line going up means nothing until the reader knows it is leads per week and when your campaign started." },
    ],
    faq: [
      { q: "What should a marketing portfolio include?", a: "Three to five campaigns or pieces of work, each with the goal, audience, what you did, your part and the result, plus a short experience section, grouped tools and contact details." },
      { q: "How do I show client results in a marketing portfolio?", a: "Use relative numbers instead of absolute ones, describe the client by type if the name is confidential, and ask before showing client work. Check your contract for a portfolio clause." },
      { q: "Can I make a marketing portfolio with no experience?", a: "Yes. Run a small real campaign for yourself, a friend's business or a student group, and report the actual results. Interviewers ask about the numbers, so keep them real." },
    ],
  },
  {
    slug: "teacher-portfolio-website",
    title: "Teacher portfolio website: what to include and how to build one",
    seoTitle: "Teacher portfolio website: what to include",
    description: "What to put on a teacher portfolio website: teaching philosophy, lesson plans, student outcomes, certifications. How to keep student privacy and build it quickly.",
    ogTitle: "A teacher portfolio website schools actually read",
    ogDescription: "Philosophy, lesson plans, outcomes and credentials, with student privacy kept.",
    query: "teacher portfolio",
    category: "Portfolio",
    published: "2026-11-29",
    tool: "resume-to-website",
    toolPitch: "Upload your teaching resume and get a portfolio site with your experience and certifications set out. Free for one site.",
    body: [
      { t: "p", text: "A teacher portfolio website is a short site that shows how you teach: a brief teaching philosophy, two or three lesson or unit plans, evidence of student progress, your certifications and your experience. Principals and hiring panels use it to see your classroom before they meet you. This guide covers each section and how to show student work without breaking privacy." },

      { t: "h2", text: "Why teachers use a portfolio website" },
      { t: "p", text: "A resume lists the subjects and years you taught. A portfolio shows a lesson, a project your class made, or how you adapted a unit for different learners. It also gives you one link for applications, interviews and LinkedIn, and many school application forms have a field for one." },

      { t: "h2", text: "What to include" },
      { t: "ol", items: [
        "Headline: subject, level and setting. \"Secondary maths teacher, Grades 8 to 10, CBSE\" or \"Early years teacher, play-based learning\".",
        "Teaching philosophy: four to six sentences in plain words. What you believe about learning and one example of it in your classroom.",
        "Two or three lesson or unit plans: the goal, the activity, how you checked understanding, and what you changed afterwards.",
        "Student progress: what improved and how you measured it, described at class level, never by named student.",
        "Certifications and training: teaching qualifications, eligibility tests you have passed, and recent workshops.",
        "Experience: schools, years, subjects and one result per role.",
        "References or quotes from a head of department or principal, with permission.",
      ] },

      { t: "h2", text: "How to show student work safely" },
      { t: "p", text: "Follow your school's policy first. In general: use work without names, faces or anything that identifies a child; describe outcomes at class level; get written permission from the school (and from parents, where the policy requires it) before posting any student work. When in doubt, show your materials instead, such as the worksheet, the rubric or the project brief." },

      { t: "h2", text: "Write the philosophy in your own words" },
      { t: "p", text: "Panels read many philosophy statements that sound the same. Skip the general lines about every child being unique and describe one thing you do: \"Every unit starts with a question the class votes on, and the final test asks them to answer it.\" A specific practice is easier to remember and easier to ask you about in an interview." },

      { t: "h2", text: "Common mistakes" },
      { t: "ul", items: [
        "Too many documents. Three good lesson plans beat a folder of thirty.",
        "Student photos or names without permission.",
        "A philosophy section longer than everything else on the page.",
        "Out-of-date certifications. Add the date to each one.",
      ] },

      { t: "h2", text: "Build it from your teaching resume" },
      { t: "p", text: "Your resume already has your schools, subjects and qualifications. [Dossier](/tools/resume-to-website) reads the PDF and sets it out as a portfolio site; you add your philosophy and lesson plans, then publish at one link, free for one site. For the resume itself, see the [secondary school teacher resume example](/resume-examples/secondary-school-teacher). For real sites people published, see the [portfolio examples](/portfolio-examples)." },
      { t: "tip", text: "Ask a colleague to read your site for two minutes and tell you what your classroom is like. If their answer matches what you would say, the portfolio works." },
    ],
    faq: [
      { q: "What should be in a teacher portfolio?", a: "A short teaching philosophy, two or three lesson or unit plans, evidence of class-level student progress, certifications with dates, your teaching experience and references or quotes used with permission." },
      { q: "Can I put student work in my teacher portfolio?", a: "Only within your school's policy and with the permissions it requires. Remove names, faces and anything that identifies a child, and describe outcomes at class level." },
      { q: "Is a teacher portfolio website better than a PDF?", a: "Use both. Many applications still ask for a PDF resume, and the website gives the panel one link to see your lessons and credentials before the interview." },
    ],
  },
  {
    slug: "architecture-portfolio-website",
    title: "Architecture portfolio website for students and graduates",
    seoTitle: "Architecture portfolio website for students",
    description: "How architecture students and graduates should build a portfolio website: which projects to show, how to present each one, and how it works with the PDF portfolio.",
    ogTitle: "An architecture portfolio website that works with your PDF",
    ogDescription: "Project choice, layout per project, and when firms want the PDF instead.",
    query: "architecture portfolio for students",
    category: "Portfolio",
    published: "2026-11-29",
    tool: "resume-to-website",
    toolPitch: "Upload your resume and get a portfolio site with a gallery for your projects. Free for one site.",
    body: [
      { t: "p", text: "An architecture portfolio website for a student or graduate shows four to six projects, each with a short brief, your role, key drawings and images, and one line on the idea. It works alongside the PDF portfolio most firms and schools ask for: the PDF is what you attach, and the website is the link you put everywhere else. This guide covers project choice, how to present each project, and how to keep the two in step." },

      { t: "h2", text: "Website or PDF portfolio?" },
      { t: "p", text: "Both. Many firms and master's programmes ask for a PDF, often with a page or file-size limit, so read each application's rules and follow them exactly. The website is for everything that is not a formal application: your resume header, LinkedIn, emails to firms, and conversations at juries or events. It can also hold more than the PDF limit allows." },

      { t: "h2", text: "Which projects to show" },
      { t: "ul", items: [
        "Four to six projects. Fewer, deeper projects read better than many thin ones.",
        "Your strongest project first, even if it is not the most recent.",
        "Range across scales and types: a housing or urban project, a smaller building, a detail or construction study.",
        "Internship or office work, if the office allows it. Say what you drew and what the team did.",
        "One non-studio piece if it is strong: a competition entry, a built installation, sketching or model-making.",
      ] },

      { t: "h2", text: "How to present one project" },
      { t: "ol", items: [
        "Title, year, type and whether it was studio, internship or competition work.",
        "The brief and the site in two or three sentences.",
        "The idea in one line. \"A school arranged around a shaded central court\" is easier to remember than a paragraph of theory.",
        "Five to ten images in reading order: a hero image, plan, section, a detail, and process work such as sketches or models.",
        "Your role if it was group work.",
      ] },
      { t: "p", text: "Label every drawing (plan, section, scale) and caption images in a few words. Compress images so the site opens fast on a phone; a reviewer between meetings will not wait for large files." },

      { t: "h2", text: "The rest of the site" },
      { t: "ul", items: [
        "Headline: \"B.Arch graduate, 2026\" or \"Architectural assistant, interested in housing and adaptive reuse\".",
        "Software and skills grouped by use: drafting, 3D and rendering, presentation, model-making.",
        "Education, internships and awards with dates.",
        "Your PDF portfolio and resume as downloads, plus email and LinkedIn.",
      ] },

      { t: "h2", text: "Mistakes juries and firms notice" },
      { t: "ul", items: [
        "Only renders. Show plans, sections and process too; they show how you think.",
        "Unlabelled drawings and no scale.",
        "Group work with no note on your part.",
        "A different set of projects on the website and the PDF with no reason. Keep the core the same.",
      ] },

      { t: "h2", text: "Build the site in an evening" },
      { t: "p", text: "Start from your resume. [Dossier](/tools/resume-to-website) reads the PDF and sets out your education, internships and skills as a site, and you add a Gallery section for each project's images. Publish at one link, free for one site, and see other people's sites in the [portfolio examples](/portfolio-examples)." },
      { t: "tip", text: "Write the one-line idea for each project before you pick images. Then choose only the images that show that idea." },
    ],
    faq: [
      { q: "How many projects should an architecture student portfolio have?", a: "Four to six, with the strongest first. Show a range of scales and include plans, sections and process work, not only renders." },
      { q: "Do architecture firms want a website or a PDF portfolio?", a: "Most applications ask for a PDF, often with size or page limits. A website is useful alongside it as the link in your resume, emails and LinkedIn." },
      { q: "Should I include group projects in my architecture portfolio?", a: "Yes, if they are strong, but say clearly which parts you designed or drew and what the rest of the group did." },
    ],
  },
  {
    slug: "chartered-accountant-portfolio-website",
    title: "Portfolio website for chartered accountants: what to show and what to avoid",
    seoTitle: "Chartered accountant portfolio website",
    description: "What a CA or CA student should put on a portfolio website: articleship work, audits, tax and process fixes, credentials. And how to keep it within ICAI's rules.",
    ogTitle: "A portfolio website for chartered accountants and CA students",
    ogDescription: "Articleship, audits, tax work and credentials, shown without breaking client confidentiality.",
    query: "portfolio website for chartered accountant",
    category: "Portfolio",
    published: "2026-11-29",
    tool: "resume-to-website",
    toolPitch: "Upload your CA resume and get a clean portfolio site with your experience and credentials set out. Free for one site.",
    body: [
      { t: "p", text: "A portfolio website for a chartered accountant or CA student is a short professional page: your qualification and focus, the kinds of work you have done (audit, tax, GST, financial reporting, process improvement), your experience, and your credentials. It gives a recruiter or partner more than a resume can, while keeping client details confidential. This guide covers what to include, how to describe work without naming clients, and what to check before you publish." },

      { t: "h2", text: "Who it helps most" },
      { t: "ul", items: [
        "CA finalists and newly qualified CAs applying to firms and companies.",
        "CAs moving from practice to industry, who need to show business impact, not only compliance work.",
        "Professionals in specialised areas (transfer pricing, IFRS or Ind AS, forensic audit) who want one place that explains the specialty.",
      ] },

      { t: "h2", text: "What to include" },
      { t: "ol", items: [
        "Headline: qualification, status and focus. \"CA Final, articleship in statutory audit and GST\" or \"Chartered Accountant, Ind AS reporting for manufacturing\".",
        "Areas of work: three to five, each with what you did and at what scale, in general terms.",
        "Two or three work write-ups: the problem, what you did, the outcome. Process fixes are strong here, such as a reconciliation that used to take days.",
        "Experience: articleship firm, roles and dates, with one outcome each.",
        "Credentials: qualification with year, exam attempts if you want to show them, certificate courses with dates.",
        "Tools: accounting software, Excel skills, data tools.",
        "Contact: email, LinkedIn, resume PDF.",
      ] },

      { t: "h2", text: "Describe work without naming clients" },
      { t: "p", text: "Client information is confidential. Describe clients by type and size (\"a listed auto-components company\", \"an NGO with foreign contribution funding\"), use relative or rounded figures, and leave out anything a reader could use to identify the client. Never post working papers, client documents or screenshots of client data." },

      { t: "h2", text: "Check ICAI's rules if you are in practice" },
      { t: "p", text: "ICAI sets rules on how members, and especially members in practice, may present themselves online, including what a website may contain and how services may be described. Read the current guidelines on the ICAI website before you publish, and if your page is for a practice, keep it to factual information. A page made for job applications, describing your own experience, is the simpler case, but the confidentiality rules apply either way." },

      { t: "h2", text: "Mistakes to avoid" },
      { t: "ul", items: [
        "Client names, logos or figures that identify a client.",
        "Claims you cannot back up, such as \"saved crores in tax\" with no context.",
        "A long list of every assignment from articleship. Pick the work that matches the role.",
        "Missing dates on qualifications and courses.",
      ] },

      { t: "h2", text: "Build it from your resume" },
      { t: "p", text: "Your CA resume already has your articleship, qualifications and areas of work. [Dossier](/tools/resume-to-website) turns the PDF into a portfolio site with a calm, professional look, and you add a short write-up for each area. Publish at one link, free for one site. For the resume, see the [senior accountant resume example](/resume-examples/senior-accountant); for real sites, the [portfolio examples](/portfolio-examples)." },
      { t: "tip", text: "Write each work write-up so a partner at another firm could read it without learning who the client was. If they could guess, rewrite it." },
    ],
    faq: [
      { q: "Should a chartered accountant have a portfolio website?", a: "It helps CA finalists, newly qualified CAs and those moving into industry or a specialty, because it can show the kind of work and outcomes a resume only lists. Keep client details confidential." },
      { q: "What should a CA put on a portfolio website?", a: "Qualification and focus, three to five areas of work described in general terms, two or three work write-ups with outcomes, experience, dated credentials, tools and contact details." },
      { q: "Are there rules for chartered accountants' websites in India?", a: "Yes. ICAI has guidelines on how members present themselves online, with stricter rules for members in practice. Read the current guidelines on the ICAI website before publishing." },
    ],
  },
  {
    slug: "personal-website-vs-linkedin",
    title: "Personal website vs LinkedIn: do you need both?",
    seoTitle: "Personal website vs LinkedIn: do you need both?",
    description: "LinkedIn is where recruiters search. A personal website is what you control. What each does better, who needs both, and how to link them so they help each other.",
    ogTitle: "Personal website or LinkedIn? What each one does better",
    ogDescription: "Where recruiters find you, where you control the story, and how to use both.",
    query: "personal website vs linkedin",
    category: "Portfolio",
    published: "2026-11-29",
    tool: "resume-to-website",
    toolPitch: "Turn your resume into a personal website and link it from LinkedIn. Free for one site.",
    body: [
      { t: "p", text: "LinkedIn is where recruiters search for people. A personal website is where you show your work the way you choose. Most job seekers should have a complete LinkedIn profile first, and add a personal website when their work is easier to show than to list, or when they want one link that holds everything. This guide compares the two and shows how to make them work together." },

      { t: "h2", text: "What LinkedIn does better" },
      { t: "ul", items: [
        "Being found. Recruiters search LinkedIn by title, skill and location; a personal site is found mostly by people who already have your name.",
        "Network signals: mutual connections, recommendations and your activity.",
        "Messages: recruiters can reach you inside the platform.",
        "Easy updates: a new job takes a minute to add.",
      ] },

      { t: "h2", text: "What a personal website does better" },
      { t: "ul", items: [
        "Showing work. Case studies, images, lesson plans or campaigns with results fit far better on your own page than in LinkedIn's Featured section.",
        "Control. You choose the order, the layout and what comes first. No ads and no suggestions for other candidates beside your name.",
        "One link for everything: resume PDF, work, contact, and your LinkedIn.",
        "Your name in search. A page titled with your name and role can appear when someone searches you.",
      ] },

      { t: "h2", text: "Who needs both" },
      { t: "p", text: "You probably need both if your work can be shown (design, writing, marketing, architecture, teaching, product), if you are switching careers and need to explain the move, or if you freelance. You can wait on a website if you are in a field where hiring is mostly by referral and credentials, your LinkedIn is not complete yet, or you have nothing you can show beyond the resume. For a field-by-field guide, see [do you need a portfolio website](/blog/do-you-need-a-portfolio-website)." },

      { t: "h2", text: "How to make them work together" },
      { t: "ol", items: [
        "Use the same headline on both, and the same job title on your resume.",
        "Add your website to LinkedIn in three places: the Contact info website field, the Featured section, and your About text. Steps are in [how to add your portfolio to LinkedIn](/blog/how-to-add-portfolio-to-linkedin).",
        "Link LinkedIn from your website's contact section.",
        "Keep LinkedIn short and let the website carry the detail. The About section can end with one line pointing to your site.",
      ] },
      { t: "p", text: "For LinkedIn wording, the free [headline writer](/tools/headline-writer) and [About section builder](/tools/linkedin-about) help with the first lines." },

      { t: "h2", text: "What about a link-in-bio page?" },
      { t: "p", text: "A link-in-bio page is a short list of links, useful on Instagram or X. It can point to your portfolio. Dossier has a free [link-in-bio page](/tools/link-in-bio) if you need both." },

      { t: "h2", text: "Make the website from your resume" },
      { t: "p", text: "If you have a resume, most of the website is written. [Dossier](/tools/resume-to-website) turns the PDF into a personal site you can restyle and publish at one link, free for one site. See [portfolio examples](/portfolio-examples) from people who did it." },
      { t: "tip", text: "Search your own name in a private browser window. Whatever shows first is what a recruiter sees first. A site titled with your name and role gives you a say in it." },
    ],
    faq: [
      { q: "Is a personal website better than LinkedIn?", a: "They do different jobs. LinkedIn is better for being found by recruiters; a personal website is better for showing your work and controlling how it is presented. Most people should finish LinkedIn first." },
      { q: "Should I put my personal website on LinkedIn?", a: "Yes, in the Contact info website field, the Featured section and the About text, so profile visitors can open your work in one tap." },
      { q: "Do recruiters look at personal websites?", a: "Recruiters and hiring managers open them when a candidate links one, often after the resume or LinkedIn caught their interest. A website helps most once someone is already looking at you." },
    ],
  },
  {
    slug: "how-to-send-portfolio-to-recruiter",
    title: "How to send your portfolio to a recruiter (with email examples)",
    seoTitle: "How to send your portfolio to a recruiter",
    description: "How to share your portfolio with a recruiter: link or PDF, where to put it in an email or application, and three short email examples you can adapt.",
    ogTitle: "How to send your portfolio to a recruiter, with examples",
    ogDescription: "Link or PDF, where it goes, and three short emails you can adapt.",
    query: "how to send portfolio to recruiter",
    category: "Portfolio",
    published: "2026-11-29",
    tool: "resume-to-website",
    toolPitch: "Get a portfolio link from your resume PDF, ready to paste into emails and forms. Free for one site.",
    body: [
      { t: "p", text: "Send your portfolio as a link in the body of the email, close to the top, with one line saying what the recruiter will find there. Attach your resume as a PDF, and attach a PDF portfolio only if the job ad asks for one. In application forms, put the link in the website or portfolio field and in your resume header. Below are the details and three short email examples." },

      { t: "h2", text: "Link or attachment?" },
      { t: "p", text: "A link is better in most cases: it is small, opens on any phone, and always shows your latest version. Attachments can be blocked by email filters or size limits and go out of date. Send a PDF portfolio when the job ad, the form or the recruiter asks for one, and follow their size and format rules." },

      { t: "h2", text: "Where to put the link" },
      { t: "ul", items: [
        "In the email body, in the first or second paragraph, not only in your signature.",
        "In your resume header next to your email and phone. See [how to add a portfolio link to your resume](/blog/how-to-add-portfolio-link-to-resume).",
        "In the \"website\" or \"portfolio\" field of the application form.",
        "On LinkedIn, so a recruiter who checks your profile finds it too.",
      ] },
      { t: "p", text: "Write the full link as text, or use descriptive link text such as \"my portfolio\", and test it from a phone before you send. A short address such as yourname at a builder's domain is easier to type and trust than a long string." },

      { t: "h2", text: "Email example: applying to a posted job" },
      { t: "p", text: "Subject: Application for Data Analyst (ref 2041), Priya Sharma. Body: \"Hello Ms Rao, I am applying for the Data Analyst role posted on your careers page. My portfolio shows two projects close to this role, including a sales dashboard built on retail data: [link]. My resume is attached as a PDF. I would be glad to talk about how I could help your team. Thank you, Priya Sharma, [phone]\"" },

      { t: "h2", text: "Email example: replying to a recruiter" },
      { t: "p", text: "\"Hi Arjun, thanks for reaching out about the product designer role. Yes, I am interested. My portfolio is here: [link]. The checkout redesign is the case study closest to what you described. My resume is attached. I am free for a call on Tuesday or Wednesday afternoon. Best, Sam\"" },

      { t: "h2", text: "Email example: following up after an interview" },
      { t: "p", text: "\"Hello Dr Mehta, thank you for your time today. You asked about how I plan a unit for mixed-ability classes, so I have added that unit plan to my portfolio: [link]. I enjoyed hearing about the school's science fair and would be glad to help with it. Regards, Anika\"" },
      { t: "p", text: "For full cover letters, the free [cover letter maker](/cover-letter) writes one from your resume and the job ad." },

      { t: "h2", text: "Before you send" },
      { t: "ol", items: [
        "Open the link on your phone and check it loads fast.",
        "Make sure the first screen says your name and role.",
        "Put the work closest to this job first, or name it in the email.",
        "Check that the resume PDF on the site is the same one you are attaching.",
      ] },

      { t: "h2", text: "Need a link to send?" },
      { t: "p", text: "[Dossier](/tools/resume-to-website) turns your resume PDF into a portfolio site with one short link, free for one site. After you publish, it shows where to put the link: resume, LinkedIn, email signature. See real sites in the [portfolio examples](/portfolio-examples)." },
      { t: "tip", text: "Point the recruiter at one specific piece of work in the email. \"The checkout redesign is the closest to this role\" gets that piece read; a bare link often gets a glance." },
    ],
    faq: [
      { q: "Should I attach my portfolio or send a link?", a: "Send a link in the email body in most cases, and attach a PDF portfolio only when the job ad or recruiter asks for one. Always attach your resume as a PDF." },
      { q: "Where do I put my portfolio link in an email?", a: "In the first or second paragraph, with one line saying what the recruiter will find there. Also put it in your resume header and signature." },
      { q: "How do I send a portfolio to a recruiter on LinkedIn?", a: "Reply in the LinkedIn message with the link and one line pointing to the most relevant piece of work, and add the link to your profile's Featured section so it is there when they check." },
    ],
  },
]
