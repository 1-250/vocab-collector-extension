import { CreateSourceDto, UpdateSourceDto } from "./sourcesDto";

export const SourceAction = {
    CREATE: "source:create",
    FIND_ALL: "source:findAll",
    FIND_ONE: "source:findOne",
    FIND_BY_URL: "source:findByUrl",
    UPDATE: "source:update",
    DELETE: "source:delete",
} as const;

export interface SourceMessage {
    [SourceAction.CREATE]: CreateSourceDto;
    [SourceAction.FIND_ALL]: null;
    [SourceAction.FIND_ONE]: number;
    [SourceAction.FIND_BY_URL]: string;
    [SourceAction.UPDATE]: { id: number; dto: UpdateSourceDto };
    [SourceAction.DELETE]: number;
}
