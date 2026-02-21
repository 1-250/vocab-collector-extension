<script setup lang="ts">
defineProps<{ meanings: string[] | undefined }>();
</script>
<template>
    <div class="meaning-list">
        <div v-for="meaning in meanings" class="meaning-item">
            <span class="meaning">{{ meaning }}</span>
            <button
                class="delete-meaning-btn"
                @click="$emit('onDelete', meaning)">
                Delete
            </button>
        </div>
    </div>
</template>
<style scoped>
.meaning-list {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-bottom: 12px;
}

.meaning-item {
    display: flex;
    gap: 6px;
    align-items: center;
}

.meaning {
    flex: 1;
    padding: 8px 12px;
    background: #1a1a1a;
    border: 1px solid #333333;
    color: #ffffff;
    border-radius: 6px;
    font-size: 13px;
    text-align: left;
    transition: all 0.2s;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.meaning:hover {
    background: #2a2a2a;
}

.delete-meaning-btn {
    padding: 6px 10px;
    background: #3a1a1a;
    border: 1px solid #662222;
    color: #ff6666;
    border-radius: 4px;
    cursor: pointer;
    font-size: 11px;
    transition: all 0.2s;
}

.delete-meaning-btn:hover {
    background: #4a2222;
    border-color: #882222;
}
</style>
