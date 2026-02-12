import { createApp } from "vue";
import App from "./App.vue";
import { wordUtils } from "./words";
import { getDocument } from "./watcher";
import "./style.css";

export default defineContentScript({
    matches: ["https://www.ted.com/talks/*"],
    main() {
        function processText(elements: NodeListOf<Element>) {
            for (const element of elements) {
                const text = element.textContent || "";
                const tokens = wordUtils.tokenize(text);

                element.innerHTML = "";

                for (const token of tokens) {
                    const span = document.createElement("span");
                    span.textContent = token.word;

                    if (token.isWord) {
                        const normalizeWord = wordUtils.normalizeWord(
                            token.word,
                        );
                        // const wordData = db.get(normalizeWord);

                        // apply word highlight by status
                        // if (!wordData) {
                        span.dataset.status = "new";
                        // }

                        span.addEventListener("click", (e) => {
                            e.preventDefault();
                            document.dispatchEvent(
                                new CustomEvent("openWidget", {
                                    detail: { word: token.word, context: text },
                                }),
                            );
                            console.log("click word: ", token.word);
                        });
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

            observer = new MutationObserver((_, observe) => {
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

        document.onreadystatechange = async () => {
            if (document.readyState === "complete") {
                await observeSection();
            }

            // สร้าง vue ไว้รอ
            const mountContainer = document.createElement("div");
            const app = createApp(App);

            document.body.appendChild(mountContainer);
            app.mount(mountContainer);

            document.addEventListener("processText", async () => {
                console.log("processText");
                await observeSection();
            });
        };
    },
});
