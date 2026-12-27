/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

// Memory questions whose answers must never be replayed to the user as a
// "remember this" moment. Used to route signals and to filter chapter quotes.

const MEDICAL_KEYWORDS = ['blood type', 'allergy', 'allergies', 'medication', 'chronic', 'vision', 'dental', 'vaccination', 'heart rate', 'skin type', 'recurring pain', 'hearing', 'drug allergy', 'checkup', 'dominant hand', 'appetite', 'digestion', 'food sensitivity', 'eating habits']

const TRAUMA_INFORMED_KEYWORDS = ['sleep most nights', 'sudden loud noise', 'physically tense', 'easy is it for you to relax', 'go out of your way to avoid', 'difficult memory', 'cancel plans', 'feel about yourself', 'emotionally numb', 'feel joy', 'unwanted memories', 'vivid dreams', 'emotions become intense', 'trust new people', 'push people away', 'talk to when things feel heavy', 'going through a hard time', 'recover from difficult', 'relationship with food', 'regular are your meals', 'sit down to eat', 'feel about your body', 'check your weight', 'nourish your body', 'eating well', 'appetite been recently']

const includesAny = (question: string, keywords: string[]) => {
  const q = question.toLowerCase()
  return keywords.some((kw) => q.includes(kw))
}

export const isMedicalQuestion = (question: string) =>
  includesAny(question, MEDICAL_KEYWORDS)

export const isTraumaInformedQuestion = (question: string) =>
  includesAny(question, TRAUMA_INFORMED_KEYWORDS)

export const isSensitiveQuestion = (question: string) =>
  isMedicalQuestion(question) || isTraumaInformedQuestion(question)
