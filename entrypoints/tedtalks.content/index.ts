import { createApp, render, h } from "vue";
import App from "./App.vue";
import Word from "./Word.vue";
import { wordUtils } from "./words";
import { getDocument } from "./watcher";
import { useVocabularyStore } from "./stores/useVocabulariesStore";
import { init } from "./test";

export default defineContentScript({
    matches: ["https://www.ted.com/talks/*"],
    main() {
        init();

        return;

        // ประโยค
        async function processText(elements: NodeListOf<Element>) {
            for (const element of elements) {
                const text = element.textContent.trim() || "";
                const tokens = wordUtils.tokenize(text);

                element.innerHTML = "";

                for (const token of tokens) {
                    const span = document.createElement("span");
                    if (token.isWord) {
                        const component = h(Word, {
                            word: token.word,
                            context: text,
                        });
                        render(component, span);
                    } else {
                        span.textContent = token.word;
                    }
                    element.appendChild(span);
                }
            }
        }

        let textContainers: NodeListOf<Element> | null = null;
        let observer: MutationObserver | null = null;
        async function observeSection() {
            // clear the previous one
            if (observer) {
                textContainers = null;
                observer.disconnect();
                console.log("clear observer");
            }

            const section = await getDocument(
                "aside section.lg\\:h-auto > div.w-full",
            );
            const config = { childList: true, subtree: true };

            observer = new MutationObserver(async (_, observe) => {
                const existing = section.querySelectorAll(
                    "div[role='button'] > span",
                );

                // มีแล้วไม่ซ้ำกับอันก่อนหน้าถึงจะทำใหม่
                if (
                    existing &&
                    existing != textContainers &&
                    existing.length > 0
                ) {
                    // ลบ observe ก่อนป้องกัน loop observe
                    observe.disconnect();
                    textContainers = existing;
                    processText(textContainers);
                    observe.observe(section, config);
                }
            });

            observer.observe(section, config);
        }

        const vocabulariesStore = useVocabularyStore();
        const mountContainer = document.createElement("div");
        const app = createApp(App);

        document.body.appendChild(mountContainer);
        app.mount(mountContainer);

        vocabulariesStore.init().then(async () => {
            await observeSection();
        });

        // document.onreadystatechange = async () => {
        //     if (document.readyState === "complete") {
        //         await observeSection();
        //         console.log("start observer");

        //         // const section = await getDocument(
        //         //     "aside section.lg\\:h-auto > div.w-full",
        //         // );

        //         // const mountContainer = document.createElement("div");
        //         // const app = createApp(App, { transcriptContainer: section });

        //         // document.body.appendChild(mountContainer);
        //         // app.mount(mountContainer);
        //     }
        // };
    },
});
