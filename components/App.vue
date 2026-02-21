<script setup lang="ts">
import CloseIcon from "./CloseIcon.vue";
import DeleteIcon from "./DeleteIcon.vue";
import { useFormStore } from "@/stores/useFormStore";
import {
    CreateVocabularyDto,
    LearningStatus,
    UpdateVocabularyDto,
    useVocabulariesStore,
} from "@/stores/vocabularies";
import Iframe from "./Iframe.vue";
import Section from "./Section.vue";
import { useSourcesStore } from "@/stores/sources";
import StatusButton from "./StatusButton.vue";
import Meaning from "./Meaning.vue";

const formStore = useFormStore();
const vocabulariesStore = useVocabulariesStore();
const sourcesStore = useSourcesStore();

const meaning = ref<string>("");
const status = ref<LearningStatus | undefined>();
const dto = shallowReactive<UpdateVocabularyDto>({});

onMounted(async () => {
    await vocabulariesStore.findAll();
    console.log("initialize vocabularies database");
});

watch(
    () => formStore.form.term,
    async (newTerm, oldTerm) => {
        if (!newTerm && newTerm == oldTerm) return;
        console.log("click term: ", newTerm);

        const data = vocabulariesStore.getByTerm(newTerm as string);
        if (data) {
            console.log("found term in database: ", newTerm);
            Object.assign(dto, { ...data });
        } else {
            console.log("clear dto");
            Object.assign(dto, {
                id: undefined,
                term: formStore.form.term,
                meanings: undefined,
                sourceText: formStore.form.sourceText,
                tags: undefined,
                status: undefined,
                sourceId: undefined,
                createdAt: undefined,
                updatedAt: undefined,
            } as UpdateVocabularyDto);
        }

        meaning.value = "";
    },
);

watch(
    () => [dto.meanings, dto.status],
    async (newValue) => {
        // skip clear
        if (newValue[0] === undefined && newValue[1] === undefined) return;

        console.log("change values", newValue);

        await submit();
    },
);

async function getId(): Promise<number> {
    if (dto.id) return dto.id;

    if (!dto.sourceId) {
        const meta = getSourceMetadata();
        let data = await sourcesStore.findByUrl(meta.url);
        if (!data) {
            data = await sourcesStore.create(meta);
        }

        console.log("source data", data);
        dto.sourceId = data.id;
    }

    if (!dto.id) {
        const createDto: CreateVocabularyDto = {
            term: formStore.form.term as string,
            sourceText: formStore.form.sourceText as string,
            sourceId: dto.id as number,
        };

        const data = await vocabulariesStore.create(createDto);
        dto.id = data.id;
    }

    return dto.id as number;
}

async function submit() {
    const id = await getId();
    await vocabulariesStore.update(id, dto);
}

async function meaningHandler() {
    const value = meaning.value;
    if (!value) return;

    const items = Array.from(new Set([...(dto.meanings || []), value]));
    dto.meanings = items;

    meaning.value = "";
}

function deleteMeaningHandler(value: string) {
    const items = dto.meanings?.filter((m) => m !== value);
    dto.meanings = items;
}

async function deleteHandler() {
    if (!dto.id) return;
    await vocabulariesStore.remove(dto.id);
}
</script>

<template>
    <div class="widget" :class="{ closed: formStore.closed.value }">
        <!-- test debug -->
        <pre>{{ dto }}</pre>

        <header>
            <div>
                <h1>{{ dto.term }}</h1>
                <span>
                    <i>“{{ dto.sourceText }}”</i>
                </span>
            </div>
            <button class="close" @click="formStore.close">
                <CloseIcon />
            </button>
        </header>
        <article>
            <section>
                <h3>Saved Meaning</h3>
                <textarea
                    v-model.trim="meaning"
                    @keyup.enter="meaningHandler"
                    rows="1"
                    placeholder="Type a new meaning here" />
                <Meaning
                    :meanings="dto.meanings"
                    @onDelete="deleteMeaningHandler($event)" />
            </section>
            <Section
                v-if="dto.term"
                title="Dictionaries"
                #default="{ showing }">
                <Iframe
                    v-if="showing"
                    :src="
                        'https://dict.longdo.com/web-extension/popthai?theme=dark&sentence=' +
                        encodeURIComponent(dto.term)
                    " />
            </Section>
        </article>
        <footer>
            <button title="Delete" class="delete" @click="deleteHandler">
                <DeleteIcon />
            </button>
            <StatusButton v-model="dto.status" />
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

footer .delete:hover {
    color: #ff6666;
    background: #4a2222;
    border-color: #882222;
}

footer .delete:hover svg {
    fill: #ff6666;
}

.meaning {
    background: #1a1a1a;
    padding: 4px 12px;
    border-radius: 4px;
}
.meaning:hover {
    border: 1px solid #2c2c2c;
}
</style>
