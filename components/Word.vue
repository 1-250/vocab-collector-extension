<script setup lang="ts">
import { useFormStore } from "@/stores/useFormStore";
import { LearningStatus, useVocabulariesStore } from "@/stores/vocabularies";
import { wordUtils } from "@/utils/words";

const { word, context } = defineProps<{ word: string; context: string }>();

const vocabulariesStore = useVocabulariesStore();
const formStore = useFormStore();

const normalizeWord = wordUtils.normalizeWord(word);
const status = ref<LearningStatus | null>(null);

onMounted(() => {
    // set the class status at the first time
    status.value = vocabulariesStore.getStatusByTerm(normalizeWord);
});

watch(
    () => formStore.form.status,
    (newStatus) => {
        if (!newStatus || formStore.form.term !== normalizeWord) return;
        // we focus the word, will update it
        status.value = formStore.form.status as LearningStatus;
    },
);

function onClick() {
    // "we focus same word, we will nothing"
    const normalizeContent = context.replace(/\n/g, " ");
    if (
        formStore.form.term === normalizeWord &&
        formStore.form.sourceText == normalizeContent
    ) {
        return;
    }

    formStore.updateAndOpen({
        term: normalizeWord,
        sourceText: normalizeContent,
    });
}
</script>

<template>
    <span @click="onClick" :class="status">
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
