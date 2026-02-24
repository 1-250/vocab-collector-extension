<script setup lang="ts">
import ArrowLeftIcon from "@/components/icons/ArrowLeftIcon.vue";
import ArrowRightIcon from "@/components/icons/ArrowRightIcon.vue";
import { Source } from "@/stores/sources";

const props = defineProps<{ sources: Source[] }>();

const ITEM_VISIBLE = 3; // จำนวน item ที่แสดง
const ITEM_GAP = 18;
const ITEM_WIDTH = 220;
const ITEM_TOTAL_WIDTH = ITEM_WIDTH + ITEM_GAP;

const current = ref(0); // จำนวน item ตอนนี้
const animationClass = ref("");

const counter = computed(() => {});

// ปัดเศษ ถ้ามีทศนิยมปัดขึ้น
const pages = computed(() => Math.ceil(props.sources.length / ITEM_VISIBLE));
const isFirst = computed(() => current.value === 0);
const isLast = computed(() => current.value >= pages.value - 1);

const trackStyle = computed(() => ({
    transform: `translateX(-${current.value * ITEM_VISIBLE * ITEM_TOTAL_WIDTH}px)`,
}));

// เซ็ต current page และ class
function goTo(page: number, direction: string) {
    // page ที่จะไปต้องไม่น้อยกว่า 0 หรือ ไม่มากกว่าจำนวน pages ทั้งหมดแล้วหารมาแล้ว หรือ ต้องไม่เท่ากับ page ตอนนี้
    if (page < 0 || page >= pages.value || page === current.value) return;
    current.value = page;

    // ถ้า previous ให้เพิ่ม animation ด้านขวา
    animationClass.value =
        direction === "left" ? "animation-right" : "animation-left";

    // จากเติมแล้วตั้งเวลาลบ
    setTimeout(() => {
        animationClass.value = "";
    }, 460);
}

function handlerPrevious() {
    goTo(current.value - 1, "left");
}

function handlerNext() {
    goTo(current.value + 1, "right");
}

function handlerDot(page: number) {
    // ถ้า page มากกว่า page ปัจจุบันแสดงว่า next
    goTo(page, page > current.value ? "right" : "left");
}
</script>

<template>
    <div class="slider-content">
        <div class="slider-container">
            <button
                class="slider-previous"
                :disabled="isFirst"
                v-show="!isFirst"
                @click="handlerPrevious">
                <ArrowLeftIcon />
            </button>

            <div class="slider-viewport">
                <div
                    class="slider-track"
                    :class="animationClass"
                    :style="trackStyle">
                    <div class="slider-item" v-for="source in sources">
                        <img :src="source.image" />
                        <div class="item-overlay"></div>
                        <span class="item-label">{{ source.title }}</span>
                    </div>
                </div>
            </div>

            <button
                class="slider-next"
                :disabled="isLast"
                v-show="!isLast"
                @click="handlerNext">
                <ArrowRightIcon />
            </button>
        </div>
        <!-- info -->
        <div class="slider-dots" v-show="current > 0">
            <button
                class="dot"
                v-for="i in pages"
                :key="i"
                :class="{ active: current === i - 1 }"
                :label="'Go to page ' + i"
                @click="handlerDot(i - 1)" />
        </div>
        <small class="slider-counter">{{ counter }}</small>
    </div>
</template>

<style scoped>
button {
    appearance: none;
    background: none;
    border: 0;
    outline: 0;
    font: inherit;
}

.slider-container {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 1rem;
    position: relative;
}

.slider-previous,
.slider-next {
    width: 40px;
    height: 40px;
    border-radius: 999999px;
    border: 1px solid rgba(255, 255, 255, 0.1);
    /* background: rgba(255, 255, 255, 0.08); */
    background: #000;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition:
        background 0.2s,
        border-color 0.2s,
        transform 0.15s,
        opacity 0.25s;
    flex-shrink: 0;
    /* backdrop-filter: blur(10px); */
    outline: none;
    z-index: 10;
    position: absolute;

    /* &:not(:disabled):hover {
        background: rgba(255, 255, 255, 0.15);
        border-color: rgba(255, 255, 255, 0.25);
    } */

    &:not(:disabled):active {
        /* background: rgba(255, 255, 255, 0.25); */
        transform: scale(0.93);
    }

    &:disable {
        color: default;
    }

    svg {
        width: 16px;
        height: 16px;
        pointer-events: none;
    }
}

.slider-previous {
    left: -3px;
}

.slider-next {
    right: -3px;
}

.slider-viewport {
    flex-grow: 1;
    overflow: hidden;
    position: relative;

    &::before,
    &::after {
        content: "";
        position: absolute;
        top: 0;
        bottom: 0;
        width: 40px;
        z-index: 2;
        pointer-events: none;
    }

    &::before {
        left: 0;
        background: linear-gradient(to right, #000, transparent);
    }

    &::after {
        right: 0;
        background: linear-gradient(to left, #000, transparent);
    }
}

.slider-track {
    display: flex;
    gap: v-bind(ITEM_GAP + "px");
    transition: transform 0.45s cubic-bezier(0.32, 0.72, 0, 1);
    will-change: transform;

    &.animation-left {
        animation: shiftLeft 0.45s cubic-bezier(0.32, 0.72, 0, 1);
    }

    &.animation-right {
        animation: shiftRight 0.45s cubic-bezier(0.32, 0.72, 0, 1);
    }
}

.slider-item {
    display: flex;
    flex-shrink: 0;
    flex-direction: column;
    width: v-bind(ITEM_WIDTH + "px");
    height: 120px;
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 8px;
    overflow: hidden;
    position: relative;
    background: rgba(255, 255, 255, 0.15);

    img {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }

    .item-overlay {
        position: absolute;
        inset: 0;
        opacity: 1;
        background: linear-gradient(
            to top,
            rgba(0, 0, 0, 0.85) 0%,
            transparent 55%
        );
    }

    .item-label {
        position: absolute;
        bottom: 0.75rem;
        left: 0.75rem;
        right: 0.75rem;
        text-shadow: 0 1px 6px rgba(0, 0, 0, 0.8);
    }
}

.slider-dots {
    display: flex;
    gap: 6px;
    margin-top: 28px;
    align-items: center;
    justify-content: center;

    .dot {
        height: 6px;
        width: 6px;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.25);
        border: none;
        cursor: pointer;
        outline: none;
        padding: 0;
        transition:
            background 0.3s,
            width 0.3s,
            border-radius 0.3s;
    }
    .dot.active {
        background: #fff;
        width: 20px;
        border-radius: 3px;
        pointer-events: none;
    }
}
</style>
