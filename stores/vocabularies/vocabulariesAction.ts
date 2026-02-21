import { CreateVocabularyDto, UpdateVocabularyDto } from "./vocabulariesDto";

export const VocabulariesAction = {
    FIND_ALL: "vocabulary:findAll",
    CREATE: "vocabulary:create",
    UPDATE: "vocabulary:update",
    DELETE: "vocabulary:delete",
} as const;

export type VocabulariesActionType =
    (typeof VocabulariesAction)[keyof typeof VocabulariesAction];

export interface VocabulariesMessage {
    [VocabulariesAction.CREATE]: CreateVocabularyDto;
    [VocabulariesAction.FIND_ALL]: null;
    [VocabulariesAction.UPDATE]: { id: number; dto: UpdateVocabularyDto };
    [VocabulariesAction.DELETE]: number;
}
