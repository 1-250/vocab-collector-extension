<script setup lang="ts">
import { useFormStore } from "../entrypoints/tedtalks.content/stores/useFormStore";
import { useVocabularyStore } from "../entrypoints/tedtalks.content/stores/useVocabulariesStore";
import { wordUtils } from "../entrypoints/tedtalks.content/words";

const { word, context } = defineProps(["word", "context"]);

const vocabulariesStore = useVocabularyStore();
const formStore = useFormStore();

const statusClass = computed(() => {
    const status = vocabulariesStore.getStatusByWord(
        wordUtils.normalizeWord(word),
    );
    if (status) {
        return { [status]: true };
    }

    return {};
});

function onClick() {
    const normalizeWord = wordUtils.normalizeWord(word);
    const wordData = vocabulariesStore.getByWord(normalizeWord);

    let data = { word: normalizeWord, context };
    if (wordData) {
        data = {
            ...data,
            ...wordData,
        };
    }

    formStore.updateForm(data);
}
</script>

<template>
    <span @click="onClick" :class="statusClass">
        {{ word }}
    </span>
</template>

<style scoped>
span {
    border-style: solid;
}

span[class] {
    padding: 0 2px;
    border-radius: 2px;
}

span:hover {
    border-style: solid;
    border-width: 1px;
}

span:not(:has([class])) {
    background: #2e5f99d9;
}

span.new {
    background: #4a3f0fd9;
}

span.recognized {
    background: #4a3f0fb3;
}

span.familiar {
    background: #4a3f0f8c;
}

span.learned {
    text-decoration: underline dotted;
    background: none;
}

span.known {
    background: none;
}
</style>
