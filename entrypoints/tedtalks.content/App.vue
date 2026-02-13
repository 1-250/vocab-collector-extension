<script setup lang="ts">
import { reactive } from "vue";
import CloseIcon from "./CloseIcon.vue";
import DeleteIcon from "./DeleteIcon.vue";
import { Status } from "./types";
import { useVocabularyStore } from "./stores/useVocabulariesStore";
import { useFormStore } from "./stores/useFormStore";

const vocabulariesStore = useVocabularyStore();
const formStore = useFormStore();

// const { transcriptContainer } = defineProps(["transcriptContainer"]);

// onBeforeMount(() => {
//     const section = transcriptContainer;
//     const config = { childList: true, subtree: true };
//     const observer = new MutationObserver(async (_, observe) => {
//         const existing = section.querySelectorAll("div[role='button'] > span");

//         if (existing && existing.length > 0) {
//             console.log("ffff", existing);
//             //     // ลบ observe ก่อนป้องกัน loop observe
//             //     observe.disconnect();
//             //     textContainers = existing;
//             //     // processText(textContainers);
//             //     observe.observe(section, config);
//         }
//     });

//     observer.observe(section, config);
// });

// onMounted(() => {});

const meaning = ref("");
// const meanings = ref<string[]>([]);

// const state = reactive({
//     word: "",
//     source: "",
// });

// onMounted(() => {
//     document.addEventListener("openWidget", listenerHandler);
// });

// function listenerHandler(event: Record<string, any>) {
//     if (!event.detail) return;

//     // isClosed.value = false;

//     const id = crypto.randomUUID();
//     // don't forget open panel on select word
//     console.log(event.detail);
//     state.word = event.detail.word;
//     state.source = event.detail.context;
// }

function onMeaning() {
    const text = meaning.value.trim();
    if (!text) return;

    let meanings = [];

    // update in memory
    const word = formStore.state.word;
    if (vocabulariesStore.hasVocabulary(word)) {
        const item = vocabulariesStore.getVocabulary(word);
        meanings = [...(item?.meanings as string[]), text];
        vocabulariesStore.patchVocabulary(word, { meanings });
    } else {
        meanings = [text];
        vocabulariesStore.addVocabulary({
            word: word,
            context: formStore.state.context,
            status: "",
            meanings,
        });
    }

    formStore.patchForm({ meanings });

    meaning.value = "";
}

function onDelete() {
    const word = formStore.state.word;
    if (vocabulariesStore.hasVocabulary(word)) {
        vocabulariesStore.removeVocabulary(word);
        formStore.clearForm();
    }
}

function onStatus(status: string) {
    const word = formStore.state.word;
    if (vocabulariesStore.hasVocabulary(word)) {
        vocabulariesStore.patchVocabulary(word, { status });
    } else {
        vocabulariesStore.addVocabulary({
            word: word,
            context: formStore.state.context,
            status: status,
            meanings: [],
        });
    }

    formStore.patchForm({ status });
    // document.dispatchEvent(new CustomEvent("processText"));
}

const status = computed(() => formStore.state.word + Math.random());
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
        </article>
        <footer>
            <button title="Delete" class="delete" @click="onDelete">
                <DeleteIcon />
            </button>
            <button title="New" @click="onStatus(Status.NEW)">✨</button>
            <button title="Recognized" @click="onStatus(Status.RECOGNIZED)">
                🤔
            </button>
            <button title="Familiar" @click="onStatus(Status.FAMILIAR)">
                👍
            </button>
            <button title="Learned" @click="onStatus(Status.LEARNED)">
                💪
            </button>
            <button title="Know" class="know" @click="onStatus(Status.KNOWN)">
                🌟
            </button>
        </footer>
        <p>{{ status }}</p>
        <pre>
            {{ vocabulariesStore.vocabularies }}
        </pre>
    </div>
</template>

<style scoped>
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
}

.widget.closed {
    display: none;
}

i {
    font-style: italic;
    font-size: 0.85rem;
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
    font-size: 1.25rem;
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

textarea {
    width: 100%;
    padding: 12px;
    background: #1a1a1a;
    border: 1px solid #333333;
    border-radius: 8px;
    color: #ffffff;
    font-size: 14px;
    resize: vertical;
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

footer button:hover {
    background: #2a2a2a;
    border-color: #444444;
}

footer .delete:hover {
    color: #ff6666;
    background: #4a2222;
    border-color: #882222;
}

/*
footer .know.active {
    color: green;
    border-color: #2a6a4a;
}
*/

footer .know:hover {
    color: #4ade80;
    background: #1a3a2a;
    border-color: #2a6a4a;
}
</style>
