<script setup>
import { ref } from 'vue';

const emit = defineEmits(['success', 'notify']);

const isRegister = ref(false);
const name = ref('');
const email = ref('');
const password = ref('');
const loading = ref(false);

async function submit() {
  loading.value = true;
  try {
    const endpoint = isRegister.value ? '/api/auth/register' : '/api/auth/login';
    const body = isRegister.value
      ? { name: name.value, email: email.value, password: password.value }
      : { email: email.value, password: password.value };

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Sikertelen művelet.');

    emit('success', data);
  } catch (err) {
    emit('notify', err.message, 'error');
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="mx-auto mt-8 max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
    <h1 class="text-xl font-bold text-slate-900">
      {{ isRegister ? 'Látogatói regisztráció' : 'Bejelentkezés' }}
    </h1>
    <p class="mt-1 text-sm text-slate-500">
      {{ isRegister ? 'Hozz létre fiókot a nyílt órákra való jelentkezéshez.' : 'Lépj be az órák megtekintéséhez.' }}
    </p>

    <form @submit.prevent="submit" class="mt-5 space-y-4">
      <div v-if="isRegister">
        <label class="block text-sm font-medium text-slate-700">Név</label>
        <input
          v-model="name"
          type="text"
          placeholder="Pl. Kiss Anna"
          class="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        />
      </div>

      <div>
        <label class="block text-sm font-medium text-slate-700">E-mail cím</label>
        <input
          v-model="email"
          type="email"
          required
          placeholder="pelda@email.hu"
          class="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        />
      </div>

      <div>
        <label class="block text-sm font-medium text-slate-700">Jelszó</label>
        <input
          v-model="password"
          type="password"
          required
          minlength="6"
          placeholder="••••••••"
          class="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        />
      </div>

      <button
        type="submit"
        :disabled="loading"
        class="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
      >
        {{ loading ? 'Folyamatban...' : isRegister ? 'Fiók létrehozása' : 'Belépés' }}
      </button>
    </form>

    <div class="mt-4 text-center text-sm text-slate-600">
      <button @click="isRegister = !isRegister" class="font-medium text-indigo-600 hover:underline">
        {{ isRegister ? 'Már van fiókod? Jelentkezz be!' : 'Még nincs fiókod? Regisztrálj!' }}
      </button>
    </div>
  </div>
</template>