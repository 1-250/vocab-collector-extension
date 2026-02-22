<script setup lang="ts">
import {
    LEARNING_STATUS_EMOJI,
    LEARNING_STATUS_LABEL,
    LearningStatus,
} from "@/stores/vocabularies";

const props = defineProps<{ modelValue: LearningStatus | undefined }>();
const emit = defineEmits<{
    (e: "update:modelValue", value: LearningStatus): void;
    (e: "onStatus"): void;
}>();

const buttons = Object.values(LearningStatus).map((key) => {
    const status = key as LearningStatus;
    return {
        status,
        label: LEARNING_STATUS_LABEL[status],
        emoji: LEARNING_STATUS_EMOJI[status],
    };
});

function clickHandler(status: LearningStatus) {
    emit("update:modelValue", status);
    emit("onStatus");
}
</script>

<template>
    <button
        v-for="button in buttons"
        @click="clickHandler(button.status)"
        :key="button.status"
        :title="button.label"
        :class="[button.status, { active: modelValue === button.status }]">
        {{ button.emoji }}
    </button>
</template>

<style scoped>
button {
    border: 1px solid #333333;
    border-radius: 999999px;
    padding: 10px;
    background: none;
    cursor: pointer;
}

button.active {
    background: #2a2a2a;
    border-color: #444444;
}

button:hover {
    background: #2a2a2a;
    border-color: #444444;
}

.known.active {
    color: #4ade80;
    background: #1a3a2a;
    border-color: #2a6a4a;
}

.known:hover {
    color: #4ade80;
    background: #1a3a2a;
    border-color: #2a6a4a;
}
</style>
