import { createMessageClient } from "@/utils/messageClient";
import { CreateSourceDto, UpdateSourceDto } from "./sourcesDto";
import { Source } from "./sourcesType";
import { SourceAction, SourceMessage } from "./sourcesAction";

const sendMessage = createMessageClient<SourceMessage>();

export class SourcesService {
    async create(dto: CreateSourceDto): Promise<Source> {
        return (await sendMessage(SourceAction.CREATE, dto)) as Source;
    }

    async findAll(): Promise<Source[]> {
        return (await sendMessage(SourceAction.FIND_ALL, null)) as Source[];
    }

    async findOne(id: number): Promise<Source> {
        return (await sendMessage(SourceAction.FIND_ONE, id)) as Source;
    }

    async findByUrl(url: string): Promise<Source | null> {
        return await sendMessage(SourceAction.FIND_BY_URL, url);
    }

    async update(id: number, dto: UpdateSourceDto): Promise<Source | boolean> {
        const data = await sendMessage(SourceAction.UPDATE, { id, dto });
        if (!data) return false;
        return data as Source;
    }

    async delete(id: number): Promise<boolean> {
        return await sendMessage(SourceAction.DELETE, id);
    }
}
