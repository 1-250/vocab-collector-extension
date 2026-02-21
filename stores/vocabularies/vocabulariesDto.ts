import { Vocabulary } from "./vocabulariesType";

export type UpdateVocabularyDto = Omit<
    Partial<Vocabulary>,
    "createdAt" | "updatedAt"
>;

export type CreateVocabularyDto = Partial<Vocabulary> &
    Required<{
        term: NonNullable<Vocabulary["term"]>;
        sourceText: NonNullable<Vocabulary["sourceText"]>;
        sourceId: NonNullable<Vocabulary["sourceId"]>;
    }>;
