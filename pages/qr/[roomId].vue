<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-semibold text-stone">QR Code</h1>
        <p class="text-sm text-black/50">Scan to open this room’s schedule.</p>
      </div>
      <NuxtLink to="/" class="text-sm text-sea">Back to rooms</NuxtLink>
    </div>

    <section class="rounded-2xl bg-white p-6 shadow-sm">
      <div class="text-sm text-black/60">Room URL</div>
      <div class="mt-2 rounded-lg border border-black/10 bg-mist px-3 py-2 text-sm">
        {{ roomUrl }}
      </div>

      <div class="mt-4 flex flex-col items-start gap-4">
        <img
          v-if="qrDataUrl"
          :src="qrDataUrl"
          alt="QR code"
          class="h-48 w-48 rounded-xl border border-black/10"
        />
        <div v-else class="text-xs text-black/50">Generating QR code…</div>
        <a
          v-if="qrDataUrl"
          :href="qrDataUrl"
          class="rounded-lg bg-stone px-3 py-1.5 text-xs font-semibold text-white"
          download
        >
          Download QR
        </a>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
const route = useRoute();
const roomId = computed(() => String(route.params.roomId));
const baseUrl = computed(() => (process.client ? window.location.origin : ""));
const roomUrl = computed(() => `${baseUrl.value}/r/${roomId.value}`);
const qrDataUrl = ref<string | null>(null);

const generateQr = async () => {
  if (!roomUrl.value) return;
  const { toDataURL } = await import("qrcode");
  qrDataUrl.value = await toDataURL(roomUrl.value, { margin: 1, width: 240 });
};

onMounted(() => {
  generateQr();
});

watch(roomUrl, () => {
  generateQr();
});
</script>
