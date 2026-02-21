<script setup lang="ts">
import { useFormStore } from "@/stores/useFormStore";
import { useVocabulariesStore } from "@/stores/vocabularies";
import { wordUtils } from "@/utils/words";

const { word, context } = defineProps<{ word: string; context: string }>();

const vocabulariesStore = useVocabulariesStore();
const formStore = useFormStore();

const statusClass = computed(() => {
    const status = vocabulariesStore.getStatusByTerm(
        wordUtils.normalizeWord(word),
    );
    if (status) {
        return { [status]: true };
    }

    return {};
});

function onClick() {
    formStore.clear();

    const normalizeWord = wordUtils.normalizeWord(word);
    const normalizeContent = context.replace(/\n/g, " ");

    formStore.update({ term: normalizeWord, sourceText: normalizeContent });

    formStore.open();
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

/*
span:not(:has([class])) {
    background: #2e5f99d9;
}
*/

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
