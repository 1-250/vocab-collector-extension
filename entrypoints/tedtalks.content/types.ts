export type Status = "new" | "recognized" | "familiar" | "learned" | "known";

export interface Vocabulary {
    id: number;
    word: string;
    status: Status;
    meanings?: string[];
    tags?: string[];
    title: string;
    url: string;
    notes?: string;
    createdAt: number;
    updatedAt: number;
}
