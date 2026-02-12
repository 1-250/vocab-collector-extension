export interface WordToken {
    word: string;
    isWord: boolean;
}

export const wordUtils = {
    tokenize(text: string): WordToken[] {
        // Split by word boundaries while preserving punctuation
        const pattern = /([a-zA-Z]+(?:'[a-zA-Z]+)?)|([^a-zA-Z]+)/g;
        const tokens: WordToken[] = [];
        let match;
        let index = 0;

        while ((match = pattern.exec(text)) !== null) {
            const token = match[0];
            const isWord = /[a-zA-Z]/.test(token);

            tokens.push({
                word: token,
                isWord,
            });
        }

        return tokens;
    },

    normalizeWord(word: string): string {
        return word.toLowerCase().trim();
    },

    isValidWord(word: string): boolean {
        return /^[a-zA-Z]{2,}$/.test(word);
    },
};
