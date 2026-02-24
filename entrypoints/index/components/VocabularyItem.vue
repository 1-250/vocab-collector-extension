<script setup lang="ts">
import StatusButton from "@/components/StatusButton.vue";
import { useFormStore } from "@/stores/useFormStore";
import { Vocabulary } from "@/stores/vocabularies";

const props = defineProps<{ vocabulary: Vocabulary }>();
const status = ref(props.vocabulary.status);

const formStore = useFormStore();

function handlerClick(term: string, sourceText: string) {
    formStore.updateAndOpen({ term, sourceText });
}
</script>

<template>
    <li>
        <div
            class="vocabulary-item"
            @click="handlerClick(vocabulary.term, vocabulary.sourceText)">
            <div class="vocabulary-info">
                <span class="vocabulary-title">{{ vocabulary.term }}</span>
                <span class="vocabulary-source-text">
                    {{ vocabulary.sourceText }}
                </span>
            </div>
            <div class="vocabulary-status">
                <StatusButton v-model="status" />
            </div>
        </div>
    </li>
</template>

<style scoped>
.vocabulary-item {
    display: grid;
    grid-template-columns: 1fr auto;
    align-items: center;
    padding: 10px 8px;
    border-radius: 8px;
    transition: background 0.12s;
    border-bottom: 1px solid rgba(255, 255, 255, 0.04);
    text-decoration: none;
    color: inherit;
}

.vocabulary-item:last-child {
    border-bottom: none;
}

.vocabulary-item:hover {
    background: var(--hover);
}

.vocabulary-info {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
}
.vocabulary-title {
    font-size: 13.5px;
    font-weight: 400;
    white-space: nowrap;
}

.vocabulary-source-text {
    font-size: 12px;
    color: var(--muted);
    margin-left: 4px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    font-family: monospace;
}

.vocabulary-source-text:hover {
    white-space: normal;
}

.vocabulary-status {
    display: grid;
    grid-template-columns: repeat(5, auto);
    grid-template-rows: auto;
    justify-content: space-between;
    gap: min(3px, 1rem);
}
</style>
