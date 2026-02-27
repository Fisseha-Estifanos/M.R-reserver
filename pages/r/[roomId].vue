<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-semibold text-stone">Room {{ room?.name || roomId }}</h1>
        <p class="text-sm text-black/50">{{ rangeLabel }}</p>
      </div>
      <NuxtLink to="/" class="text-sm text-sea">Back to rooms</NuxtLink>
    </div>

    <section class="rounded-2xl bg-white p-6 shadow-sm">
      <div class="flex items-center justify-between">
        <h2 class="text-lg font-semibold text-stone">Schedule</h2>
        <button class="rounded-lg border border-black/10 px-3 py-1 text-xs" @click="loadReservations">
          Refresh
        </button>
      </div>

      <div v-if="reservations.length === 0" class="mt-3 text-sm text-black/50">No reservations yet.</div>
      <div v-else class="mt-4 space-y-6">
        <div v-for="group in reservationGroups" :key="group.label" class="space-y-3">
          <div v-if="scheduleView === 'weekly'" class="text-xs font-semibold uppercase tracking-wide text-black/50">
            {{ group.label }}
          </div>
          <div v-for="res in group.items" :key="res.id" class="flex flex-wrap items-center justify-between rounded-lg border border-black/10 px-3 py-2 text-sm">
            <div>
              <div class="font-semibold text-stone">{{ res.user_name }}</div>
              <div class="text-xs text-black/50">{{ formatRange(res.start_time, res.end_time) }}</div>
            </div>
            <button
              v-if="user && res.user_id === user.id"
              class="rounded-lg border border-black/10 px-3 py-1 text-xs"
              @click="cancelReservation(res.id)"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </section>

    <section class="rounded-2xl bg-white p-6 shadow-sm">
      <h2 class="text-lg font-semibold text-stone">Reserve this room</h2>
      <p v-if="!user" class="mt-2 text-sm text-black/50">Sign in on the home page before booking.</p>
      <form v-else class="mt-4 grid gap-3 md:grid-cols-4" @submit.prevent="createReservation">
        <input
          v-model="form.date"
          type="date"
          class="w-full rounded-lg border border-black/10 px-3 py-2 text-sm"
        />
        <select v-model="form.startTime" class="w-full rounded-lg border border-black/10 px-3 py-2 text-sm">
          <option v-for="time in timeOptions" :key="time" :value="time">{{ time }}</option>
        </select>
        <select v-model.number="form.durationMinutes" class="w-full rounded-lg border border-black/10 px-3 py-2 text-sm">
          <option v-for="slot in durationOptions" :key="slot" :value="slot">{{ slot }} minutes</option>
        </select>
        <button
          class="rounded-lg bg-sea px-3 py-2 text-sm font-semibold text-white"
          :disabled="submitDisabled"
        >
          Reserve (max 2 hrs)
        </button>
      </form>
      <div v-if="user" class="mt-3 text-xs text-black/50">
        {{ previewLabel }}
      </div>
      <div v-if="conflictMessage" class="mt-2 text-xs font-semibold text-red-600">
        {{ conflictMessage }}
      </div>
      <div v-if="errorMessage" class="mt-2 text-xs font-semibold text-red-600">
        {{ errorMessage }}
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
const route = useRoute();
const roomId = computed(() => String(route.params.roomId));
const { user, fetchMe } = useAuth();
const scheduleView = useRuntimeConfig().public.scheduleView;

const form = reactive({
  date: "",
  startTime: "09:00",
  durationMinutes: 30
});
const room = ref<{ id: number; name: string; slug: string } | null>(null);
const reservations = ref<
  { id: number; start_time: string; end_time: string; user_id: number; user_name: string }[]
>([]);
const errorMessage = ref("");

const range = computed(() => {
  const now = new Date();
  const start = new Date(now);
  const end = new Date(now);
  if (scheduleView === "weekly") {
    end.setDate(start.getDate() + 7);
  } else {
    end.setDate(start.getDate() + 1);
  }
  return { start, end };
});

