import { createApp } from "vue";
import App from "@/components/App.vue";
import { useVocabularyStore } from "../../stores/useVocabulariesStore";
import { lazyComponentRenderer } from "./lazyComponentRenderer";

export default defineContentScript({
    matches: ["https://www.ted.com/talks/*"],
    main() {
        const vocabulariesStore = useVocabularyStore();
        const mountContainer = document.createElement("div");
        const app = createApp(App);

        document.body.appendChild(mountContainer);
        app.mount(mountContainer);

        vocabulariesStore.init().then(async () => {
            lazyComponentRenderer();
        });
    },
});
