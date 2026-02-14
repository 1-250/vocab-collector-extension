import { ref, reactive, readonly } from "vue";

interface Form {
    word: string;
    context: string;
    status?: string;
    meanings?: string[];
}

const state = reactive<Form>({} as Form);
const isClosed = ref<boolean>(true);

export function useFormStore() {
    const updateForm = (form: Form) => {
        state.word = form.word;
        state.context = form.context;
        state.status = form.status;
        state.meanings = form.meanings;
        isClosed.value = false;
    };

    const patchForm = (form: Partial<Form>) => {
        Object.assign(state, { ...state, ...form });
    };

    const clearForm = () => {
        Object.assign(state, {} as Form);
        isClosed.value = true;
    };

    return {
        state: readonly(state),
        isClosed,
        updateForm,
        patchForm,
        clearForm,
    };
}
