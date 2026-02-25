export const QUESTION_KEYS = [
  "avoidNoise",
  "avoidCrowds",
  "avoidBrightLight",
  "avoidConstruction",
  "preferSamePath",
  "preferTram",
  "preferMetro",
  "preferBus"
] as const;

export type QuestionnaireKey = (typeof QUESTION_KEYS)[number];

export type QuestionnaireAnswers = Record<QuestionnaireKey, number>;

export interface NormalizedVector {
  dimensionOrder: readonly QuestionnaireKey[];
  values: number[];
}

export const QUESTION_LABELS: Record<QuestionnaireKey, string> = {
  avoidNoise: "Avoid noise",
  avoidCrowds: "Avoid crowds",
  avoidBrightLight: "Avoid bright light",
  avoidConstruction: "Avoid construction",
  preferSamePath: "Prefer same path",
  preferTram: "Prefer tram",
  preferMetro: "Prefer metro",
  preferBus: "Prefer bus"
};

export const VECTOR_DIMENSION = QUESTION_KEYS.length;

export const DEFAULT_QUESTIONNAIRE_ANSWERS: QuestionnaireAnswers = {
  avoidNoise: 50,
  avoidCrowds: 50,
  avoidBrightLight: 50,
  avoidConstruction: 50,
  preferSamePath: 50,
  preferTram: 50,
  preferMetro: 50,
  preferBus: 50
};
