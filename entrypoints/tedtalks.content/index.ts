import { createApp } from "vue";
import App from "@/components/App.vue";
import { mainWatch } from "./watch";

const watchPattern = new MatchPattern("https://www.ted.com/talks/*");

export default defineContentScript({
    matches: ["https://www.ted.com/talks/*"],
    main(ctx) {
        const ui = createIntegratedUi(ctx, {
            position: "inline",
            anchor: "body",
            onMount: (container) => {
                const app = createApp(App);
                app.mount(container);

                return app;
            },
            onRemove: (app) => app?.unmount(),
        });

        ui.mount();

        mainWatch();

        ctx.addEventListener(window, "wxt:locationchange", ({ newUrl }) => {
            if (watchPattern.includes(newUrl)) mainWatch();
        });
    },
});
