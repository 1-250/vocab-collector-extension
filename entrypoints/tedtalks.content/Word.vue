<script setup lang="ts">
import { useFormStore } from "./stores/useFormStore";
const { word, context } = defineProps(["word", "context"]);

const useForm = useFormStore();
</script>

<template>
    <span @click="useForm.updateForm({ word, context })">
        {{ word }}
    </span>
</template>
