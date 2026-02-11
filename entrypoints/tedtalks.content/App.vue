<script setup lang="ts">
import { ref } from "vue";

const state = ref({});

onMounted(() => {
    document.addEventListener("onTextClick", handlerOnTextClick);
});

function handlerOnTextClick(event: Record<string, any>) {
    console.log(event.detail);
    state.value = event.detail;
}
</script>

<template>
    <div id="vocab-panel">
        <h1>WORKKKK!!!!</h1>
        <pre>{{ state }}</pre>
    </div>
</template>

<style scoped>
:root {
    font-family: monospace;
}

#vocab-panel {
    position: fixed;
    top: 20px;
    left: 20px;
    width: 350px;
    background: #000000;
    border: 2px solid #333333;
    border-radius: 12px;
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.8);
    z-index: 999999;
    font-family: monospace;
    color: #ffffff;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
#vocab-panel.collapsed {
    overflow: hidden;
}
</style>
