import { CreateVocabularyDto, UpdateVocabularyDto } from "./vocabulariesDto";
import { VocabulariesService } from "./vocabulariesService";

const vocabulariesService = new VocabulariesService();

export function useVocabulariesStore() {
    const create = async (dto: CreateVocabularyDto) => {
        return await vocabulariesService.create(dto);
    };

    const findAll = async () => {
        return await vocabulariesService.findAll();
    };

    const update = async (id: number, dto: UpdateVocabularyDto) => {
        return await vocabulariesService.update(id, dto);
    };

    const remove = async (id: number) => {
        return await vocabulariesService.delete(id);
    };

    const getByTerm = (term: string) => {
        return vocabulariesService.getByTerm(term);
    };

    const getStatusByTerm = (term: string) => {
        return vocabulariesService.getStatusByTerm(term);
    };

    const getAll = () => {
        return vocabulariesService.getAll();
    };

    return {
        create,
        findAll,
        update,
        remove,
        getAll,
        getByTerm,
        getStatusByTerm,
    };
}
