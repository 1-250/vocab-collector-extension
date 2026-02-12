class Database {
    private data: Record<string, any>[] = [];

    get(word: string) {
        return this.data.filter((i) => i.word == word);
    }

    getAll() {
        return this.data;
    }

    create(item: Record<string, any>) {
        this.data.push(item);
    }

    // create
    // read
    // update
    // delete
}

export const db = new Database();
