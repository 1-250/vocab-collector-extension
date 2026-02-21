import { CreateVocabularyDto, UpdateVocabularyDto } from "./vocabulariesDto";
import { LearningStatus, Vocabulary } from "./vocabulariesType";
import { createMessageClient } from "@/utils/messageClient";
import { VocabulariesAction, VocabulariesMessage } from "./vocabulariesAction";

const sendMessage = createMessageClient<VocabulariesMessage>();

export class VocabulariesService {
    private cache = new Map<string, Vocabulary>();

    async create(dto: CreateVocabularyDto): Promise<Vocabulary> {
        const data = await sendMessage(VocabulariesAction.CREATE, dto);
        this.cache.set(data.id, data);
        return data as Vocabulary;
    }

    async findAll(): Promise<Vocabulary[]> {
        const data = (await sendMessage(
            VocabulariesAction.FIND_ALL,
            null,
        )) as Vocabulary[];

        data.forEach((item) => {
            this.cache.set(item.term, item);
        });
        return data;
    }

    async update(
        id: number,
        dto: UpdateVocabularyDto,
    ): Promise<Vocabulary | boolean> {
        const data = await sendMessage(VocabulariesAction.UPDATE, { id, dto });
        if (!data) return false;

        this.cache.set(data.term, data);
        return data as Vocabulary;
    }

    async delete(id: number): Promise<boolean> {
        return await sendMessage(VocabulariesAction.DELETE, id);
    }

    getAll(): Vocabulary[] {
        return Array.from(this.cache.values());
    }

    getByTerm(term: string): Vocabulary | null {
        return this.cache.get(term) || null;
    }

    getStatusByTerm(term: string): LearningStatus | null {
        return this.cache.get(term)?.status || null;
    }
}
