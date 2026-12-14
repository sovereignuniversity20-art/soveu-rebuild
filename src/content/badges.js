/**
 * Every badge a scholar can earn (2026-12-12, Portfolio rebuild). The
 * Portfolio pins earned badges to the cover and shows faint outlines for the
 * rest, so this list must include every badge in every class. Steps match the
 * badge challenge in each module (the `requires` labels in its badgeunlock
 * block). The `meaning` lines are DRAFTS for Hero's approval.
 */
export const BADGES = [
  {
    name: 'Collision Thinker',
    classSlug: 'systems-of-change',
    classTitle: 'Chemistry: Systems of Change',
    module: 8,
    meaning: 'You can explain why particles must collide with enough energy, and the right way, for a reaction to happen.',
    steps: ['Sort every collision correctly', 'Write a strong explanation that uses two ideas'],
  },
  {
    name: 'Rate Architect',
    classSlug: 'systems-of-change',
    classTitle: 'Chemistry: Systems of Change',
    module: 9,
    meaning: 'You can design a faster reaction that stays safe and in budget, and explain what was holding it back.',
    steps: ['Find what was limiting your first design', 'Build a faster design that stays in budget and safe', 'Explain your design using at least two ideas'],
  },
  {
    name: 'Systems Translator',
    classSlug: 'systems-of-change',
    classTitle: 'Chemistry: Systems of Change',
    module: 11,
    meaning: 'You can read the chemistry inside a real system in your community and design a change that helps people.',
    steps: ['Map the chemistry in your system', 'Identify the barriers', 'Design a change: what, why and who', 'Predict the impact', 'Submit your project', 'Check your work with the rubric'],
  },
  {
    name: 'Systems Steward',
    classSlug: 'roots-and-resilience',
    classTitle: 'Agriculture: Roots and Resilience',
    module: 10,
    meaning: 'You can trace how land, food, health, climate and power connect, and you designed a plan to change a system with your community.',
    steps: ['Choose your role and challenge', 'Build your solution plan', 'Map your system and find the leverage point', 'Choose your design principles', 'Make your action commitment', 'Complete the final Systems Ledger', 'Check your work with the rubric'],
  },
]

export function badgeByName(name) {
  return BADGES.find((b) => b.name === name) || null
}
