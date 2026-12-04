<!-- src/views/LessonsView.vue -->
<script setup>
import { ref, onMounted } from 'vue';

const props = defineProps({ token: String });
const emit = defineEmits(['notify']);

const lessons = ref([]);
const loading = ref(false);
const busyId = ref(null);

function headers() {
  return { Authorization: `Bearer ${props.token}`, 'Content-Type': 'application/json' };
}

function formatRange(start, end) {
  const s = new Date(start);
  const e = new Date(end);
  return `${s.toLocaleDateString('hu-HU')} ${s.toLocaleTimeString('hu-HU', { hour: '2-digit', minute: '2-digit' })} – ${e.toLocaleTimeString('hu-HU', { hour: '2-digit', minute: '2-digit' })}`;
}

async function fetchLessons() {
  loading.value = true;
  try {
    const res = await fetch('/api/lessons', { headers: headers() });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Hiba a betöltéskor.');
    lessons.value = data;
  } catch (err) {
    emit('notify', err.message, 'error');
  } finally {
    loading.value = false;
  }
}

async function bookLesson(lessonId) {
  busyId.value = lessonId;
  try {
    const res = await fetch(`/api/registrations/${lessonId}`, {
      method: 'POST',
      headers: headers(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Sikertelen jelentkezés.');
    emit('notify', data.message || 'Sikeres jelentkezés!', 'success');
    await fetchLessons();
  } catch (err) {
    emit('notify', err.message, 'error');
  } finally {
    busyId.value = null;
  }
}

onMounted(fetchLessons);
</script>

<template>
  <div>
    <div class="mb-6 flex items-center justify-between">
      <h1 class="text-2xl font-bold text-slate-900">Meghirdetett nyílt órák</h1>
      <button @click="fetchLessons" class="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm hover:bg-slate-50">
        Frissítés
      </button>
    </div>

    <p v-if="loading" class="text-slate-500">Órák betöltése...</p>

    <div v-else class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <div
        v-for="lesson in lessons"
        :key="lesson.id"
        class="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <div>
          <div class="mb-2 flex items-center justify-between gap-2">
            <span class="rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
              Terem: {{ lesson.room }}
            </span>
            <span
              :class="lesson.freeSpots > 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'"
              class="rounded-md px-2.5 py-1 text-xs font-semibold"
            >
              {{ lesson.freeSpots > 0 ? `${lesson.freeSpots} szabad hely` : 'Betelt' }}
            </span>
          </div>

          <h2 class="text-lg font-bold text-slate-900">{{ lesson.subject }}</h2>
          <p class="mt-1 text-sm text-slate-600">Tanár: <span class="font-medium">{{ lesson.teacher }}</span></p>
          <p class="mt-1 text-sm text-slate-500">{{ formatRange(lesson.startTime, lesson.endTime) }}</p>
        </div>

        <button
          :disabled="lesson.isRegistered || lesson.freeSpots <= 0 || busyId === lesson.id"
          @click="bookLesson(lesson.id)"
          class="mt-5 w-full rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 bg-indigo-600 text-white hover:bg-indigo-700"
        >
          {{
            lesson.isRegistered
              ? 'Már jelentkeztél'
              : lesson.freeSpots <= 0
                ? 'Nincs szabad hely'
                : 'Jelentkezés'
          }}
        </button>
      </div>
    </div>
  </div>
</template>