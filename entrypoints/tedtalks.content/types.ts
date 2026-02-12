export enum LearningStatus {
    NEW = "new",
    RECOGNIZED = "recognized",
    FAMILIAR = "familiar",
    LEARNED = "learned",
    KNOWN = "known",
}

export interface Vocabulary {
    id: number;
    word: string;
    status: LearningStatus;
    meanings?: string[];
    tags?: string[];
    title: string;
    url: string;
    createdAt: number;
    updatedAt: number;
}
