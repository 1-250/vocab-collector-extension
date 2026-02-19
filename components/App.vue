<script setup lang="ts">
import CloseIcon from "./CloseIcon.vue";
import DeleteIcon from "./DeleteIcon.vue";
import { Status } from "../types";
import { useFormStore } from "../stores/useFormStore";
import { useVocabularyStore } from "../stores/useVocabulariesStore";
import Iframe from "./Iframe.vue";
import Section from "./Section.vue";

const formStore = useFormStore();
const vocabulariesStore = useVocabularyStore();

const meaning = ref("");

async function onMeaning() {
    const text = meaning.value.trim();
    if (!text) return;

    let meanings = [];

    const word = formStore.state.word;
    const existing = vocabulariesStore.getByWord(word);
    if (existing) {
        if (existing.meanings) {
            meanings = [...existing.meanings, text];
        } else {
            meanings = [text];
        }
        await vocabulariesStore.update(word, { meanings });
    } else {
        meanings = [text];
        await vocabulariesStore.create({
            word: word,
            context: formStore.state.context,
            meanings,
        });
    }

    formStore.patchForm({ meanings });

    meaning.value = "";
}

async function onDelete() {
    const word = formStore.state.word;
    if (vocabulariesStore.getByWord(word)) {
        await vocabulariesStore.destroy(word);
        formStore.clearForm();
    }
}

async function onStatus(newStatus: Status) {
    if (!Object.values(Status).includes(newStatus)) return;

    const word = formStore.state.word;
    const existing = vocabulariesStore.getByWord(word);
    if (existing) {
        await vocabulariesStore.update(word, { status: newStatus });
    } else {
        await vocabulariesStore.create({
            word: word,
            context: formStore.state.context,
            status: newStatus,
        });
    }

    formStore.patchForm({ status: newStatus });
}
</script>

<template>
    <div class="widget" :class="{ closed: formStore.isClosed.value }">
        <header>
            <div>
                <h1>{{ formStore.state.word }}</h1>
                <span>
                    <i>“{{ formStore.state.context }}”</i>
                </span>
            </div>
            <button class="close" @click="formStore.clearForm">
                <CloseIcon />
            </button>
        </header>
        <article>
            <section>
                <h3>Saved Meaning</h3>
                <textarea
                    v-model="meaning"
                    @keyup.enter="onMeaning"
                    rows="1"
                    placeholder="Type a new meaning here" />
                <p v-for="m in formStore.state.meanings">{{ m }}</p>
            </section>
            <Section
                v-if="formStore.state.word"
                title="Dictionaries"
                #default="{ showing }">
                <Iframe
                    v-if="showing"
                    :src="
                        'https://dict.longdo.com/web-extension/popthai?theme=dark&sentence=' +
                        encodeURIComponent(formStore.state.word)
                    " />
            </Section>
        </article>
        <footer>
            <button title="Delete" class="delete" @click="onDelete">
                <DeleteIcon />
            </button>
            <button
                title="New"
                @click="onStatus(Status.NEW)"
                class="new"
                :class="{ active: formStore.state.status === 'new' }">
                ✨
            </button>
            <button
                title="Recognized"
                @click="onStatus(Status.RECOGNIZED)"
                class="recognized"
                :class="{ active: formStore.state.status === 'recognized' }">
                🤔
            </button>
            <button
                title="Familiar"
                @click="onStatus(Status.FAMILIAR)"
                class="familiar"
                :class="{ active: formStore.state.status === 'familiar' }">
                👍
            </button>
            <button
                title="Learned"
                @click="onStatus(Status.LEARNED)"
                class="learned"
                :class="{ active: formStore.state.status === 'learned' }">
                💪
            </button>
            <button
                title="Known"
                @click="onStatus(Status.KNOWN)"
                class="known"
                :class="{ active: formStore.state.status === 'known' }">
                🌟
            </button>
        </footer>
    </div>
</template>

<style scoped>
.widget * {
    color: #ffffff;
}

.widget {
    position: fixed;
    top: 20px;
    left: 20px;
    background: #000;
    width: 350px;
    border-radius: 18px;
    border: 1px solid #333333;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.85);
    z-index: 999999;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);

    font-size: 16px;
}

.widget.closed {
    display: none;
}

i {
    font-style: italic;
    font-size: 0.85em;
    color: #666666;
}

header {
    display: flex;
    justify-content: space-between;
    align-items: first baseline;
    border-bottom: 1px solid #333333;
    padding: 0.75rem 20px 3px;
}

header h1 {
    font-size: 1.25em;
    font-weight: 600;
    letter-spacing: 0.3px;
}

button {
    appearance: none;
    background: transparent;
    border: 0;
    display: flex;
    place-content: center;
    align-items: center;
    cursor: pointer;
    transition: all 0.2s;
}

.close {
    min-width: 28px;
    width: 28px;
    height: 28px;
    border-radius: 999999px;
}

.close:hover {
    background: #2a2a2a;
}

article {
    padding: 1rem 20px;
}

article > section {
    margin-bottom: 0.75rem;
}

article > section:last-child {
    margin-bottom: 0;
}

textarea {
    width: 100%;
    padding: 12px;
    background: #1a1a1a;
    border: 1px solid #333333;
    border-radius: 8px;
    font-size: 14px;
    resize: vertical;
    box-sizing: border-box;
}

textarea::placeholder {
    color: #666666;
}

textarea:focus {
    outline: none;
    border-color: #666666;
    background: #242424;
}

section {
    display: flex;
    gap: 0.75rem;
    flex-direction: column;
}

footer {
    border-top: 1px solid #333333;
    padding: 0.75rem 20px;
    display: grid;
    grid-template-columns: repeat(6, 45px);
    grid-template-rows: 45px;
    grid-gap: min(1px, 1rem);
    justify-content: space-between;
}

footer button {
    border: 1px solid #333333;
    border-radius: 999999px;
    padding: 10px;
}

footer button.active {
    background: #2a2a2a;
    border-color: #444444;
}

footer button:hover {
    background: #2a2a2a;
    border-color: #444444;
}

footer .delete:hover {
    color: #ff6666;
    background: #4a2222;
    border-color: #882222;
}

footer .delete:hover svg {
    fill: #ff6666;
}

footer .known.active {
    color: #4ade80;
    background: #1a3a2a;
    border-color: #2a6a4a;
}

footer .known:hover {
    color: #4ade80;
    background: #1a3a2a;
    border-color: #2a6a4a;
}
</style>
