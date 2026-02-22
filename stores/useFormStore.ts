import { ref, reactive, readonly } from "vue";
import { Vocabulary } from "./vocabularies";

type Form = Partial<Vocabulary>;
const formDefault: Form = {
    id: undefined,
    term: undefined,
    meanings: undefined,
    sourceText: undefined,
    status: undefined,
    tags: undefined,
    sourceId: undefined,
    createdAt: undefined,
    updatedAt: undefined,
};

const state = reactive<Form>({ ...formDefault });
const closed = ref(true);

export function useFormStore() {
    const update = (form: Partial<Form>) => {
        Object.assign(state, form);
    };

    const clear = () => {
        Object.assign(state, formDefault);
    };

    const close = () => {
        clear();
        closed.value = true;
    };

    const updateAndOpen = (form: Partial<Form>) => {
        clear();
        update(form);
        closed.value = false;
    };

    const reset = () => {
        const form = { ...formDefault };
        delete form["term"];
        delete form["sourceText"];
        update(form);
    };

    return {
        form: state,
        closed: readonly(closed),
        update,
        clear,
        reset,
        close,
        updateAndOpen,
    };
}
