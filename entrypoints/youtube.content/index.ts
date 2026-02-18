import { ContentScriptContext } from "wxt/utils/content-script-context";
import { MatchPattern } from "wxt/utils/match-patterns";
import { waitForElement } from "../../utils/waitForElement";
import { createApp } from "vue";
import { useVocabularyStore } from "../../stores/useVocabulariesStore";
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

async function mainWatch(ctx: ContentScriptContext) {
    const v = new URL(window.location.href).searchParams.get("v");

    console.log("watch: ", v);
    // หา panel อันล่าสุดที่อาจจะเพิ่มเข้ามาเวลาไปกลับ page
    // const panelElement = await findLastPanelTranscript();

    let selector = "#columns > #secondary #panels";
    let panelElement: HTMLElement;
    try {
        panelElement = await waitForElement<HTMLElement>(selector);
    } catch (error) {
        // เผื่ออยู่ในอีก column
        selector = "#columns > #primary #panels";
        panelElement = await waitForElement<HTMLElement>(selector, {
            timeout: 5000,
        });
    }

    // ป้องกันการ observe ซ้ำเวลา back-and-forth page
    if (mutationObserver) {
        mutationObserver.disconnect();
    }

    mutationObserver = new MutationObserver(async (entities) => {
        for (const entity of entities) {
            if (entity.type !== "attributes") continue;

            const element = entity.target as HTMLElement;
            const datasetProcessed = element.dataset.processed || "false";
            const attributeVisibility = element.getAttribute("visibility");

            // processing
            if (
                datasetProcessed === "true" &&
                attributeVisibility?.endsWith("EXPANDED")
            ) {
                return;
            }

            const attributeTargetId = element.getAttribute("target-id");
            const attributeStyle = element.getAttribute("style");

            if (
                attributeVisibility?.endsWith("EXPANDED") &&
                attributeTargetId?.endsWith("transcript") &&
                attributeStyle?.match(/order:\s+(-?\d+)/)
            ) {
                // ไม่ mount ซ้ำถ้า processed
                if (datasetProcessed !== "true") {
                    const selector =
                        "#segments-container > ytd-transcript-segment-renderer > div > yt-formatted-string";

                    try {
                        const sentencesElement = await waitForElement<
                            NodeListOf<HTMLElement>
                        >(selector, {
                            multiple: true,
                            root: element,
                            timeout: 30000,
                        });
                        mountTranscript(panelElement, sentencesElement);
                        element.dataset.processed = "true";
                    } catch (error) {
                        // ส่งไป observe ถ้ามี transcript ค่อย setup
                        console.info("ปิดเปิด transcript ใหม่: ", error);
                        element.dataset.processed = "false";
                    }
                }
                return true;
            }
        }
    });

    mutationObserver.observe(panelElement, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["visibility"],
    });
}
