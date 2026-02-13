export enum Status {
    NEW = "new",
    RECOGNIZED = "recognized",
    FAMILIAR = "familiar",
    LEARNED = "learned",
    KNOWN = "known",
}

export interface Vocabulary {
    word: string;
    context: string;
    status: string;
    meanings?: string[];

    // tags?: string[];
    // title: string;
    // url: string;
    // createdAt: number;
    // updatedAt: number;
}
