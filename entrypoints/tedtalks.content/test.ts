import { Fragment, render, h } from "vue";
import { wordUtils } from "./words";
import { waitForElement } from "./waitForElement";
import Word from "./Word.vue";

const cache = new WeakMap<Element, { tokens: any[]; text: string }>();

const paragraphsCache = new WeakMap<Element, NodeListOf<Element>>();

function mountText(element: HTMLElement) {
    if (element.dataset.rendered === "true") return;

    const sentencesContainer = paragraphsCache.get(element);
    if (!sentencesContainer) return;

    for (const sentence of sentencesContainer) {
        const text = sentence.textContent || "";
        const tokens = wordUtils.tokenize(text);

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

    element.dataset.rendered = "true";
}

function unmountText(element: HTMLElement) {
    if (element.dataset.rendered !== "true") return;
    const sentencesContainer = paragraphsCache.get(element);
    if (!sentencesContainer) return;

    for (const sentence of sentencesContainer) {
        const parent = sentence.parentElement;
        const text = parent?.ariaLabel;
        render(null, sentence);
        sentence.textContent = text as string;
    }

    element.dataset.rendered = "false";
}

function createObserver() {
    return new IntersectionObserver(
        (entries) => {
            for (const entry of entries) {
                const sentence = entry.target as HTMLElement;

                if (entry.isIntersecting) {
                    mountText(sentence);
                } else {
                    unmountText(sentence);
                }
            }
        },
        {
            root: null,
            rootMargin: "100px",
            threshold: 0,
        },
    );
}

function processText(paragraphsContainer: NodeListOf<Element>) {
    const observer = createObserver();

    for (const paragraph of paragraphsContainer) {
        const sentencesContainer = paragraph.querySelectorAll(
            ".inline > .text-textPrimary-onLight",
        );
        // // ย้ายไปไว้ใน observe เพราะเราเก็บ paragraph ถึงไม่เจอใน cache
        // for (const sentence of sentencesContainer) {
        //     const text = sentence.textContent || "";
        //     const tokens = wordUtils.tokenize(text);

        //     cache.set(sentence, { tokens, text });
        // }

        // เดี๋ยวจะเอาไปใช้ตอน intersection
        paragraphsCache.set(paragraph, sentencesContainer);

        observer.observe(paragraph);
    }
}

export async function init() {
    const selector = "aside.w-full section.lg\\:h-auto > div.w-full";
    const viewport = (await waitForElement(selector)) as Element;

    try {
        // const container = (await waitForElement(
        //     ".mb-10.w-full > .mb-10.w-full > div.w-full:last-child",
        //     { root: viewport as Element },
        // )) as Element;

        // const paragraphsContainer = container.querySelectorAll(
        const paragraphsContainer = (await waitForElement(
            ".mb-6.w-full > .mb-5 + .w-full > .text-textPrimary-onLight",
            { multiple: true, root: viewport as Element },
        )) as NodeListOf<Element>;

        processText(paragraphsContainer);
    } catch (error) {
        console.info(error);
    }

    console.log(viewport);
    console.log("outtter");
    // console.log(found);

    // window.addEventListener("load", () => {
    //     const section = (document.querySelector(selector) ||
    //         document.querySelector(selector + ".open")) as Element;
    //     const section2 = section.querySelector(
    //         ".mb-10.w-full > .mb-10.w-full > div.w-full:last-child",
    //     );
    //     console.log(section);
    //     new MutationObserver((entities) => {
    //         console.log("change", entities);
    //     }).observe(section, {
    //         attributes: true,
    //     });
    //     // lazyComponentRenderer(section2);
    // });
    //     }
    // };
    // window.addEventListener("load", () => {
    //     const target = document.querySelector(
    //         "aside section.lg\\:h-auto > div.w-full",
    //     );
    //     console.log("found on load");
    //     console.log(target);
    // });
    // document.addEventListener("readystatechange", () => {
    //     const target = document.querySelector(
    //         "aside section.lg\\:h-auto > div.w-full",
    //     );
    //     console.log("found on ", document.readyState);
    //     console.log(target);
    // });
    // document.addEventListener("DOMContentLoaded", () => {
    //     const target = document.querySelector("aside section.lg\\:h-auto");
    //     console.log(target);
    //     new MutationObserver(() => {
    //         console.log("change");
    //     }).observe(target, {
    //         attributes: true,
    //     });
    // });
}
