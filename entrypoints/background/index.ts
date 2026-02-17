import { browser } from "wxt/browser";
import { dbPromise, storeName } from "./db";
import commonWords from "../../utils/mostCommonWords";

export default defineBackground(() => {
    browser.runtime.onMessage.addListener((message, _, sendResponse) => {
        console.log("onmessage ", message);
        handlerMessage(message).then(sendResponse);
        return true; // keep async
    });

    browser.runtime.onInstalled.addListener(async ({ reason }) => {
        if (reason === "install") {
            const db = await dbPromise;

            for (const word of commonWords) {
                await db.put(storeName, {
                    word,
                    context: "",
                    status: "known",
                    updatedAt: Date.now(),
                });
            }

            console.log("first install ");
        } else {
            console.log(reason);
        }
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
