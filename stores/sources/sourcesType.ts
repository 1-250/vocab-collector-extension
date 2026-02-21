export interface Source {
    id?: number; // auto increment
    domain: string;
    url: string;
    title: string;
    image?: string;
    description?: string;
    favicon?: string;
}
