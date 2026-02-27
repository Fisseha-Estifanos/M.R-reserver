<template>
  <div class="min-h-screen">
    <header class="border-b border-black/10 bg-white">
      <div class="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <div class="flex items-center gap-3">
          <div class="flex h-9 w-9 items-center justify-center rounded-xl bg-sea text-white font-semibold">
            R
          </div>
          <div>
            <div class="text-lg font-semibold text-stone">Room Reservations</div>
            <div class="text-xs text-black/50">Quick booking for shared meeting rooms</div>
          </div>
        </div>
        <div class="text-sm text-black/60">View mode: {{ scheduleViewLabel }}</div>
      </div>
    </header>
    <main class="mx-auto max-w-6xl px-6 py-8">
      <NuxtPage />
    </main>
  </div>
</template>

<script setup lang="ts">
const config = useRuntimeConfig();
const scheduleViewLabel = computed(() =>
  config.public.scheduleView === "weekly" ? "Weekly" : "Daily"
);
</script>
