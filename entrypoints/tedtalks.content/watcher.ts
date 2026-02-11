function getDocument(name: string): Promise<Element> {
    return new Promise((resolve) => {
        const existing = document.querySelector(name);
        if (existing) {
            resolve(existing);
            return;
        }

        const observer = new MutationObserver((_, observe) => {
            const found = document.querySelector(name);
            if (found) {
                resolve(found);
                observe.disconnect();
            }
        });

        observer.observe(document.documentElement, {
            childList: true,
            subtree: true,
        });
    });
}

export { getDocument };
