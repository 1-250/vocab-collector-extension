import { createApp } from "vue";
import App from "./App.vue";
import { wordUtils } from "./words";
import { getDocument } from "./watcher";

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
                        span.addEventListener("click", (e) => {
                            e.preventDefault();
                            document.dispatchEvent(
                                new CustomEvent("onTextClick", {
                                    detail: { word: token.word, source: text },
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
        document.onreadystatechange = async () => {
            if (document.readyState === "complete") {
                const section = await getDocument(
                    "aside section.lg\\:h-auto > div.w-full",
                );
                const config = { childList: true, subtree: true };

                new MutationObserver((_, observe) => {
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
                }).observe(section, config);
            }

            // สร้าง vue ไว้รอ
            const mountContainer = document.createElement("div");
            const app = createApp(App);

            document.body.appendChild(mountContainer);
            app.mount(mountContainer);
        };
    },
});
