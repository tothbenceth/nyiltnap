<script setup>
import { ref, onMounted } from 'vue';

const props = defineProps({ token: String, user: Object });
const emit = defineEmits(['notify']);

const items = ref([]);
const loading = ref(false);
const cancelingId = ref(null);

function headers() {
  return { Authorization: `Bearer ${props.token}` };
}

function formatRange(start, end) {
  const s = new Date(start);
  const e = new Date(end);
  return `${s.toLocaleDateString('hu-HU')} ${s.toLocaleTimeString('hu-HU', { hour: '2-digit', minute: '2-digit' })} – ${e.toLocaleTimeString('hu-HU', { hour: '2-digit', minute: '2-digit' })}`;
}

async function fetchMine() {
  loading.value = true;
  try {
    const res = await fetch('/api/registrations/mine', { headers: headers() });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Nem sikerült betölteni az órarendet.');
    items.value = data;
  } catch (err) {
    emit('notify', err.message, 'error');
  } finally {
    loading.value = false;
  }
}

async function cancelRegistration(lessonId) {
  cancelingId.value = lessonId;
  try {
    const res = await fetch(`/api/registrations/${lessonId}`, {
      method: 'DELETE',
      headers: headers(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Sikertelen visszamondás.');
    emit('notify', data.message || 'Jelentkezés visszamondva.', 'success');
    await fetchMine();
  } catch (err) {
    emit('notify', err.message, 'error');
  } finally {
    cancelingId.value = null;
  }
}

onMounted(fetchMine);
</script>

<template>
  <div>
    <div class="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h1 class="text-xl font-bold text-slate-900">Saját profil és órarend</h1>
      <p class="mt-1 text-sm text-slate-600">
        Bejelentkezve: <span class="font-semibold">{{ user.name }}</span> ({{ user.email }})
      </p>
    </div>

    <p v-if="loading" class="text-slate-500">Órarend betöltése...</p>

    <div
      v-else-if="items.length === 0"
      class="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500"
    >
      Még nem jelentkeztél egyetlen nyílt órára sem.
    </div>

    <div v-else class="space-y-3">
      <div
        v-for="item in items"
        :key="item.registrationId"
        class="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
      >
        <div>
          <div class="flex flex-wrap items-center gap-2">
            <span class="rounded-md bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
              {{ item.room }}
            </span>
            <span class="text-xs font-medium text-slate-500">
              {{ formatRange(item.startTime, item.endTime) }}
            </span>
          </div>
          <h2 class="mt-1 text-lg font-bold text-slate-900">{{ item.subject }}</h2>
          <p class="text-sm text-slate-600">Tanár: {{ item.teacher }}</p>
        </div>

        <button
          :disabled="cancelingId === item.lessonId"
          @click="cancelRegistration(item.lessonId)"
          class="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
        >
          {{ cancelingId === item.lessonId ? 'Törlés...' : 'Jelentkezés visszamondása' }}
        </button>
      </div>
    </div>
  </div>
</template>