const rangeLabel = computed(() =>
  scheduleView === "weekly" ? "Showing next 7 days" : "Showing next 24 hours"
);

const formatRange = (start: string, end: string) => {
  const s = new Date(start);
  const e = new Date(end);
  return `${s.toLocaleString()} → ${e.toLocaleString()}`;
};

const timeOptions = computed(() => {
  const times: string[] = [];
  for (let h = 0; h < 24; h += 1) {
    for (let m = 0; m < 60; m += 15) {
      const hh = String(h).padStart(2, "0");
      const mm = String(m).padStart(2, "0");
      times.push(`${hh}:${mm}`);
    }
  }
  return times;
});

const durationOptions = [15, 30, 45, 60, 90, 120];

const toLocalDateTime = (date: string, time: string) => {
  if (!date || !time) return null;
  return new Date(`${date}T${time}`);
};

const startDateTime = computed(() => toLocalDateTime(form.date, form.startTime));
const endDateTime = computed(() => {
  if (!startDateTime.value) return null;
  const end = new Date(startDateTime.value);
  end.setMinutes(end.getMinutes() + form.durationMinutes);
  return end;
});

const previewLabel = computed(() => {
  if (!startDateTime.value || !endDateTime.value) return "Select date and time.";
  return `Booking ${startDateTime.value.toLocaleString()} → ${endDateTime.value.toLocaleString()}`;
});

const conflictMessage = computed(() => {
  if (!startDateTime.value || !endDateTime.value) return "";
  const start = startDateTime.value;
  const end = endDateTime.value;
  const conflict = reservations.value.find((res) => {
    const resStart = new Date(res.start_time);
    const resEnd = new Date(res.end_time);
    return resStart < end && resEnd > start;
  });
  if (!conflict) return "";
  return `Conflicts with ${conflict.user_name} (${formatRange(conflict.start_time, conflict.end_time)})`;
});

const submitDisabled = computed(() => {
  return !startDateTime.value || !endDateTime.value || !!conflictMessage.value;
});

const reservationGroups = computed(() => {
  if (scheduleView !== "weekly") {
    return [{ label: "", items: reservations.value }];
  }
  const grouped: Record<string, typeof reservations.value> = {};
  for (const res of reservations.value) {
    const date = new Date(res.start_time);
    const label = date.toLocaleDateString(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric"
    });
    grouped[label] = grouped[label] || [];
    grouped[label].push(res);
  }
  return Object.entries(grouped).map(([label, items]) => ({ label, items }));
});

const loadRoom = async () => {
  const rooms = await $fetch<{ id: number; name: string; slug: string }[]>("/api/rooms");
  room.value = rooms.find((r) => String(r.id) === roomId.value) || null;
};

const loadReservations = async () => {
  reservations.value = await $fetch(`/api/rooms/${roomId.value}/reservations`, {
    query: {
      from: range.value.start.toISOString(),
      to: range.value.end.toISOString()
    }
  });
};

const createReservation = async () => {
  if (!startDateTime.value || !endDateTime.value) return;
  errorMessage.value = "";
  try {
    await $fetch(`/api/rooms/${roomId.value}/reservations`, {
      method: "POST",
      body: {
        startTime: startDateTime.value.toISOString(),
        endTime: endDateTime.value.toISOString()
      }
    });
    await loadReservations();
  } catch (error: any) {
    errorMessage.value = error?.data?.statusMessage || "Unable to reserve that slot.";
  }
};

const cancelReservation = async (id: number) => {
  await $fetch(`/api/reservations/${id}`, { method: "DELETE" });
  await loadReservations();
};

onMounted(async () => {
  await fetchMe();
  await loadRoom();
  await loadReservations();
  const now = new Date();
  form.date = now.toISOString().slice(0, 10);
  const roundedMinutes = Math.ceil(now.getMinutes() / 15) * 15;
  const rounded = new Date(now);
  rounded.setMinutes(roundedMinutes, 0, 0);
  form.startTime = `${String(rounded.getHours()).padStart(2, "0")}:${String(
    rounded.getMinutes()
  ).padStart(2, "0")}`;
});
</script>
