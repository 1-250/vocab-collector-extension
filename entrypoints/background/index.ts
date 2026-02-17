import { browser } from "wxt/browser";
import { dbPromise, storeName } from "./db";

export default defineBackground(() => {
    browser.runtime.onMessage.addListener((message, _, sendResponse) => {
        console.log("onmessage ", message);
        handlerMessage(message).then(sendResponse);
        return true; // keep async
    });
});

async function handlerMessage(message: any) {
    const db = await dbPromise;

    switch (message.type) {
        case "vocabulary:getAll":
            return await db.getAll(storeName);

        case "vocabulary:create": {
            await db.put(storeName, message.payload);
            return true;
        }

        case "vocabulary:update": {
            const existing = await db.get(storeName, message.word);
            if (!existing) return;

            const updated = { ...existing, ...message.payload };
            await db.put(storeName, updated);

            return updated;
        }

        case "vocabulary:destroy": {
            const existing = await db.get(storeName, message.word);
            if (!existing) return;

            await db.delete(storeName, message.word);

            return true;
        }
    }
}
