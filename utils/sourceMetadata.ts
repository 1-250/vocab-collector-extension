export function getSourceMetadata() {
    const doc = document.head;
    const domain = window.location.hostname;

    const getUrl = () => {
        let url = doc
            .querySelector("meta[property='og:url']")
            ?.getAttribute("content");
        if (url) return url;
        return window.location.href;
    };

    const getTitle = () => {
        if (domain.includes("youtube")) {
            return document.title.replace("- YouTube", "").trim();
        }

        let elem = doc.querySelector("meta[property='og:title']");
        if (!elem) {
            elem = doc.querySelector("meta[name='title']");
        }
        const text = elem?.getAttribute("content");
        if (text) return text;

        return "";
    };

    const getImage = () => {
        if (domain.includes("youtube")) {
            const v = new URL(window.location.href).searchParams
                .get("v")
                ?.trim();
            return `https://i.ytimg.com/vi/${v}/maxresdefault.jpg`;
        }

        const elem = doc.querySelector("meta[property='og:image']");
        const text = elem?.getAttribute("content");
        if (text) return text;

        return "";
    };

    const getDescription = () => {
        let elem = doc.querySelector("meta[property='og:description']");
        if (!elem) {
            elem = doc.querySelector("meta[name='description']");
        }
        const text = elem?.getAttribute("content");
        if (text) return text;

        return "";
    };

    const getFavicon = () => {
        const base = window.location.href;
        let elems = doc.querySelectorAll("link[rel='icon']");
        for (const elem of elems) {
            const herf = elem.getAttribute("href");
            if (herf?.endsWith("favicon.ico")) {
                try {
                    const url = new URL("/favicon.ico", base).href;
                    return url;
                } catch (error) {
                    console.info("Not found favicon");
                }
            }
        }

        return new URL("/favicon.ico", base).href;
    };

    const url = getUrl();
    const title = getTitle();
    const image = getImage();
    const description = getDescription();
    const favicon = getFavicon();

    return {
        domain,
        url,
        title,
        image,
        description,
        favicon,
    };
}
