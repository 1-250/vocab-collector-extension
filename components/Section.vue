<script setup lang="ts">
defineProps<{ title: string }>();

const showing = ref(false);
</script>

<template>
    <div class="section-container" :class="{ rotate: showing }">
        <button class="section-button" @click.prevent="showing = !showing">
            <span class="title">{{ title }}</span>
            <svg
                xmlns="http://www.w3.org/2000/svg"
                height="24px"
                viewBox="0 -960 960 960"
                width="24px"
                fill="#e3e3e3">
                <path
                    d="M465-363.5q-7-2.5-13-8.5L268-556q-11-11-11-28t11-28q11-11 28-11t28 11l156 156 156-156q11-11 28-11t28 11q11 11 11 28t-11 28L508-372q-6 6-13 8.5t-15 2.5q-8 0-15-2.5Z" />
            </svg>
        </button>
        <div class="section" :class="{ showing }">
            <!-- fix auto height when show, first hidden -->
            <div>
                <slot :showing />
            </div>
        </div>
    </div>
</template>

<style scoped>
button {
    appearance: none;
    background: none;
    border: 0;
    color: inherit;
    font: inherit;
}

.section {
    display: grid;
    grid-template-rows: 0fr;
    transition: 300ms ease-in-out;
}

.section.showing {
    grid-template-rows: 1fr;
}

.section-button {
    display: flex;
    align-items: center;
    gap: 1em;
    text-align: left;
    font: inherit;
    width: 100%;
    margin-bottom: 0.75rem;
}

.section-button > span {
    flex-grow: 1;
}

.section-button > svg {
    flex-grow: 0;
    transition: 200ms ease;
}

.section > div {
    overflow: hidden;
}

.rotate svg {
    rotate: 180deg;
}
</style>
