import { DBSchema, openDB } from "idb";
import { Vocabulary } from "@/stores/vocabularies";
import { Source } from "@/stores/sources";

const dbName = "VocabulariesDatabase";
export const vocabulariesStoreName = "vocabularies";
export const sourcesStoreName = "sources";

interface MySchema extends DBSchema {
    [vocabulariesStoreName]: {
        key: number;
        value: Vocabulary;
        indexes: {
            term: string;
            status: string;
            sourceId: number;
        };
    };
    [sourcesStoreName]: {
        key: number;
        value: Source;
        indexes: {
            domain: string;
            url: string;
        };
    };
}

// will await when use it
export const dbPromise = openDB<MySchema>(dbName, 1, {
    upgrade: (db) => {
        if (!db.objectStoreNames.contains(vocabulariesStoreName)) {
            const store = db.createObjectStore(vocabulariesStoreName, {
                keyPath: "id",
                autoIncrement: true,
            });

            store.createIndex("term", "term", { unique: true });
            store.createIndex("status", "status");
            store.createIndex("sourceId", "sourceId");
        }

        if (!db.objectStoreNames.contains(sourcesStoreName)) {
            const store = db.createObjectStore(sourcesStoreName, {
                keyPath: "id",
                autoIncrement: true,
            });

            store.createIndex("url", "url", { unique: true });
            store.createIndex("domain", "domain");
        }
    },
});
