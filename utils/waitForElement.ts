interface WaitForElementOptions {
    timeout?: number;
    root?: ParentNode;
    multiple?: boolean;
}

export function waitForElement<T>(
    selector: string,
    options: WaitForElementOptions = {},
): Promise<T> {
    // ): Promise< Element | NodeListOf<Element>> {
    return new Promise((resolve, reject) => {
        const {
            timeout = 10000,
            root = document.documentElement,
            multiple = false,
        } = options;
        let timer: number | null = null;
        let observer: MutationObserver | null = null;

        const findElement = () => {
            return multiple
                ? root.querySelectorAll(selector)
                : root.querySelector(selector);
        };

        const isExisting = (existing: any) => {
            return (
                (multiple && (existing as NodeListOf<Element>).length > 0) ||
                (!multiple && existing)
            );
        };

        const cleanup = () => {
            if (observer) {
                observer.disconnect();
            }

            if (timer) {
                clearTimeout(timer);
            }
        };

        const existing = findElement();
        if (isExisting(existing)) {
            // resolve(existing as Element | NodeListOf<Element>);
            resolve(existing as T);
            return;
        }

        observer = new MutationObserver(() => {
            const found = findElement();
            if (isExisting(found)) {
                cleanup();
                resolve(found as T);
                // resolve(found as Element | NodeListOf<Element>);
            }
        });

        observer.observe(root, { childList: true, subtree: true });

        if (timeout > 0) {
            timer = window.setTimeout(() => {
                cleanup();
                reject(new Error(`waitForElement timeout: ${selector}`));
            }, timeout);
        }
    });
}
