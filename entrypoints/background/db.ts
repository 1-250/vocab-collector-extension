import { DBSchema, openDB } from "idb";
import { Vocabulary } from "../../types";

const dbName = "VocabulariesDatabase";
export const storeName = "vocabularies";

interface MySchema extends DBSchema {
    [storeName]: {
        key: string;
        value: Vocabulary;
    };
}

// will await when use it
export const dbPromise = openDB<MySchema>(dbName, 1, {
    upgrade: (_db) => {
        if (!_db.objectStoreNames.contains(storeName)) {
            _db.createObjectStore(storeName, { keyPath: "word" });
        }
    },
});
