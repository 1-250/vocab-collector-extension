import { createApp } from "vue";
import App from "@/components/App.vue";
import { mainWatch } from "./watch";

import "~/assets/base.css";

export default defineContentScript({
    matches: ["https://www.ted.com/talks/*"],
    cssInjectionMode: "ui",
    async main(ctx) {
        const ui = await createShadowRootUi(ctx, {
            name: "vocab-db",
            position: "inline",
            anchor: "body",
            inheritStyles: false,
            isolateEvents: true,
            onMount: (container) => {
                const app = createApp(App);

                app.mount(container);

                return app;
            },
            onRemove: (app) => app?.unmount(),
        });

        ui.mount();

        mainWatch();
    },
});
