<template>
  <div class="space-y-8">
    <section class="rounded-2xl bg-white p-6 shadow-sm">
      <div class="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 class="text-2xl font-semibold text-stone">Reserve meeting rooms quickly</h1>
          <p class="mt-2 text-sm text-black/60">
            Scan the room QR code or pick a room below to see availability and book a slot.
          </p>
        </div>
        <div v-if="user" class="rounded-xl border border-black/10 px-4 py-3 text-sm">
          <div class="font-semibold text-stone">Signed in</div>
          <div class="text-black/60">{{ user.name }} · {{ user.email }}</div>
          <button class="mt-3 rounded-lg bg-stone px-3 py-1.5 text-xs font-semibold text-white" @click="logout">
            Logout
          </button>
        </div>
      </div>
    </section>

    <section v-if="!user" class="grid gap-6 lg:grid-cols-2">
      <div class="rounded-2xl bg-white p-6 shadow-sm">
        <h2 class="text-lg font-semibold text-stone">Create account</h2>
        <form class="mt-4 space-y-3" @submit.prevent="handleRegister">
          <input v-model="registerForm.name" class="w-full rounded-lg border border-black/10 px-3 py-2 text-sm" placeholder="Full name" />
          <input v-model="registerForm.email" class="w-full rounded-lg border border-black/10 px-3 py-2 text-sm" placeholder="Email" />
          <input v-model="registerForm.password" type="password" class="w-full rounded-lg border border-black/10 px-3 py-2 text-sm" placeholder="Password (min 8 chars)" />
          <button class="w-full rounded-lg bg-sea px-3 py-2 text-sm font-semibold text-white">Register</button>
        </form>
      </div>
      <div class="rounded-2xl bg-white p-6 shadow-sm">
        <h2 class="text-lg font-semibold text-stone">Sign in</h2>
        <form class="mt-4 space-y-3" @submit.prevent="handleLogin">
          <input v-model="loginForm.email" class="w-full rounded-lg border border-black/10 px-3 py-2 text-sm" placeholder="Email" />
          <input v-model="loginForm.password" type="password" class="w-full rounded-lg border border-black/10 px-3 py-2 text-sm" placeholder="Password" />
          <button class="w-full rounded-lg bg-stone px-3 py-2 text-sm font-semibold text-white">Login</button>
        </form>
      </div>
    </section>

    <section class="rounded-2xl bg-white p-6 shadow-sm">
      <div class="flex items-center justify-between">
        <h2 class="text-lg font-semibold text-stone">Rooms</h2>
        <div class="flex items-center gap-3 text-xs text-black/50">
          <span>{{ rangeLabel }}</span>
          <NuxtLink to="/admin/rooms" class="text-sea">Manage rooms</NuxtLink>
        </div>
      </div>
      <div class="mt-4 grid gap-4 md:grid-cols-3">
        <div v-for="room in rooms" :key="room.id" class="rounded-xl border border-black/10 p-4">
          <div class="text-sm font-semibold text-stone">{{ room.name }}</div>
          <div class="mt-1 text-xs text-black/50">QR url: /r/{{ room.id }}</div>
          <div class="mt-3 flex flex-wrap gap-2">
            <NuxtLink :to="`/r/${room.id}`" class="inline-flex rounded-lg bg-sea px-3 py-1.5 text-xs font-semibold text-white">
              View schedule
            </NuxtLink>
            <NuxtLink :to="`/qr/${room.id}`" class="inline-flex rounded-lg border border-black/10 px-3 py-1.5 text-xs font-semibold text-stone">
              QR code
            </NuxtLink>
          </div>
        </div>
      </div>
    </section>

    <section v-if="user" class="rounded-2xl bg-white p-6 shadow-sm">
      <h2 class="text-lg font-semibold text-stone">My reservations</h2>
      <div v-if="myReservations.length === 0" class="mt-3 text-sm text-black/50">No reservations yet.</div>
      <div v-else class="mt-4 space-y-3">
        <div v-for="res in myReservations" :key="res.id" class="flex flex-wrap items-center justify-between rounded-lg border border-black/10 px-3 py-2 text-sm">
          <div>
            <div class="font-semibold text-stone">{{ res.room_name }}</div>
            <div class="text-xs text-black/50">{{ formatRange(res.start_time, res.end_time) }}</div>
          </div>
          <button class="rounded-lg border border-black/10 px-3 py-1 text-xs" @click="cancelReservation(res.id)">
            Cancel
          </button>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
const { user, fetchMe, register, login, logout } = useAuth();

const registerForm = reactive({ name: "", email: "", password: "" });
const loginForm = reactive({ email: "", password: "" });

const rooms = ref<{ id: number; name: string; slug: string }[]>([]);
const myReservations = ref<
  { id: number; room_name: string; start_time: string; end_time: string }[]
>([]);

const scheduleView = useRuntimeConfig().public.scheduleView;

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
  scheduleView === "weekly" ? "Next 7 days" : "Next 24 hours"
);

const formatRange = (start: string, end: string) => {
  const s = new Date(start);
  const e = new Date(end);
  return `${s.toLocaleString()} → ${e.toLocaleString()}`;
};

const loadRooms = async () => {
  rooms.value = await $fetch("/api/rooms");
};

const loadMyReservations = async () => {
  if (!user.value) {
    myReservations.value = [];
    return;
  }
  myReservations.value = await $fetch("/api/me/reservations", {
    query: {
      from: range.value.start.toISOString(),
      to: range.value.end.toISOString()
    }
  });
};

const handleRegister = async () => {
  await register({ ...registerForm });
  await loadMyReservations();
};

const handleLogin = async () => {
  await login({ ...loginForm });
  await loadMyReservations();
};

const cancelReservation = async (id: number) => {
  await $fetch(`/api/reservations/${id}`, { method: "DELETE" });
  await loadMyReservations();
};

onMounted(async () => {
  await fetchMe();
  await loadRooms();
  await loadMyReservations();
});
</script>
