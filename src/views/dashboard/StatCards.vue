<template>
  <div class="grid grid-cols-3 gap-6">
    <Card v-for="card in cards" :key="card.label" class="p-6 gap-4">
      <CardContent class="flex p-0 justify-between items-center">
        <div class="flex flex-col gap-1">
          <span class="text-neutral-500 text-sm leading-5">{{ card.label }}</span>
          <span class="font-bold text-2xl leading-8">{{ card.value }}</span>
          <span class="font-medium text-neutral-500 text-xs leading-4">{{ card.note }}</span>
        </div>
        <div class="size-12 rounded-xl flex justify-center items-center" :class="card.background">
          <component :is="card.icon" class="size-6" :class="card.color" />
        </div>
      </CardContent>
    </Card>
  </div>
</template>

<script setup lang="ts">
import type { Component } from 'vue';
import { Card, CardContent } from '@/components/ui/card';

defineProps<{
  cards: {
    label: string;
    value: string;
    note: string;
    icon: Component;
    background: string;
    color: string;
  }[];
}>();
</script>
