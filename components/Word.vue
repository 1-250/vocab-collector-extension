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
    <span @click="onClick" class="vocabulary-term" :class="status">
        {{ word }}
    </span>
</template>
