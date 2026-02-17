import { shallowReactive, readonly } from "vue";
import { DBSchema, openDB } from "idb";
import { Vocabulary } from "../types";

const dbName = "VocabulariesDatabase";
const storeName = "vocabularies";

interface MySchema extends DBSchema {
    [storeName]: {
        key: string;
        value: Vocabulary;
    };
}

// will await when use it
const dbPromise = openDB<MySchema>(dbName, 1, {
    upgrade: (_db) => {
        if (!_db.objectStoreNames.contains(storeName)) {
            _db.createObjectStore(storeName, { keyPath: "word" });
        }
    },
});

const state = shallowReactive<Record<string, Vocabulary>>({});

export function useVocabularyStore() {
    // เก็บ lowercase
    const init = async () => {
        const db = await dbPromise;
        const all = await db.getAll(storeName);

        all.forEach((v) => {
            state[v.word] = v;
        });
    };

    const create = async (vocabulary: Vocabulary) => {
        const db = await dbPromise;
        await db.put(storeName, vocabulary);

        vocabulary.createdAt = Date.now();
        vocabulary.updatedAt = Date.now();
        state[vocabulary.word] = vocabulary;
    };

    const update = async (word: string, vocabulary: Partial<Vocabulary>) => {
        const db = await dbPromise;
        const existing = await db.get(storeName, word);
        if (!existing) return;

        vocabulary.updatedAt = Date.now();
        const updated = { ...existing, ...vocabulary };
        await db.put(storeName, updated);

        state[word] = updated;
    };

    const destroy = async (word: string) => {
        const db = await dbPromise;
        const existing = await db.get(storeName, word);
        if (!existing) return;

        await db.delete(storeName, word);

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
