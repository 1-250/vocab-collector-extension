import { CreateSourceDto } from "./sourcesDto";
import { SourcesService } from "./sourcesService";

const sourcesService = new SourcesService();

export function useSourcesStore() {
    const create = async (dto: CreateSourceDto) => {
        return await sourcesService.create(dto);
    };

    const findByUrl = async (url: string) => {
        return await sourcesService.findByUrl(url);
    };

    return {
        create,
        findByUrl,
    };
}
