import { ref, onBeforeUnmount } from "vue";

type Procedure<T extends any[]> = (...args: T) => void;

interface DebounceOptions {
    delay?: number;
    leading?: boolean;
    trailing?: boolean;
}

export function useDebounce<T extends any[]>(
    fn: Procedure<T>,
    options: DebounceOptions = {},
) {
    const delay = options.delay ?? 300;
    const leading = options.leading ?? false;
    const trailing = options.trailing ?? true;

    const timer = ref<ReturnType<typeof setTimeout> | null>(null);
    const isPending = ref(false);

    let lastArgs: T | null = null;

    const clear = () => {
        if (timer.value) {
            clearTimeout(timer.value);
            timer.value = null;
        }
    };

    const execute = (...args: T) => {
        lastArgs = args;

        const callNow = leading && !timer.value;

        clear();

        isPending.value = true;

        timer.value = setTimeout(() => {
            if (trailing && lastArgs) {
                fn(...lastArgs);
            }

            clear();
            isPending.value = false;
            lastArgs = null;
        }, delay);

        if (callNow) {
            fn(...args);
        }
    };

    const cancel = () => {
        clear();
        isPending.value = false;
        lastArgs = null;
    };

    const flush = () => {
        if (timer.value && lastArgs) {
            fn(...lastArgs);
            cancel();
        }
    };

    onBeforeUnmount(cancel);

    return {
        debounce: execute,
        cancel,
        flush,
        isPending,
    };
}
