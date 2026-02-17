import { ContentScriptContext } from "wxt/utils/content-script-context";
import { MatchPattern } from "wxt/utils/match-patterns";
import { waitForElement } from "../../utils/waitForElement";

const watchPattern = new MatchPattern("https://www.youtube.com/watch*");
let mutationObserver: MutationObserver | null = null;

// YouTube is SPA
export default defineContentScript({
    matches: ["https://www.youtube.com/watch?v=*"],
    main(ctx) {
        // setup first time
        mainWatch(ctx);
        // then new url change will setup later
        ctx.addEventListener(window, "wxt:locationchange", ({ newUrl }) => {
            if (watchPattern.includes(newUrl)) mainWatch(ctx);
        });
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

async function mainWatch(ctx: ContentScriptContext): Promise<void> {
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
            console.log("The entity is opened: ", entity);
        } else if (attributeVisibility.endsWith("HIDDEN")) {
            console.log("The entity is closed: ", entity);
        }

        console.log(entity);
    });
    mutationObserver.observe(panelElement, {
        attributes: true,
        attributeFilter: ["visibility"],
    });

    return;

    const videoId = new URL(window.location.href).searchParams.get("v");

    console.log(videoId);

    let selector =
        "#primary-inner #below ytd-watch-metadata #description-inner div[slot='extra-content'] #button-container button[aria-label='Show transcript']";

    const buttonElement = (await waitForElement(selector)) as HTMLElement;

    const rootSelector =
        "#secondary-inner #panels ytd-engagement-panel-section-list-renderer[visibility='ENGAGEMENT_PANEL_VISIBILITY_EXPANDED'][target-id='engagement-panel-searchable-transcript']";

    // ตั้งเป็น property แทนจะได้ไม่ต้องส่ง event หลายรอบเวลาที่โหลด content ใหม่
    buttonElement.onclick = async (event) => {
        event.preventDefault();
        // const transcriptContainer = (await waitForElement(
        //     rootSelector,
        // )) as HTMLElement;
        const transcriptContainer = document.querySelector(rootSelector);

        console.log(transcriptContainer);
        if (transcriptContainer) {
            try {
                selector =
                    "ytd-transcript-renderer ytd-transcript-search-panel-renderer ytd-transcript-segment-list-renderer #segments-container yt-formatted-string";

                // const transcriptString = (await waitForElement(selector, {
                //     multiple: true,
                //     root: transcriptContainer,
                // })) as NodeListOf<HTMLElement>;

                const transcriptString = document.querySelectorAll(selector);

                console.log(transcriptString);
            } catch (error) {
                console.info(error);
            }

            // process text
            console.log("is open");
        } else {
            console.log("is close");
        }
    };
}
