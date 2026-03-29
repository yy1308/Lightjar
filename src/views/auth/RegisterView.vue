<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth'

const { t } = useI18n()
const router = useRouter()
const auth = useAuthStore()

const step = ref<'register' | 'setup'>('register')
const mode = ref<'create' | 'join'>('create')

const email = ref('')
const password = ref('')
const displayName = ref('')
const familyName = ref('')
const inviteCode = ref('')
const childRole = ref<'child' | 'grandparent'>('child')
const error = ref('')

async function handleRegister() {
  error.value = ''
  try {
    await auth.register(email.value, password.value)
    step.value = 'setup'
  } catch (e: any) {
    error.value = e.message
  }
}

async function handleSetup() {
  error.value = ''
  try {
    if (mode.value === 'create') {
      await auth.createFamily(familyName.value, displayName.value)
      router.push({ name: 'parent-dashboard' })
    } else {
      await auth.joinFamily(inviteCode.value, displayName.value, childRole.value)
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
    </div>

    <!-- Step 1: Register -->
    <form v-if="step === 'register'" class="auth-form" @submit.prevent="handleRegister">
      <input v-model="email" class="input" type="email" :placeholder="t('auth.email')" required />
      <input v-model="password" class="input" type="password" :placeholder="t('auth.password')" required minlength="6" />
      <p v-if="error" class="error">{{ error }}</p>
      <button class="btn btn-primary btn-block" type="submit" :disabled="auth.loading">
        {{ t('auth.register') }}
      </button>
    </form>

    <!-- Step 2: Family setup -->
    <form v-else class="auth-form" @submit.prevent="handleSetup">
      <div class="mode-toggle">
        <button
          type="button"
          class="btn"
          :class="mode === 'create' ? 'btn-primary' : 'btn-secondary'"
          @click="mode = 'create'"
        >
          {{ t('auth.createFamily') }}
        </button>
        <button
          type="button"
          class="btn"
          :class="mode === 'join' ? 'btn-primary' : 'btn-secondary'"
          @click="mode = 'join'"
        >
          {{ t('auth.joinFamily') }}
        </button>
      </div>

      <input v-model="displayName" class="input" type="text" :placeholder="t('auth.displayName')" required />

      <template v-if="mode === 'create'">
        <input v-model="familyName" class="input" type="text" :placeholder="t('auth.familyName')" required />
      </template>

      <template v-else>
        <input v-model="inviteCode" class="input" type="text" :placeholder="t('auth.familyCode')" required />
        <select v-model="childRole" class="input">
          <option value="child">{{ t('auth.childRole') }}</option>
          <option value="grandparent">{{ t('auth.parentRole') }} ({{ t('auth.role') }})</option>
        </select>
      </template>

      <p v-if="error" class="error">{{ error }}</p>
      <button class="btn btn-primary btn-block" type="submit">
        {{ t('common.confirm') }}
      </button>
    </form>

    <p class="auth-switch">
      {{ t('auth.hasAccount') }}
      <router-link :to="{ name: 'login' }">{{ t('auth.loginNow') }}</router-link>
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

.auth-form {
  width: 100%;
  max-width: 360px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.mode-toggle {
  display: flex;
  gap: 8px;
}

.mode-toggle .btn {
  flex: 1;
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
