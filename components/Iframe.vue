<script setup lang="ts">
interface Props {
    src: string;
}

interface Emits {
    (e: "load"): void;
    (e: "error"): void;
}

const props = defineProps<Props>();
const emits = defineEmits<Emits>();
const loading = ref(true);

// reset loading if src change
onMounted(() => {
    if (!props.src) loading.value = false;
});

function onLoad() {
    loading.value = false;
    emits("load");
}
function onError() {
    loading.value = false;
    emits("error");
}
</script>

<template>
    <div class="iframe-container">
        <div v-if="loading" class="iframe-loading">
            <slot name="loading">
                <div class="iframe-placeholder">Loading iframe...</div>
            </slot>
        </div>

        <iframe
            :src="src"
            frameborder="0"
            class="iframe"
            @load="onLoad"
            @error="onError" />
    </div>
</template>

<style scoped>
.iframe-container {
    position: relative;
    width: 100%;
    height: 100%;
}

.iframe-loading {
    position: absolute;
    display: flex;
    inset: 0;
    align-items: center;
    justify-items: center;
}

.iframe-placeholder {
    width: 100%;
    text-align: center;
}

.iframe {
    width: 100%;
    height: 100%;
    border: none;
}
</style>
