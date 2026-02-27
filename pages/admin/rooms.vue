<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-semibold text-stone">Manage rooms</h1>
        <p class="text-sm text-black/50">Rename rooms used for reservations.</p>
      </div>
      <NuxtLink to="/" class="text-sm text-sea">Back to rooms</NuxtLink>
    </div>

    <section class="rounded-2xl bg-white p-6 shadow-sm">
      <div v-if="!user" class="text-sm text-black/50">Sign in to edit rooms.</div>
      <div v-else class="space-y-4">
        <div v-for="room in rooms" :key="room.id" class="rounded-xl border border-black/10 p-4">
          <div class="text-xs text-black/50">Room ID {{ room.id }}</div>
          <input
            v-model="room.name"
            class="mt-2 w-full rounded-lg border border-black/10 px-3 py-2 text-sm"
          />
          <button
            class="mt-3 rounded-lg bg-stone px-3 py-1.5 text-xs font-semibold text-white"
            @click="saveRoom(room)"
          >
            Save
          </button>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
const { user, fetchMe } = useAuth();
const rooms = ref<{ id: number; name: string; slug: string }[]>([]);

const loadRooms = async () => {
  rooms.value = await $fetch("/api/rooms");
};

const saveRoom = async (room: { id: number; name: string }) => {
  await $fetch(`/api/rooms/${room.id}`, {
    method: "PUT",
    body: { name: room.name }
  });
  await loadRooms();
};

onMounted(async () => {
  await fetchMe();
  await loadRooms();
});
</script>
