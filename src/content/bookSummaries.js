/**
 * What each book on a classroom's shelf says when a scholar opens it
 * (2026-12-08). Approved by Hero 2026-12-08.
 *
 * Human Body books reuse each module's own meta block: who scholars think
 * like (identity) and the module's real-world question. Almanac books use
 * the summaries and "You'll learn" lines Hero approved for the nine
 * Lovable-built modules. Keyed by class slug, then module order.
 */
export const BOOK_SUMMARIES = {
  'living-systems-of-the-human-body': {
    1: {
      identity: 'Today you think like a **physiologist**: a scientist who studies how a living body works as a whole.',
      question: 'Why does a cold in your nose make your whole body tired?',
    },
    2: {
      identity: 'Today you think like a **neurosurgeon**: a doctor who treats the brain, the spinal cord, and the nerves.',
      question: 'Why can an injury in the neck change how the arms and legs work?',
    },
    3: {
      identity: 'Today you think like a **cardiothoracic surgeon**: a doctor who operates on the heart, the lungs, and the large blood vessels in the chest.',
      question: 'How does your body deliver oxygen to every cell, every minute, even while you sleep?',
    },
    4: {
      identity: 'Today you think like a **respiratory therapist**: a health professional who examines and treats people who have trouble breathing, from newborn babies to elders.',
      question: 'How does the air around you get into your blood, and why doesn’t every neighborhood get the same clean air?',
    },
    5: {
      identity: 'Today you think like a **farmer-scientist**: someone who studies how soil, plants, and food keep people and communities healthy.',
      question: 'What happens to food inside your body, and why doesn’t every neighborhood have the same fresh food?',
    },
    6: {
      identity: 'Today you think like a **dermatologist**: a doctor who studies and cares for skin, hair, and nails.',
      question: 'Why does human skin come in so many shades, and why do doctors need to learn on every skin tone?',
    },
    7: {
      identity: 'Today you think like a **physical therapist**: a movement expert who helps people build strength, move well, and recover after an injury or illness.',
      question: 'How do our muscles carry heavy loads, and how heavy is too heavy for your own backpack?',
    },
    8: {
      identity: 'Today you think like an **orthopedic surgeon**: a doctor who cares for bones, joints, and the muscles and ligaments that move them.',
      question: 'How can a bone last 20,000 years, and how do you build strong bones while you are still growing?',
    },
    9: {
      identity: 'Today you think like a **paramedic**: a medical first responder who checks a person’s breathing, heartbeat, and brain all at once, because every system depends on the others.',
      question: 'How do all your body systems work as one team, and how can you keep that team safe on a hot day?',
    },
    10: {
      identity: 'Today you think like a **pediatrician**: a doctor for babies, children, and teens who helps young people stay healthy, not just get better when they are sick.',
      question: 'What does your body need every day to stay in balance, and how can you help take care of the people around you?',
    },
    11: {
      identity: 'For this capstone you think like a **public health worker**: someone who protects the health of a whole community, not just one patient at a time.',
      question: 'What health challenge does your community face, and how can what you know about the body help you do something about it?',
    },
  },
  'ancient-astrologers-almanac': {
    1: {
      summary: 'People have read the sky as a record for thousands of years. Scholars start their own sky journal and practice telling what they see apart from what it means.',
      learn: ['How observation becomes knowledge when it’s repeated, recorded and shared', 'The difference between an observation and an interpretation', 'How to keep a record of attention'],
    },
    2: {
      summary:
        'In a world that doubted Black intelligence, Benjamin Banneker used careful observation and math as proof. Scholars explore his almanacs and his eclipse prediction, then keep a seven-day almanac of their own.',
      learn: ['What an almanac is and how Banneker made his', 'How a solar eclipse happens', 'How documented, checkable knowledge can change how people are seen'],
    },
    3: {
      summary: 'A planet’s color is data. Scholars explore how atmosphere, chemistry and light shape the way each world looks, then build a profile of one planet.',
      learn: ['Why Mars looks red and Venus looks bright', 'How scientists infer what they can’t touch', 'How to describe a world from evidence'],
    },
    4: {
      summary: 'Moons and planets move without touching. Scholars build their own gravitational system, then connect orbits to African cosmologies that see the universe as cycles and relationships.',
      learn: ['How gravity pulls things into relationship', 'Why size and distance change an orbit', 'How rings form'],
    },
    5: {
      summary:
        'Scholars explore how the Dogon people of Mali carry knowledge of the sky through story, ritual and community memory. They also weigh a long debate about what Dogon tradition says about Sirius, a star with a companion too faint to see without a telescope.',
      learn: ['How inference differs from direct observation', 'How knowledge survives without writing', 'How to honor Indigenous knowledge without exaggerating it'],
    },
    6: {
      summary: 'Seven Earth-sized planets orbit one small star. Scholars learn how astronomers find planets by watching a star dim, then design a world that could support life.',
      learn: ['How the transit method finds planets', 'What a habitable zone is', 'Why life depends on systems, not just location'],
    },
    7: {
      summary:
        'Space is beautiful but not forgiving. Scholars keep a habitat alive through a systems challenge and meet Black and African engineers shaping space, including Dr. Mae Jemison and Katherine Johnson.',
      learn: ['How life support keeps people alive in space', 'How to balance air, water, food and energy in a habitat', 'How Black and African engineers shape aerospace'],
    },
    8: {
      summary:
        'Much of your body, like the iron in your blood and the calcium in your bones, was made in stars. Scholars compare the body to a planet’s life support system and explore how feedback loops keep both in balance.',
      learn: ['What homeostasis is', 'How a feedback loop works', 'How the nervous and endocrine systems respond at different speeds'],
    },
    9: {
      summary: 'The future is built by people who prepare for it. Scholars explore careers in space, climate, technology, health, design and community planning, then build their own pathway plan.',
      learn: ['Career paths in STEM and beyond', 'Which skills they’re already building', 'Steps to take now, like clubs, job shadowing and career fairs'],
    },
  },
  // Chemistry books reuse each module's meta block, like Human Body.
  'systems-of-change': {
    1: {
      identity: 'In this module you think like a **conservation scientist**: someone who studies old objects to find out what they are made of and how people made them.',
      question: 'How can objects that are thousands of years old prove what the people who made them knew?',
    },
    2: {
      identity: 'In this module you think like a **cosmetic chemist**: someone who designs soaps, lotions and other products, and tests them to make sure they are safe.',
      question: 'When something changes, how can you tell whether it became a brand new substance?',
    },
    3: {
      identity: 'In this module you think like a **nuclear chemist**: someone who studies atoms down to their centers, and sometimes helps make elements no one has ever seen.',
      question: 'If everything is made of atoms, what makes one kind of atom different from another?',
    },
    4: {
      identity: 'In this module you think like a **food chemist**: someone who studies how food changes, and finds safe ways to slow spoiling down or speed cooking up.',
      question: 'Why do some changes happen in a flash, some take years, and some never start at all?',
    },
    5: {
      identity: 'In this module you think like a **chemical engineer**: someone who designs the conditions that turn raw materials into useful products safely, quickly and without waste.',
      question: 'If you could control how fast a reaction happens, which control would you reach for first?',
    },
    6: {
      identity: 'In this module you think like a **systems thinker**: someone who spots the same patterns in very different places and asks what speeds things up, what slows them down, and who controls the tools.',
      question: 'Where does chemistry show up in your life outside a lab?',
    },
  },
}
