import { browser } from "wxt/browser";
import { shallowReactive, readonly } from "vue";
import { Vocabulary } from "../types";
import {
    CREATE_VOCABULARY,
    DELETE_VOCABULARY,
    GET_ALL_VOCABULARY,
    UPDATE_VOCABULARY,
} from "../utils/actions";

function sendMessage<T = any>(message: any): Promise<T> {
    return browser.runtime.sendMessage(message);
}

const state = shallowReactive<Record<string, Vocabulary>>({});

export function useVocabularyStore() {
    // เก็บ lowercase
    const init = async () => {
        const all = await sendMessage<Vocabulary[]>({
            type: GET_ALL_VOCABULARY,
        });

        all.forEach((v) => {
            state[v.word] = v;
        });
    };

    const create = async (vocabulary: Vocabulary) => {
        await sendMessage({ type: CREATE_VOCABULARY, payload: vocabulary });

        vocabulary.createdAt = Date.now();
        vocabulary.updatedAt = Date.now();
        state[vocabulary.word] = vocabulary;
    };

    const update = async (word: string, vocabulary: Partial<Vocabulary>) => {
        vocabulary.updatedAt = Date.now();

        const updated = await sendMessage<Vocabulary>({
            type: UPDATE_VOCABULARY,
            word,
            payload: vocabulary,
        });

        state[word] = updated;
    };

    const destroy = async (word: string) => {
        await sendMessage({ type: DELETE_VOCABULARY, word });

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
