<script setup lang="ts">
import { onMounted, ref, reactive } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth'
import { useGachaStore } from '@/stores/gacha'

const { t } = useI18n()
const auth = useAuthStore()
const gacha = useGachaStore()

const showPoolForm = ref(false)
const showItemForm = ref(false)
const selectedPoolId = ref<string | null>(null)

const poolForm = reactive({
  name: '',
  description: '',
  cost_stardust: 3,
  season_start: new Date().toISOString().slice(0, 10),
  season_end: '',
})

const itemForm = reactive({
  name: '',
  description: '',
  rarity: 'common' as 'common' | 'rare' | 'epic' | 'legendary',
  total_quantity: 1,
  icon: '🎁',
})

onMounted(async () => {
  await gacha.fetchPools()
  for (const pool of gacha.pools) {
    await gacha.fetchItems(pool.id)
  }
})

async function createPool() {
  await gacha.createPool({
    family_id: auth.profile!.family_id,
    name: poolForm.name,
    description: poolForm.description,
    cost_stardust: poolForm.cost_stardust,
    is_active: true,
    season_start: poolForm.season_start,
    season_end: poolForm.season_end,
  })
  showPoolForm.value = false
  poolForm.name = ''
  poolForm.description = ''
}

async function addItem() {
  if (!selectedPoolId.value) return
  await gacha.addItem({
    pool_id: selectedPoolId.value,
    name: itemForm.name,
    description: itemForm.description,
    rarity: itemForm.rarity,
    total_quantity: itemForm.total_quantity,
    remaining_quantity: itemForm.total_quantity,
    icon: itemForm.icon,
  })
  showItemForm.value = false
  itemForm.name = ''
  itemForm.description = ''
  itemForm.total_quantity = 1
}

function openAddItem(poolId: string) {
  selectedPoolId.value = poolId
  showItemForm.value = true
}
</script>

<template>
  <div class="page fade-in">
    <h2 class="page-header">{{ t('parent.gachaManage') }}</h2>

    <button class="btn btn-primary btn-block" @click="showPoolForm = true">
      {{ t('parent.createPool') }}
    </button>

    <div v-for="pool in gacha.pools" :key="pool.id" class="pool-section">
      <div class="pool-header card">
        <h3>{{ pool.name }}</h3>
        <span class="pool-dates">{{ pool.season_start }} ~ {{ pool.season_end }}</span>
        <span :class="pool.is_active ? 'status-done' : 'status-pending'">
          {{ pool.is_active ? '活跃' : '已结束' }}
        </span>
      </div>

      <div class="item-list">
        <div
          v-for="item in gacha.poolItems(pool.id)"
          :key="item.id"
          class="item-row card"
        >
          <span class="item-icon">{{ item.icon }}</span>
          <span class="item-name">{{ item.name }}</span>
          <span class="item-rarity" :class="`rarity-${item.rarity}`">
            {{ t(`gacha.${item.rarity}`) }}
          </span>
          <span class="item-qty">{{ item.remaining_quantity }}/{{ item.total_quantity }}</span>
        </div>
      </div>

      <button class="btn btn-secondary btn-block" @click="openAddItem(pool.id)">
        {{ t('parent.addItem') }}
      </button>
    </div>

    <!-- Pool Form -->
    <Teleport to="body">
      <div v-if="showPoolForm" class="modal-overlay" @click.self="showPoolForm = false">
        <div class="modal card">
          <h3>{{ t('parent.createPool') }}</h3>
          <input v-model="poolForm.name" class="input" :placeholder="t('parent.itemName')" />
          <textarea v-model="poolForm.description" class="input" rows="2" placeholder="描述" />
          <input v-model.number="poolForm.cost_stardust" class="input" type="number" min="1" placeholder="星尘消耗" />
          <div class="date-row">
            <input v-model="poolForm.season_start" class="input" type="date" />
            <input v-model="poolForm.season_end" class="input" type="date" />
          </div>
          <div class="modal-actions">
            <button class="btn btn-secondary" @click="showPoolForm = false">{{ t('common.cancel') }}</button>
            <button class="btn btn-primary" @click="createPool">{{ t('common.save') }}</button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Item Form -->
    <Teleport to="body">
      <div v-if="showItemForm" class="modal-overlay" @click.self="showItemForm = false">
        <div class="modal card">
          <h3>{{ t('parent.addItem') }}</h3>
          <input v-model="itemForm.icon" class="input" placeholder="图标 emoji" />
          <input v-model="itemForm.name" class="input" :placeholder="t('parent.itemName')" />
          <select v-model="itemForm.rarity" class="input">
            <option value="common">{{ t('gacha.common') }}</option>
            <option value="rare">{{ t('gacha.rare') }}</option>
            <option value="epic">{{ t('gacha.epic') }}</option>
            <option value="legendary">{{ t('gacha.legendary') }}</option>
          </select>
          <input v-model.number="itemForm.total_quantity" class="input" type="number" min="1" :placeholder="t('parent.itemQuantity')" />
          <div class="modal-actions">
            <button class="btn btn-secondary" @click="showItemForm = false">{{ t('common.cancel') }}</button>
            <button class="btn btn-primary" @click="addItem">{{ t('common.save') }}</button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.pool-section {
  margin-top: var(--spacing-lg);
}

.pool-header {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.pool-header h3 {
  font-size: 16px;
}

.pool-dates {
  font-size: 12px;
  color: var(--text-muted);
}

.status-done { color: var(--color-success); font-size: 12px; }
.status-pending { color: var(--text-muted); font-size: 12px; }

.item-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin: 10px 0;
}

.item-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
}

.item-icon { font-size: 20px; }
.item-name { flex: 1; font-size: 14px; }
.item-qty { font-size: 12px; color: var(--text-muted); }

.rarity-common { color: var(--rarity-common); font-size: 12px; }
.rarity-rare { color: var(--rarity-rare); font-size: 12px; }
.rarity-epic { color: var(--rarity-epic); font-size: 12px; }
.rarity-legendary { color: var(--rarity-legendary); font-size: 12px; }

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  padding: var(--spacing-md);
}

.modal {
  width: 100%;
  max-width: 400px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.date-row {
  display: flex;
  gap: 8px;
}

.date-row .input { flex: 1; }

.modal-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}
</style>
