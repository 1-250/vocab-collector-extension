export interface DictionaryResult {
    word: string;
    meanings: string[];
    error?: string;
}

export const dictionaryService = {
    async fetchMeaning(word: string): Promise<DictionaryResult> {
        try {
            const url = `https://dict.longdo.com/web-extension/popthai?theme=dark&sentence=${encodeURIComponent(word)}`;
            const response = await fetch(url);

            if (!response.ok) {
                throw new Error("Failed to fetch dictionary");
            }

            const html = await response.text();

            // Parse HTML to extract meanings
            const parser = new DOMParser();
            const doc = parser.parseFromString(html, "text/html");

            // Extract meanings from the response
            // Note: You may need to adjust the selector based on actual HTML structure
            const meaningElements = doc.querySelectorAll(
                ".meaning, .definition",
            );
            const meanings: string[] = [];

            meaningElements.forEach((el) => {
                const text = el.textContent?.trim();
                if (text) {
                    meanings.push(text);
                }
            });

            // Fallback: if no meanings found, get text content
            if (meanings.length === 0) {
                const bodyText = doc.body.textContent?.trim();
                if (bodyText) {
                    meanings.push(bodyText);
                }
            }

            return {
                word,
                meanings:
                    meanings.length > 0 ? meanings : ["No definition found"],
            };
        } catch (error) {
            console.error("Dictionary fetch error:", error);
            return {
                word,
                meanings: [],
                error: "Failed to fetch definition",
            };
        }
    },
};
