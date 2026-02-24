<script setup lang="ts">
import { useVocabulariesStore } from "@/stores/vocabularies";
import { useSourcesStore, Source } from "@/stores/sources";
import VocabularyItem from "./components/VocabularyItem.vue";
import SearchIcon from "@/components/icons/SearchIcon.vue";
import DatabaseIcon from "@/components/icons/DatabaseIcon.vue";
import AppPanel from "@/components/App.vue";
import SourceList from "./components/SourceList.vue";

const vocabulariesStore = useVocabulariesStore();
const sourcesStore = useSourcesStore();

const vocabularies = shallowReactive<
    Awaited<ReturnType<typeof vocabulariesStore.findAll>>
>([]);
const sources = shallowReactive<
    Awaited<ReturnType<typeof sourcesStore.findAll>>
>([]);

const sourcesCache = new Map<number, Source>();

const search = ref("");

const filteredVocabularies = computed(() => {
    let filtered = [...vocabularies];
    return filtered.filter((t) => t.term.includes(search.value));
});

onBeforeMount(async () => {
    let all: any;

    all = await vocabulariesStore.findAll();
    Object.assign(vocabularies, Object.values(all));

    all = await sourcesStore.findAll();

    all.forEach((s: Source) => {
        sources.push(s);
        sourcesCache.set(s.id as number, s);
    });

    console.log("TED Vocab Dashboard loaded");
});

const searchInput = useTemplateRef("search-input");

function handleKeydown(e: KeyboardEvent) {
    if ((e.metaKey || e.ctrlKey) && e.key === "f") {
        e.preventDefault();
        searchInput.value?.focus();
    }
}

onMounted(() => {
    document.addEventListener("keydown", handleKeydown);
});

onBeforeUnmount(() => {
    document.removeEventListener("keydown", handleKeydown);
});
</script>

<template>
    <div class="app-container">
        <div class="source-container">
            <SourceList :sources />
        </div>
        <div class="vocabulary-container">
            <header class="container-header">
                <!-- Input -->
                <div class="input-wrap">
                    <span class="input-icon">
                        <SearchIcon />
                    </span>
                    <input
                        v-model="search"
                        type="text"
                        id="searchInput"
                        ref="search-input"
                        @keydown.esc="searchInput?.blur()"
                        placeholder="I’m looking for…"
                        autocomplete="off" />
                    <div class="input-kbd">
                        <span class="kbd">⌘</span>
                        <span class="kbd">F</span>
                    </div>
                </div>

                <!-- Table header -->
                <div class="table-head" id="tableHead">
                    <span>Title</span>
                    <span>Status</span>
                </div>
            </header>

            <main class="container-content card">
                <!-- Vocabulary -->
                <ul class="vocabulary-list" id="vocabularyList" role="list">
                    <template v-for="vocabulary in filteredVocabularies">
                        <VocabularyItem :vocabulary />
                    </template>
                </ul>

                <!-- Empty state -->
                <div
                    class="empty"
                    id="emptyState"
                    role="status"
                    aria-live="polite"
                    v-show="filteredVocabularies.length === 0">
                    <DatabaseIcon />
                    <p>No vocabulary yet</p>
                    <small>Add new words to start building your database</small>
                </div>
            </main>
        </div>
    </div>
    <AppPanel />
</template>

<style>
.app-container {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    width: 100%;
    max-width: 680px;
}

.vocabulary-container {
    display: grid;
    grid-template-rows: auto 1fr;
    background: #0a0a0a;
    border: 1px solid var(--border);
    border-radius: 16px;
    padding: 28px;
}

.container-content {
    overflow-y: auto;
}

/* .card {
    background: #0a0a0a;
    border: 1px solid var(--border);
    border-radius: 16px;
    width: 100%;
    max-width: 680px;
    padding: 28px;
} */

/* Search / Add input */
.input-wrap {
    position: relative;
    margin-bottom: 24px;
}

.input-wrap input {
    width: 100%;
    background: var(--input-bg);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 9px 80px 9px 36px;
    color: var(--fg);
    font-family: inherit;
    font-size: 13px;
    outline: none;
    transition:
        border-color 0.15s,
        background 0.15s;
}

.input-wrap input:focus {
    border-color: rgba(255, 255, 255, 0.25);
    background: rgba(255, 255, 255, 0.08);
}

.input-wrap input::placeholder {
    color: var(--muted);
}

.input-icon {
    position: absolute;
    display: flex;
    left: 12px;
    top: 50%;
    transform: translateY(-50%);
    color: var(--muted);
    font-size: 14px;
    pointer-events: none;
}

.input-icon svg {
    width: 16px;
    height: 16px;
}

.input-kbd {
    position: absolute;
    right: 10px;
    top: 50%;
    transform: translateY(-50%);
    display: flex;
    align-items: center;
    gap: 3px;
    color: var(--muted);
    font-size: 11px;
    font-family: "Geist Mono", monospace;
}

.kbd {
    background: rgba(255, 255, 255, 0.08);
    border: 1px solid var(--border);
    border-radius: 4px;
    padding: 1px 5px;
    font-size: 10px;
}

/* Table header */
.table-head {
    display: grid;
    grid-template-columns: 1fr auto;
    padding: 0 8px 8px;
    border-bottom: 1px solid var(--border);
    margin-bottom: 4px;
}

.table-head span {
    font-size: 12px;
    color: var(--muted);
    font-weight: 400;
}

/* Table rows */
.vocabulary-list {
    list-style: none;
    padding-left: 0;
}

.favicon {
    width: 24px;
    height: 24px;
    border-radius: 6px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 11px;
    font-weight: 600;
    overflow: hidden;
    background: rgba(255, 255, 255, 0.1);
}

.favicon img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: 6px;
}

/* Empty state */
.empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 60px 0;
    gap: 10px;
    color: var(--muted);
}

.empty svg {
    width: 32px;
    height: 32px;
    opacity: 0.4;
}
.empty p {
    font-size: 14px;
    font-weight: 500;
    color: var(--fg);
    opacity: 0.6;
}
.empty small {
    font-size: 12px;
}
</style>
