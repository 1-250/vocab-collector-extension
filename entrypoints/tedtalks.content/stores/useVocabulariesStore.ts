import { Vocabulary } from "../types";

const state = reactive<Record<string, Vocabulary>>({});

export function useVocabularyStore() {
    const vocabularies = computed(() => Object.values(state));

    const hasVocabulary = (word: string): boolean => {
        // `!!` convert to true / false
        return !!state[word];
    };

    const addVocabulary = (vocabulary: Vocabulary) => {
        if (!vocabulary.word && !vocabulary.context) return;
        state[vocabulary.word] = vocabulary;
    };

    const getVocabulary = (word: string) => {
        if (!word) return;
        return state[word];
    };

    const updateVocabulary = (word: string, vocabulary: Vocabulary) => {
        if (!state[word]) return;
        state[word] = vocabulary;
    };

    const patchVocabulary = (word: string, vocabulary: Partial<Vocabulary>) => {
        if (!state[word]) return;
        state[word] = {
            ...state[word],
            ...vocabulary,
        };
    };

    // if exist will update it, if not will create it
    const upsertVocabulary = (vocabulary: Vocabulary) => {
        if (!vocabulary.word && !vocabulary.context) return;
        const word = vocabulary.word;
        state[word] = {
            ...state[word],
            ...vocabulary,
        };
    };

    const removeVocabulary = (word: string) => {
        if (!state[word]) return;
        delete state[word];
    };

    const getStatusByVocabulary = (word: string) => {
        if (!state[word]) return null;
        return state[word].status;
    };

    return {
        vocabularies,
        addVocabulary,
        getVocabulary,
        updateVocabulary,
        patchVocabulary,
        upsertVocabulary,
        removeVocabulary,
        hasVocabulary,
        getStatusByVocabulary,
    };
}
