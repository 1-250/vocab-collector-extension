export enum LearningStatus {
    NEW = "new",
    RECOGNIZED = "recognized",
    FAMILIAR = "familiar",
    LEARNED = "learned",
    KNOWN = "known",
}

export interface Vocabulary {
    id?: number;
    term: string;
    meanings?: string[];
    sourceText: string;
    status?: LearningStatus;
    tags?: string[];
    sourceId: number; // Source.id

    createdAt?: number;
    updatedAt?: number;
}
