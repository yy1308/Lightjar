<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth'

const { t } = useI18n()
const router = useRouter()
const auth = useAuthStore()

const email = ref('')
const password = ref('')
const error = ref('')

async function handleLogin() {
  error.value = ''
  try {
    await auth.login(email.value, password.value)
    if (auth.profile?.role === 'parent') {
      router.push({ name: 'parent-dashboard' })
    } else {
      router.push({ name: 'child-home' })
    }
  } catch (e: any) {
    error.value = e.message
  }
}
</script>

<template>
  <div class="auth-page">
    <div class="auth-header">
      <h1 class="app-title">{{ t('app.name') }}</h1>
      <p class="app-tagline">{{ t('app.tagline') }}</p>
    </div>

    <form class="auth-form" @submit.prevent="handleLogin">
      <input
        v-model="email"
        class="input"
        type="email"
        :placeholder="t('auth.email')"
        required
      />
      <input
        v-model="password"
        class="input"
        type="password"
        :placeholder="t('auth.password')"
        required
      />
      <p v-if="error" class="error">{{ error }}</p>
      <button class="btn btn-primary btn-block" type="submit" :disabled="auth.loading">
        {{ auth.loading ? t('common.loading') : t('auth.login') }}
      </button>
    </form>

    <p class="auth-switch">
      {{ t('auth.noAccount') }}
      <router-link :to="{ name: 'register' }">{{ t('auth.registerNow') }}</router-link>
    </p>
  </div>
</template>

<style scoped>
.auth-page {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: var(--spacing-lg);
  min-height: 100vh;
}

.auth-header {
  text-align: center;
  margin-bottom: var(--spacing-xl);
}

.app-title {
  font-size: 42px;
  font-weight: 800;
  background: linear-gradient(135deg, var(--color-primary-light), var(--color-secondary));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.app-tagline {
  color: var(--text-secondary);
  margin-top: 8px;
}

.auth-form {
  width: 100%;
  max-width: 360px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.error {
  color: var(--color-danger);
  font-size: 13px;
  text-align: center;
}

.auth-switch {
  margin-top: var(--spacing-lg);
  color: var(--text-secondary);
  font-size: 14px;
}
</style>
