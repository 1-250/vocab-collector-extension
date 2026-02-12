<script setup lang="ts">
import { reactive } from "vue";
import CloseIcon from "./CloseIcon.vue";
import DeleteIcon from "./DeleteIcon.vue";

const isClosed = ref(false); // default true

// id: number;
// word: string;
// status: Status;
// meanings?: string[];
// tags?: string[];
// title: string;
// url: string;
// notes?: string;
// source: string;
// createdAt: number;
// updatedAt: number;

const state = reactive({
    word: "",
    source: "",
});

onMounted(() => {
    document.addEventListener("onTextClick", handlerOnTextClick);
});

function handlerOnTextClick(event: Record<string, any>) {
    if (!event.detail) return;

    // isClosed.value = false;

    const id = crypto.randomUUID();
    // don't forget open panel on select word
    console.log(event.detail);
    state.word = event.detail.word;
    state.source = event.detail.source;
}
</script>

<template>
    <div class="widget" :class="{ closed: isClosed }">
        <header>
            <div>
                <h1>{{ state.word }}</h1>
                <span>
                    <i>{{ state.source }}</i>
                </span>
            </div>
            <button class="close" @click="isClosed = !isClosed">
                <CloseIcon />
            </button>
        </header>
        <article>
            <section>
                <h3>Saved Meaning</h3>
                <textarea
                    rows="1"
                    placeholder="Type a new meaning here"></textarea>
            </section>
        </article>
        <footer>
            <button title="Delete" class="delete">
                <DeleteIcon />
            </button>
            <button title="New">✨</button>
            <button title="Recognized">🤔</button>
            <button title="Familiar">👍</button>
            <button title="Learned">💪</button>
            <button title="Know" class="know active">🌟</button>
        </footer>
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
}

header {
    display: flex;
    justify-content: space-between;
    align-items: first baseline;
    border-bottom: 1px solid #333333;
    padding: 0.75rem 20px 1px;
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

footer .know.active {
    color: green;
    border-color: #2a6a4a;
}

footer .know:hover {
    color: #4ade80;
    background: #1a3a2a;
    border-color: #2a6a4a;
}
</style>
