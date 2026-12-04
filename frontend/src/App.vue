<!-- src/App.vue -->
<script setup>
import { ref, computed } from 'vue';
import AuthView from './views/AuthView.vue';
import LessonsView from './views/LessonsView.vue';
import MyScheduleView from './views/MyScheduleView.vue';
import AdminLessonsView from './views/AdminLessonsView.vue';

const token = ref(localStorage.getItem('token') || '');
const user = ref(JSON.parse(localStorage.getItem('user') || 'null'));
const activeTab = ref('lessons');
const toast = ref(null);

const isAuthenticated = computed(() => Boolean(token.value && user.value));
const isAdmin = computed(() => user.value?.role === 'admin');

function showToast(message, type = 'success') {
  toast.value = { message, type };
  setTimeout(() => {
    toast.value = null;
  }, 4000);
}

function handleAuthSuccess(payload) {
  token.value = payload.token;
  user.value = payload.user;
  localStorage.setItem('token', payload.token);
  localStorage.setItem('user', JSON.stringify(payload.user));
  activeTab.value = 'lessons';
  showToast(`Üdvözlünk, ${payload.user.name}!`);
}

function logout() {
  token.value = '';
  user.value = null;
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  showToast('Kijelentkeztél.', 'info');
}
</script>

<template>
  <div class="min-h-screen bg-slate-50 text-slate-900">
    <!-- Felső navigációs sáv -->
    <header class="sticky top-0 z-20 border-b border-slate-200 bg-white">
      <div class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div class="flex items-center gap-2">
          <span class="rounded-lg bg-indigo-600 px-2.5 py-1 text-sm font-bold text-white">NYÍLT NAP</span>
          <span class="font-semibold text-slate-800">Óralátogatás Regisztráció</span>
        </div>

        <nav v-if="isAuthenticated" class="flex flex-wrap items-center gap-2 text-sm">
          <button
            @click="activeTab = 'lessons'"
            :class="activeTab === 'lessons' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'"
            class="rounded-lg px-3 py-1.5 font-medium transition"
          >
            Órák
          </button>
          <button
            @click="activeTab = 'schedule'"
            :class="activeTab === 'schedule' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'"
            class="rounded-lg px-3 py-1.5 font-medium transition"
          >
            Órarendem
          </button>
          <button
            v-if="isAdmin"
            @click="activeTab = 'admin'"
            :class="activeTab === 'admin' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'"
            class="rounded-lg px-3 py-1.5 font-medium transition"
          >
            Admin kezelő
          </button>
          <button
            @click="logout"
            class="ml-2 rounded-lg border border-slate-300 px-3 py-1.5 text-slate-700 hover:bg-slate-100"
          >
            Kilépés
          </button>
        </nav>
      </div>
    </header>

    <!-- Visszajelző üzenet -->
    <div
      v-if="toast"
      :class="{
        'bg-emerald-600 text-white': toast.type === 'success',
        'bg-rose-600 text-white': toast.type === 'error',
        'bg-slate-800 text-white': toast.type === 'info',
      }"
      class="fixed right-4 bottom-4 z-50 max-w-sm rounded-xl px-4 py-3 text-sm font-medium shadow-lg"
    >
      {{ toast.message }}
    </div>

    <main class="mx-auto max-w-6xl px-4 py-6">
      <AuthView v-if="!isAuthenticated" @success="handleAuthSuccess" @notify="showToast" />

      <template v-else>
        <LessonsView v-if="activeTab === 'lessons'" :token="token" @notify="showToast" />
        <MyScheduleView v-else-if="activeTab === 'schedule'" :token="token" :user="user" @notify="showToast" />
        <AdminLessonsView v-else-if="activeTab === 'admin' && isAdmin" :token="token" @notify="showToast" />
      </template>
    </main>
  </div>
</template>