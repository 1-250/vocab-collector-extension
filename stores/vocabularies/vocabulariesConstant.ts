import { LearningStatus } from "./vocabulariesType";

export const LEARNING_STATUS_EMOJI: Record<LearningStatus, string> = {
    [LearningStatus.NEW]: "✨",
    [LearningStatus.RECOGNIZED]: "🤔",
    [LearningStatus.FAMILIAR]: "👍",
    [LearningStatus.LEARNED]: "💪",
    [LearningStatus.KNOWN]: "🌟",
};

export const LEARNING_STATUS_LABEL: Record<LearningStatus, string> = {
    [LearningStatus.NEW]: "New",
    [LearningStatus.RECOGNIZED]: "Recognized",
    [LearningStatus.FAMILIAR]: "Familiar",
    [LearningStatus.LEARNED]: "Learned",
    [LearningStatus.KNOWN]: "Known",
};
