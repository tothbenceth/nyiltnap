<script setup>
import { ref, onMounted } from 'vue';

const props = defineProps({ token: String });
const emit = defineEmits(['notify']);

const lessons = ref([]);
const formError = ref('');
const submitting = ref(false);

const form = ref({
  subject: '',
  teacher: '',
  room: '',
  startTime: '',
  endTime: '',
  capacity: 20,
});

function headers() {
  return { Authorization: `Bearer ${props.token}`, 'Content-Type': 'application/json' };
}

function formatRange(start, end) {
  const s = new Date(start);
  const e = new Date(end);
  return `${s.toLocaleDateString('hu-HU')} ${s.toLocaleTimeString('hu-HU', { hour: '2-digit', minute: '2-digit' })} – ${e.toLocaleTimeString('hu-HU', { hour: '2-digit', minute: '2-digit' })}`;
}

async function fetchLessons() {
  try {
    const res = await fetch('/api/lessons', { headers: headers() });
    const data = await res.json();
    if (res.ok) lessons.value = data;
  } catch (err) {
    console.error(err);
  }
}

async function createLesson() {
  formError.value = '';
  submitting.value = true;
  try {
    const res = await fetch('/api/lessons', {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify(form.value),
    });
    const data = await res.json();
    if (!res.ok) {
      formError.value = data.message || 'Hiba történt.';
      emit('notify', formError.value, 'error');
      return;
    }

    emit('notify', 'Új nyílt óra sikeresen meghirdetve!', 'success');
    form.value = { subject: '', teacher: '', room: '', startTime: '', endTime: '', capacity: 20 };
    await fetchLessons();
  } catch (err) {
    formError.value = err.message;
    emit('notify', err.message, 'error');
  } finally {
    submitting.value = false;
  }
}

async function deleteLesson(id) {
  if (!confirm('Biztosan törlöd ezt az órát? A kapcsolódó jelentkezések is törlődnek!')) return;

  try {
    const res = await fetch(`/api/lessons/${id}`, {
      method: 'DELETE',
      headers: headers(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Sikertelen törlés.');
    emit('notify', data.message, 'success');
    await fetchLessons();
  } catch (err) {
    emit('notify', err.message, 'error');
  }
}

onMounted(fetchLessons);
</script>

<template>
  <div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
    <!-- Új óra űrlap -->
    <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-1">
      <h2 class="text-lg font-bold text-slate-900">Új nyílt óra meghirdetése</h2>

      <div
        v-if="formError"
        class="mt-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-medium text-rose-700"
      >
        {{ formError }}
      </div>

      <form @submit.prevent="createLesson" class="mt-4 space-y-3">
        <div>
          <label class="block text-xs font-semibold uppercase text-slate-600">Tantárgy</label>
          <input
            v-model="form.subject"
            type="text"
            required
            placeholder="Pl. Digitális kultúra"
            class="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label class="block text-xs font-semibold uppercase text-slate-600">Tanár neve</label>
          <input
            v-model="form.teacher"
            type="text"
            required
            placeholder="Pl. Nagy Péter"
            class="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label class="block text-xs font-semibold uppercase text-slate-600">Terem</label>
          <input
            v-model="form.room"
            type="text"
            required
            placeholder="Pl. A1, C1, Gyakorló Terem"
            class="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label class="block text-xs font-semibold uppercase text-slate-600">Kezdés</label>
          <input
            v-model="form.startTime"
            type="datetime-local"
            required
            class="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label class="block text-xs font-semibold uppercase text-slate-600">Befejezés</label>
          <input
            v-model="form.endTime"
            type="datetime-local"
            required
            class="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label class="block text-xs font-semibold uppercase text-slate-600">Kapacitás (fő)</label>
          <input
            v-model.number="form.capacity"
            type="number"
            min="1"
            max="200"
            required
            class="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <button
          type="submit"
          :disabled="submitting"
          class="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {{ submitting ? 'Mentés...' : 'Óra meghirdetése' }}
        </button>
      </form>
    </div>

    <!-- Meghirdetett órák listája és törlése -->
    <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
      <h2 class="mb-4 text-lg font-bold text-slate-900">Meghirdetett órák kezelése</h2>

      <div v-if="lessons.length === 0" class="text-sm text-slate-500">
        Még nincs meghirdetett óra a rendszerben.
      </div>

      <div v-else class="divide-y divide-slate-100">
        <div
          v-for="lesson in lessons"
          :key="lesson.id"
          class="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center"
        >
          <div>
            <p class="font-semibold text-slate-900">
              {{ lesson.subject }}
              <span class="ml-2 rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                {{ lesson.room }}
              </span>
            </p>
            <p class="text-xs text-slate-600">
              {{ lesson.teacher }} • {{ formatRange(lesson.startTime, lesson.endTime) }}
            </p>
            <p class="mt-0.5 text-xs font-medium text-indigo-600">
              Jelentkezők: {{ lesson.bookedCount }} / {{ lesson.capacity }} fő
            </p>
          </div>

          <button
            @click="deleteLesson(lesson.id)"
            class="self-start rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 sm:self-center"
          >
            Óra törlése
          </button>
        </div>
      </div>
    </div>
  </div>
</template>