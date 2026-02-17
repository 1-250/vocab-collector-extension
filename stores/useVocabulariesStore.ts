import { browser } from "wxt/browser";
import { shallowReactive, readonly } from "vue";
import { Vocabulary } from "../types";

function sendMessage<T = any>(message: any): Promise<T> {
    return browser.runtime.sendMessage(message);
}

const state = shallowReactive<Record<string, Vocabulary>>({});

export function useVocabularyStore() {
    // เก็บ lowercase
    const init = async () => {
        const all = await sendMessage<Vocabulary[]>({
            type: "vocabulary:getAll",
        });

        all.forEach((v) => {
            state[v.word] = v;
        });
    };

    const create = async (vocabulary: Vocabulary) => {
        await sendMessage({ type: "vocabulary:create", payload: vocabulary });

        vocabulary.createdAt = Date.now();
        vocabulary.updatedAt = Date.now();
        state[vocabulary.word] = vocabulary;
    };

    const update = async (word: string, vocabulary: Partial<Vocabulary>) => {
        vocabulary.updatedAt = Date.now();

        const updated = await sendMessage<Vocabulary>({
            type: "vocabulary:update",
            word,
            payload: vocabulary,
        });

        state[word] = updated;
    };

    const destroy = async (word: string) => {
        await sendMessage({ type: "vocabulary:destroy", word });

        delete state[word];
    };

    const getByWord = (word: string) => {
        const existing = state[word];
        if (!existing) return;
        return state[word];
    };

    const getStatusByWord = (word: string) => {
        const existing = state[word];
        if (!existing) return;
        return state[word].status;
    };

    return {
        state: readonly(state),
        init,
        create,
        update,
        destroy,
        getByWord,
        getStatusByWord,
    };
}
