import { customRef, onBeforeUnmount } from "vue";

interface DebouncedRefOptions {
    delay?: number;
    leading?: boolean;
}

export function useDebouncedRef<T>(
    initialValue: T,
    options: DebouncedRefOptions = {},
) {
    const delay = options.delay ?? 300;
    const leading = options.leading ?? false;

    let timer: ReturnType<typeof setTimeout> | null = null;
    let value = initialValue;
    let pendingValue = initialValue;
    let hasLeadingRun = false;

    const clear = () => {
        if (timer) {
            clearTimeout(timer);
            timer = null;
        }
    };

    const debounced = customRef<T>((track, trigger) => {
        return {
            get() {
                track();
                return value;
            },

            set(newValue: T) {
                pendingValue = newValue;

                // Leading execution
                if (leading && !hasLeadingRun) {
                    value = newValue;
                    hasLeadingRun = true;
                    trigger();
                }

                clear();

                timer = setTimeout(() => {
                    value = pendingValue;
                    hasLeadingRun = false;
                    trigger();
                    clear();
                }, delay);
            },
        };
    });

    onBeforeUnmount(clear);

    return debounced;
}
