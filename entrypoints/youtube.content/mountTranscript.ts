import { Fragment, render, h } from "vue";
import { wordUtils } from "../../utils/words";
import { waitForElement } from "../../utils/waitForElement";
import Word from "@/components/Word.vue";

let intersectionObserver: IntersectionObserver | null = null;

const sentencesCache = new WeakMap<
    HTMLElement,
    { processed: boolean; rawContent: string }
>();

function onVisible(element: HTMLElement) {
    const data = sentencesCache.get(element);
    if (!data || data.processed) return;

    const text = element.textContent || "";
    const tokens = wordUtils.tokenize(text);

    element.innerHTML = "";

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

    render(vNode, element);

    data.processed = true;
}

function onHidden(element: HTMLElement) {
    const data = sentencesCache.get(element);
    if (!data || !data.processed) return;

    render(null, element);

    element.textContent = data.rawContent;
    data.processed = false;
}

function intersectionObserverHandler(entries: IntersectionObserverEntry[]) {
    for (const entry of entries) {
        const element = entry.target as HTMLElement;

        if (entry.isIntersecting) {
            onVisible(element);
        } else {
            onHidden(element);
        }
    }
}

export async function mountTranscript(panelElement: HTMLElement) {
    const transcriptSelector =
        "ytd-transcript-renderer ytd-transcript-search-panel-renderer ytd-transcript-segment-list-renderer ytd-transcript-segment-renderer yt-formatted-string";

    try {
        const sentencesElement = (await waitForElement(transcriptSelector, {
            multiple: true,
            root: panelElement,
        })) as NodeListOf<HTMLElement>;

        if (intersectionObserver) {
            intersectionObserver.disconnect();
        }

        intersectionObserver = new IntersectionObserver(
            intersectionObserverHandler,
            {
                root: panelElement,
                rootMargin: "150px 0px",
                threshold: 0,
            },
        );

        for (const sentence of sentencesElement) {
            const text = sentence.textContent;

            sentencesCache.set(sentence, {
                processed: false,
                rawContent: text,
            });

            intersectionObserver.observe(sentence);
        }

        console.log(sentencesElement);
    } catch (error) {
        console.info(error);
    }
}
