/**
 * Full tier copy, received verbatim from Hero 2026-11-25 (the source
 * "2026-27 Strategic Vision" / marketing-plan material referenced at the
 * top of the project plan doc). Supersedes the short eyebrow+paragraph
 * copy that still lives in TierPreview.jsx for the homepage cards.
 *
 * Per Hero's explicit "dont use the emojis": every emoji that prefixed a
 * heading in the source doc has been dropped. Per the standing site-wide
 * copy rule (never use em-dashes), any separator in the source that would
 * have been typed as an em-dash is rendered here as a period or colon
 * instead; nothing else about the wording was changed.
 *
 * Structure is generic on purpose (title/body/bullets/subsections) so one
 * TierPage.jsx component can render all three tiers without per-tier
 * layout code.
 */

export const TIERS = {
  origins: {
    key: 'origins',
    name: 'Origins',
    price: 'Free',
    priceNote: null,
    eyebrow: 'Where knowledge begins.',
    intro:
      "Origins is the open entry point into the Sovereign University ecosystem; a space for curiosity, reflection, and connection. This is where the path begins, where questions are welcomed, and exploration is encouraged. A free and open space, designed to spark interest, build trust, and nurture relationships with knowledge, community, and self.",
    sections: [
      {
        title: 'What Is Origins?',
        body:
          "Origins is a public learning space where culture, history, technology, and imagination intersect. It's where participants begin exploring how knowledge lives in the land, in our stories, and in our shared future. You don't need experience. You don't need permission. You only need to be ready.",
      },
      {
        title: "What You'll Find Inside",
        subsections: [
          {
            title: 'Origins Lab',
            body: 'Short, interactive learning experiences designed to spark curiosity and reflection. These include:',
            bullets: [
              'Website-based games and trivia',
              'Interactive prompts and mini challenges',
              'Explorations rooted in culture, history, science, and systems thinking',
            ],
          },
          {
            title: 'Weekly Challenges',
            body:
              'Each week, participants are invited to engage with a simple, meaningful challenge connected to real life, from observation and reflection to creative expression and inquiry. Challenges often extend into:',
            bullets: ['Nature', 'Home spaces', 'Community environments', 'Digital storytelling'],
          },
          {
            title: 'Learning Threads',
            body: 'Ongoing conversations across social platforms where learning continues beyond the screen. These include:',
            bullets: ['Guided reflection prompts', 'Community questions', 'Short-form lessons and insights'],
            trailing: 'Participants can engage at their own pace and comfort level.',
          },
          {
            title: 'Selected Lesson Clips',
            body: 'Curated clips from Sovereign University learning experiences that introduce key ideas, themes, and approaches. These are designed to:',
            bullets: ['Inspire curiosity', 'Offer glimpses into deeper learning pathways', 'Support self-guided exploration'],
          },
        ],
      },
    ],
    closing: {
      title: 'Begin at the Beginning',
      body: "If you're curious. If you're seeking meaningful learning. If you're ready to explore what's possible. Welcome to Origins.",
      cta: 'Join Origins',
    },
  },

  rooted: {
    key: 'rooted',
    name: 'The Rooted Collective',
    price: '$99/month',
    priceNote: null,
    location: 'In person in the St. Louis metro area',
    locationNote: "Not near St. Louis? Origins and The Vanguard's Virtual plan are open to families anywhere.",
    eyebrow: 'Where Learning Takes Root in Community, Culture, and Care',
    intro:
      "The Rooted Collective is Sovereign University's community-centered learning experience for middle and high school scholars in and around the St. Louis metro area who thrive through connection, creativity, and real-world engagement. This is where curiosity becomes practice. Our youth scholars learn with each other, not just beside one another. Through shared experiences, collective projects, and place-based learning, participants build confidence, cultural awareness, and a deeper understanding of the systems shaping their lives. This is not school as usual. This is learning in relationship.",
    sections: [
      {
        title: 'What Is the Rooted Collective?',
        body:
          'The Rooted Collective is a hybrid learning experience designed to strengthen community, identity, and real-world problem solving through hands-on exploration. Participants gather regularly for:',
        bullets: ['Collaborative projects', 'Experiential learning', 'Cultural exploration', 'Guided reflection'],
        trailing: 'All grounded in the belief that community is both the classroom and the curriculum.',
      },
      {
        title: "Who It's For",
        bullets: [
          'Middle and high school learners who live in or near the St. Louis metro area',
          'Families seeking meaningful, culturally grounded learning experiences',
          'Youth who learn best through experience, movement, and collaboration',
          'Families looking for connection without overcommitment',
        ],
        trailing: 'This program offers structure without rigidity and depth without pressure.',
      },
      {
        title: "What's Included",
        subsections: [
          {
            title: 'Community Learning Experiences',
            bullets: [
              '2 to 3 in-person meet-ups per month in the St. Louis metro area (September through May)',
              'Saturdays, 10:00 AM to 2:00 PM',
              'Collaborative projects, challenges, and discussions',
              'Learning rooted in culture, land, and lived experience',
            ],
          },
          {
            title: 'Monthly Field Experiences',
            body: 'Learners explore St. Louis as a classroom through curated visits such as:',
            bullets: ['Urban farms and food systems', 'Museums and cultural institutions', 'Community history sites', 'Interactive learning spaces'],
            trailing: 'These experiences help youth understand how systems function beyond textbooks.',
          },
          {
            title: 'Project-Based Learning',
            body: 'Participants engage in long-term, hands-on projects that blend:',
            bullets: ['Research', 'Creativity', 'Technology', 'Storytelling'],
            trailing: 'Each project culminates in a sharable artifact or presentation.',
          },
        ],
      },
      {
        title: 'Learning Themes by Trimester',
        subsections: [
          {
            title: 'Trimester 1: Self, Identity & Genealogy',
            body: '"To know where we are going, we must understand where we come from." Learners explore:',
            bullets: ['Family histories and storytelling', 'Genealogy tools and archives', 'Identity, culture, and belonging', 'Connections between self, land, and technology'],
            trailing:
              'Signature Project: the "I Am" Genealogy Project. Learners create a personal archive using oral histories, family trees, museum resources, and digital or physical storytelling formats.',
          },
          {
            title: 'Trimester 2: Technology Odyssey',
            body: 'Imagination, innovation, and the future we are building. Learners explore:',
            bullets: ['Virtual reality and immersive storytelling', 'Generative AI and ethical tech use', 'Digital identity and creative tools', 'Connections between self, land, and technology'],
            trailing:
              'Projects include building VR environments, creating e-books or digital portfolios, designing a personal website or digital resume, and exploring Afro-futurism and speculative futures.',
          },
          {
            title: 'Trimester 3: Soil, Survival & Sustainability',
            body: 'Understanding land as teacher, provider, and responsibility. Learners explore:',
            bullets: ['Food systems and sovereignty', 'Indigenous and ancestral agricultural practices', 'Sustainability and survival design', 'Connections between self, land, and technology'],
            trailing:
              'Hands-on projects include building hydroponic or irrigation systems, maintaining a garden or farm, designing garden beds, and exploring survival tools.',
          },
        ],
      },
      {
        title: 'Learning Platform & Experience',
        body: 'Participants receive access to a dedicated online learning space where they can:',
        bullets: ['Access lessons and resources', 'View calendars and schedules', 'Upload project work', 'Reflect and document growth'],
        trailing: 'Each trimester lives as its own digital learning space, allowing learners to revisit and build over time.',
      },
      {
        title: 'Community & Connection',
        body: 'The Rooted Collective is as much about belonging as it is about learning. Participants build relationships through:',
        bullets: ['Group collaboration', 'Shared reflection', 'Collective problem-solving', 'Community storytelling'],
        trailing: 'This is where friendships, confidence, and leadership take root.',
      },
    ],
    closing: {
      title: 'Join the Rooted Collective',
      body:
        'This is for St. Louis area families ready to grow together, to learn through doing, to ask deeper questions, and to build something meaningful.',
      cta: 'Join the Rooted Collective',
    },
  },

  vanguard: {
    key: 'vanguard',
    name: 'The Vanguard',
    price: null,
    priceNote: null,
    eyebrow: 'Those Who Move Ahead With Purpose',
    intro:
      "The Vanguard is Sovereign University's flagship learning experience, a distributed microschool network designed for young people and families who are ready to move from exploration into intentional practice. This is not traditional schooling. It is a living system for those committed to self-sufficiency, critical thought, and collective growth. Participants don't just learn. They build, test, reflect, and evolve within a supportive community rooted in land, culture, and technology.",
    sections: [
      {
        title: 'What Is The Vanguard?',
        body: 'The Vanguard is a virtual-first, national learning ecosystem that brings together learners and families committed to:',
        bullets: [
          'Developing real-world skills',
          'Strengthening cultural and ecological awareness',
          'Building systems for long-term sustainability',
          'Practicing autonomy with guidance and accountability',
        ],
        trailing:
          'This experience is designed to support families who want depth over speed, purpose over performance, and agency over compliance.',
      },
      {
        title: 'How It Works',
        body:
          'The Vanguard operates as a distributed microschool, meaning learning happens across homes, neighborhoods, digital spaces, and community sites rather than in a single building. Participants engage through:',
        bullets: ['Guided project-based learning', 'Live and asynchronous collaboration', 'Community reflection and feedback', 'Ongoing mentorship and accountability'],
        trailing: 'This allows learners to grow within their real environments while staying connected to a larger ecosystem.',
      },
      {
        title: "What's Included",
        subsections: [
          {
            title: 'Eight Project-Based Learning Modules',
            body: 'Each year includes 8 immersive learning experiences, designed around themes of:',
            bullets: ['Agriculture and sustainability', 'Technology and systems thinking', 'History, culture, and storytelling', 'Problem-solving and design'],
            trailing:
              'Each project includes guided lessons, hands-on challenges, reflection prompts, suggested age or grade ranges, and opportunities to share and refine work.',
          },
          {
            title: 'Personalized Learning Paths',
            body: 'Access learning skills, videos and games in Math, Language Arts, Science, Social Studies and Spanish for grades K through 12.',
          },
          {
            title: 'Full Access to the SoveU Learning Ecosystem',
            body: 'Participants receive:',
            bullets: ['Access to all Sovereign University online experiences', 'Digital resources, lessons, and curated tools', 'Opportunities to explore additional pathways as interests evolve'],
          },
          {
            title: 'Live Monthly Support & Connection',
            bullets: ['Small-group check-ins', 'Reflection and guidance', 'Space to ask questions, troubleshoot, and grow'],
          },
          {
            title: 'Monthly Mystery Packages',
            body: 'Each participant receives a hands-on learning package connected to current projects. These may include:',
            bullets: ['Seeds or growing materials', 'Books or primary source texts', 'Tools or creative materials'],
            trailing: 'These packages ground digital learning in the physical world.',
          },
          {
            title: 'Community & Connection',
            bullets: ['Yearly family gatherings', 'Shared celebrations of learning', 'Opportunities to collaborate with peers across regions'],
          },
          {
            title: 'Learning Platform & Structure',
            body: 'The Vanguard is supported by a digital platform that includes:',
            bullets: ['Individual project spaces', 'Upload areas for portfolios and reflections', 'Event scheduling and live sessions', 'Access to learning tools and resources', 'Integrated communication'],
            trailing: 'Each learning module lives as its own space, allowing participants to move at their own pace while staying connected.',
          },
        ],
      },
      {
        title: 'Our Commitment',
        body: 'Sovereign University commits to:',
        bullets: [
          'Supporting learners with care and accountability',
          'Honoring cultural wisdom and lived experience',
          'Creating access through flexibility and transparency',
          'Measuring success through growth, not grades',
        ],
        trailing: 'We believe that when people are trusted with responsibility, they rise to meet it.',
      },
    ],
    plans: [
      {
        key: 'vanguard_virtual',
        name: 'Virtual',
        price: '$200/month',
        priceAlt: 'or $2,000/year',
        description: 'The full Vanguard experience, delivered virtual-first wherever your family is.',
      },
      {
        key: 'vanguard_stl',
        name: 'St. Louis Metro',
        price: '$300/month',
        priceAlt: 'or $3,200/year',
        description: 'Everything in Virtual, plus monthly in-person meetups, monthly field trips, and four optional summer camps (additional fee).',
      },
    ],
    closing: {
      title: 'Ready to Step Forward?',
      body:
        'The Vanguard is an invitation, not an obligation. We welcome those who feel called to build, question, and contribute.',
      cta: 'Join Vanguard',
    },
  },
}

export const TIER_ORDER = ['origins', 'rooted', 'vanguard']
