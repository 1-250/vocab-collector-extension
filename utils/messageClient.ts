import { browser } from "wxt/browser";

export function createMessageClient<T extends Record<string, any>>() {
    return async <K extends keyof T>(type: K, payload: T[K]): Promise<any> => {
        return browser.runtime.sendMessage({ type, payload });
    };
}
