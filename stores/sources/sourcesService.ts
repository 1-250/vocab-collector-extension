import { createMessageClient } from "@/utils/messageClient";
import { CreateSourceDto } from "./sourcesDto";
import { Source } from "./sourcesType";
import { SourceAction, SourceMessage } from "./sourcesAction";

const sendMessage = createMessageClient<SourceMessage>();

export class SourcesService {
    async create(dto: CreateSourceDto): Promise<Source> {
        return (await sendMessage(SourceAction.CREATE, dto)) as Source;
    }

    async findByUrl(url: string): Promise<Source | null> {
        return await sendMessage(SourceAction.FIND_BY_URL, url);
    }
}
