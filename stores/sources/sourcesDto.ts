import { Source } from "./sourcesType";

export type CreateSourceDto = Omit<Partial<Source>, "id"> &
    Required<{
        domain: NonNullable<Source["domain"]>;
        url: NonNullable<Source["url"]>;
        title: NonNullable<Source["title"]>;
    }>;

export type UpdateSourceDto = Omit<Partial<Source>, "id">;
