import { Fragment, render, h } from "vue";
import { wordUtils } from "@/utils/words";
import { waitForElement } from "@/utils/waitForElement";
import Word from "@/components/Word.vue";

let intersectionObserver: IntersectionObserver | null = null;
let mutationObserver: MutationObserver | null = null;

const paragraphsCache = new WeakMap<
    Element,
    { children: NodeListOf<HTMLElement>; processed: boolean }
>();

function onParagraphVisible(element: HTMLElement) {
    const existing = paragraphsCache.get(element);
    if (!existing || existing.processed) return;

    const sentencesContainer = existing.children;
    for (const sentence of sentencesContainer) {
        const text = sentence.textContent || "";
        const tokens = wordUtils.tokenize(text);

        sentence.dataset.text = text;
        sentence.innerHTML = "";

        const vNode = h(
            Fragment,
            tokens.map((e) => {
                if (e.isWord) {
                    return h(Word, {
                        word: e.word.trim(),
                        context: text.trim(),
                    });
                } else {
                    return e.word;
                }
            }),
        );

        render(vNode, sentence);
    }

    existing.processed = true;
}

function onParagraphHidden(element: HTMLElement) {
    const existing = paragraphsCache.get(element);
    if (!existing || !existing.processed) return;

    const sentencesContainer = existing.children;
    for (const sentence of sentencesContainer) {
        render(null, sentence);

        const text = sentence.dataset.text;
        sentence.textContent = text as string;
    }

    existing.processed = false;
}

function intersectionObserverHandler(entries: IntersectionObserverEntry[]) {
    for (const entry of entries) {
        const sentence = entry.target as HTMLElement;

        if (entry.isIntersecting) {
            onParagraphVisible(sentence);
        } else {
            onParagraphHidden(sentence);
        }
    }
}

function createIntersectionObserver() {
    if (intersectionObserver) {
        intersectionObserver.disconnect();
    }

    return new IntersectionObserver(intersectionObserverHandler, {
        root: null,
        rootMargin: "150px 0px",
        threshold: 0,
    });
}

function processText(paragraphsContainer: NodeListOf<Element>) {
    intersectionObserver = createIntersectionObserver();

    for (const paragraph of paragraphsContainer) {
        const sentencesContainer = paragraph.querySelectorAll(
            ".text-textPrimary-onLight",
        ) as NodeListOf<HTMLElement>;

        paragraphsCache.set(paragraph, {
            children: sentencesContainer,
            processed: false,
        });

        intersectionObserver.observe(paragraph);
    }
}

export async function mainWatch() {
    let selector = "aside.w-full section.lg\\:h-auto > div.w-full";
    const viewport = (await waitForElement(selector)) as Element;

    // ถ้า transcript เปิดอยู่ให้ลอง setup
    selector = ".mb-6.w-full > .mb-5 + .w-full > .text-textPrimary-onLight";
    try {
        const paragraphsContainer = (await waitForElement(selector, {
            multiple: true,
            root: viewport as Element,
            timeout: 3000,
        })) as NodeListOf<Element>;

        processText(paragraphsContainer);
    } catch (error) {
        console.info(error);
    }

    if (mutationObserver) {
        mutationObserver.disconnect();
    }

    const config = { childList: true };
    mutationObserver = new MutationObserver((entries) => {
        const entity = entries.shift();

        if ((entity?.addedNodes as NodeListOf<Element>).length > 0) {
            console.log("node add");
            const paragraphsContainer = viewport.querySelectorAll(selector);
            processText(paragraphsContainer);
        }

        if ((entity?.removedNodes as NodeListOf<Element>).length > 0) {
            console.log("node remove");
        }
    });

    mutationObserver.observe(viewport, config);
}
