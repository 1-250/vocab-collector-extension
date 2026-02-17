import { ContentScriptContext } from "wxt/utils/content-script-context";
import { MatchPattern } from "wxt/utils/match-patterns";
import { waitForElement } from "../../utils/waitForElement";
import { createApp } from "vue";
import { useVocabularyStore } from "../tedtalks.content/stores/useVocabulariesStore";
import App from "@/components/App.vue";
import { mountTranscript } from "./mountTranscript";

const watchPattern = new MatchPattern("https://www.youtube.com/watch*");
let mutationObserver: MutationObserver | null = null;

// YouTube is SPA
export default defineContentScript({
    matches: ["https://www.youtube.com/watch?v=*"],
    main(ctx) {
        const ui = createIntegratedUi(ctx, {
            position: "inline",
            anchor: "body",
            onMount: (container) => {
                const vocabulariesStore = useVocabularyStore();
                const app = createApp(App);

                app.mount(container);

                vocabulariesStore.init().then(async () => {
                    console.log("database already");

                    // setup first time
                    mainWatch(ctx);
                    // then new url change will setup later
                    ctx.addEventListener(
                        window,
                        "wxt:locationchange",
                        ({ newUrl }) => {
                            if (watchPattern.includes(newUrl)) mainWatch(ctx);
                        },
                    );
                });

                return app;
            },
            onRemove: (app) => {
                app?.unmount();
            },
        });

        ui.mount();
    },
});

async function findLastPanelTranscript(): Promise<HTMLElement> {
    const panelSelector =
        "#secondary-inner #panels ytd-engagement-panel-section-list-renderer[visibility^='ENGAGEMENT_PANEL_VISIBILITY_'][target-id='engagement-panel-searchable-transcript']";

    const panelsElement = (await waitForElement(panelSelector, {
        multiple: true,
    })) as NodeListOf<HTMLElement>;

    const elements = Array.from(panelsElement);

    // หาลำดับที่ติดลบเวลาที่ panel ถูกเพิ่มเข้ามาหรือแก้ไขจากอันเดิม
    const getOrder = (e: HTMLElement) => {
        const s = e.getAttribute("style");
        if (s) return 0;
        const m = s?.match(/(-?\d+)/);
        return m ? Number(m[1]) : 0;
    };

    const minOrder = elements.reduce((a, e) => {
        const o = getOrder(e);
        return o < a ? o : a;
    }, 0);

    console.log("Panel min order: ", minOrder);

    let element = elements.find((e) => getOrder(e) === minOrder);

    return element as HTMLElement;
}

async function mainWatch(ctx: ContentScriptContext) {
    // หา panel อันล่าสุดที่อาจจะเพิ่มเข้ามาเวลาไปกลับ page
    const panelElement = await findLastPanelTranscript();

    // ป้องกันการ observe ซ้ำเวลา back-and-forth page
    if (mutationObserver) {
        mutationObserver.disconnect();
    }

    mutationObserver = new MutationObserver((entities) => {
        const entity = entities.shift();
        const entityElement = entity?.target as HTMLElement;
        const attributeVisibility =
            entityElement.getAttribute("visibility") || "";
        if (attributeVisibility.endsWith("EXPANDED")) {
            mountTranscript(panelElement);
            console.log("The entity is opened: ");
        } else if (attributeVisibility.endsWith("HIDDEN")) {
            console.log("The entity is closed: ");
        }
    });
    mutationObserver.observe(panelElement, {
        attributes: true,
        attributeFilter: ["visibility"],
    });
}
