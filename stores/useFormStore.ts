import { ref, reactive, readonly } from "vue";
import { Vocabulary } from "./vocabularies";

type Form = Partial<Vocabulary>;

const state = reactive<Form>({});
const closed = ref(false);

export function useFormStore() {
    const update = (form: Form) => {
        Object.assign(state, { ...state, ...form });
    };

    const clear = () => {
        Object.assign(state, {
            id: undefined,
            term: undefined,
            meanings: undefined,
            sourceText: undefined,
            status: undefined,
            tags: undefined,
            sourceId: undefined,
            createdAt: undefined,
            updatedAt: undefined,
        } as Form);
    };

    const close = () => {
        clear();
        closed.value = true;
    };

    const open = () => {
        closed.value = false;
    };

    return {
        form: readonly(state),
        closed,
        update,
        clear,
        close,
        open,
    };
}
