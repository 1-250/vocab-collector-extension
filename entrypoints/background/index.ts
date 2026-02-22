import { browser } from "wxt/browser";
import { dbPromise, sourcesStoreName, vocabulariesStoreName } from "./db";
import { SourceAction } from "@/stores/sources/sourcesAction";
import { Source } from "@/stores/sources";
import { VocabulariesAction, Vocabulary } from "@/stores/vocabularies";

export default defineBackground(() => {
    browser.runtime.onMessage.addListener((message, _, sendResponse) => {
        console.log("onMessage ", message);
        handlerMessage(message).then(sendResponse);
        return true; // keep async
    });
});

async function handlerMessage(message: any) {
    const db = await dbPromise;

    switch (message.type) {
        case SourceAction.CREATE: {
            const id = await db.add(sourcesStoreName, message.payload);
            return (await db.get(sourcesStoreName, id)) as Source;
        }

        case SourceAction.FIND_ALL:
            return (await db.getAll(sourcesStoreName)) as Source[];

        case SourceAction.FIND_ONE:
            return (await db.get(sourcesStoreName, message.payload)) as Source;

        case SourceAction.FIND_BY_URL: {
            const existing = (await db.getFromIndex(
                sourcesStoreName,
                "url",
                message.payload,
            )) as Source;
            if (!existing) return null;
            return existing;
        }

        case SourceAction.UPDATE: {
            const existing = await db.get(sourcesStoreName, message.payload.id);
            if (!existing) return false;

            const updated = {
                id: existing.id,
                ...existing,
                ...message.payload.dto,
            };
            const id = await db.put(sourcesStoreName, updated);
            return (await db.get(sourcesStoreName, id)) as Source;
        }

        case SourceAction.DELETE: {
            const existing = await db.get(sourcesStoreName, message.payload);
            if (!existing) return false;

            await db.delete(sourcesStoreName, message.payload);
            return true;
        }

        // ---------- VOCABULARY ---------- //

        case VocabulariesAction.CREATE: {
            const now = Date.now();
            const created = message.payload;

            created.createdAt = now;
            created.updatedAt = now;

            const id = await db.add(vocabulariesStoreName, message.payload);
            return (await db.get(vocabulariesStoreName, id)) as Vocabulary;
        }

        case VocabulariesAction.FIND_ALL:
            return (await db.getAll(vocabulariesStoreName)) as Vocabulary[];

        case VocabulariesAction.UPDATE: {
            const existing = await db.get(
                vocabulariesStoreName,
                message.payload.id,
            );
            if (!existing) return false;

            const updated = {
                id: existing.id,
                ...existing,
                ...message.payload.dto,
                updatedAt: Date.now(),
            };
            const id = await db.put(vocabulariesStoreName, updated);
            return (await db.get(vocabulariesStoreName, id)) as Vocabulary;
        }

        case VocabulariesAction.DELETE: {
            const existing = await db.get(
                vocabulariesStoreName,
                message.payload,
            );
            if (!existing) return false;

            await db.delete(vocabulariesStoreName, message.payload);
            return true;
        }
    }
}
