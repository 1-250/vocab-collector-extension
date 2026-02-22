import { defineConfig } from "wxt";

// See https://wxt.dev/api/config.html
export default defineConfig({
    modules: ["@wxt-dev/module-vue"],
    webExt: {
        binaries: {
            chrome: "C:\\Program Files\\BraveSoftware\\Brave-Browser\\Application\\brave.exe",
        },
    },
    manifest: {
        name: "Vocab Learner Extension",
        description: "Learn English vocabulary from video in real context",
        host_permissions: [
            "https://www.ted.com/talks/*",
            "https://www.youtube.com/watch?v=*",
        ],
    },
    hooks: {
        "build:manifestGenerated": (wxt, manifest) => {
            manifest.content_scripts ??= [];
            manifest.content_scripts.push({
                css: ["content-scripts/global.css"],
                matches: [
                    "https://www.ted.com/talks/*",
                    "https://www.youtube.com/watch?v=*",
                ],
            });
        },
    },
});
