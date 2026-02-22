import { CreateSourceDto, UpdateSourceDto } from "./sourcesDto";
import { SourcesService } from "./sourcesService";

const sourcesService = new SourcesService();

export function useSourcesStore() {
    const create = async (dto: CreateSourceDto) => {
        return await sourcesService.create(dto);
    };

    const findOne = async (id: number) => {
        return await sourcesService.findOne(id);
    };

    const findAll = async () => {
        return await sourcesService.findAll();
    };

    const findByUrl = async (url: string) => {
        return await sourcesService.findByUrl(url);
    };

    const update = async (id: number, dto: UpdateSourceDto) => {
        return await sourcesService.update(id, dto);
    };

    const remove = async (id: number) => {
        return await sourcesService.delete(id);
    };

    return {
        create,
        findOne,
        findAll,
        findByUrl,
        update,
        remove,
    };
}
