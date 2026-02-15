const caches = new WeakMap<Element, { tokens: any[]; text: string }>();

function createObserver(viewport: Element) {
    return new IntersectionObserver((entities) => {
        for (const entity of entities) {
        }
    });
}

function handlerIntersection() {}

export function lazyComponentRenderer(viewport: Element) {
    console.log("asdunnrr");
    // const config = { childList: true, subtree: true };
    const config = { childList: true };
    const observer = new MutationObserver((entries) => {
        const entity = entries.shift();

        console.log("change it!!!");

        if ((entity?.addedNodes as NodeListOf<Element>).length > 0) {
            console.log("node add");
            // console.log(viewport.querySelectorAll("button"));
            // element ที่ครอบกลุ่ม text ทั้งหมดอิงจาก timestamp
            // paragraphs
            const paragraphsContainer = viewport.querySelectorAll(
                ".mb-6.w-full > .mb-5 + .w-full > .text-textPrimary-onLight",
            );

            console.log(paragraphsContainer);

            // for (const container of paragraphsContainer) {
            //     // elements ของ text แยกเป็นแต่ละประโยค
            //     // sentences
            //     const sentencesContainer = container.querySelectorAll(
            //         ".inline > .text-textPrimary-onLight",
            //     );
            // }
        }

        if ((entity?.removedNodes as NodeListOf<Element>).length > 0) {
            console.log("node remove");
        }
    });

    observer.observe(viewport, config);
}
