<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useGachaStore } from '@/stores/gacha'
import { useCurrencyStore } from '@/stores/currency'
import type { GachaItem } from '@/types/database'

const { t } = useI18n()
const gacha = useGachaStore()
const currency = useCurrencyStore()

const drawing = ref(false)
const result = ref<GachaItem | null>(null)

onMounted(async () => {
  await gacha.fetchPools()
  for (const pool of gacha.activePools) {
    await gacha.fetchItems(pool.id)
  }
  await gacha.fetchDraws()
})

async function handleDraw(poolId: string) {
  drawing.value = true
  try {
    const item = await gacha.draw(poolId)
    result.value = item
  } catch (e: any) {
    alert(e.message)
  } finally {
    drawing.value = false
  }
}

function rarityClass(rarity: string) {
  return `rarity-${rarity}`
}
</script>

<template>
  <div class="page fade-in">
    <h2 class="page-header">{{ t('gacha.title') }}</h2>

    <div v-if="gacha.activePools.length === 0" class="empty">
      {{ t('gacha.noPool') }}
    </div>

    <div v-for="pool in gacha.activePools" :key="pool.id" class="pool-card card">
      <h3 class="pool-name">{{ pool.name }}</h3>
      <p class="pool-desc">{{ pool.description }}</p>

      <div class="pool-info">
        <span class="pool-cost">{{ t('gacha.cost', { n: pool.cost_stardust }) }}</span>
        <span class="pool-remaining">
          {{ t('gacha.remaining', {
            n: gacha.poolRemainingCount(pool.id),
            total: gacha.poolTotalCount(pool.id)
          }) }}
        </span>
      </div>

      <!-- Item preview -->
      <div class="item-grid">
        <div
          v-for="item in gacha.poolItems(pool.id)"
          :key="item.id"
          class="item-chip"
          :class="[rarityClass(item.rarity), { depleted: item.remaining_quantity === 0 }]"
        >
          <span class="item-icon">{{ item.icon || '🎁' }}</span>
          <span class="item-name">{{ item.name }}</span>
          <span class="item-qty">x{{ item.remaining_quantity }}</span>
        </div>
      </div>

      <button
        class="btn btn-primary btn-block draw-btn"
        :disabled="
          drawing ||
          currency.stardust < pool.cost_stardust ||
          gacha.poolRemainingCount(pool.id) === 0
        "
        @click="handleDraw(pool.id)"
      >
        {{ drawing ? t('common.loading') : t('gacha.drawOne') }}
      </button>
    </div>

    <!-- Draw result -->
    <Teleport to="body">
      <div v-if="result" class="modal-overlay" @click="result = null">
        <div class="result-popup card" :class="rarityClass(result.rarity)">
          <div class="result-icon">{{ result.icon || '🎁' }}</div>
          <h3>{{ t('gacha.result') }}</h3>
          <p class="result-name">{{ result.name }}</p>
          <span class="badge" :class="rarityClass(result.rarity)">
            {{ t(`gacha.${result.rarity}`) }}
          </span>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.pool-card {
  margin-bottom: var(--spacing-md);
}

.pool-name {
  font-size: 18px;
  margin-bottom: 4px;
}

.pool-desc {
  color: var(--text-secondary);
  font-size: 13px;
  margin-bottom: 10px;
}

.pool-info {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  color: var(--text-secondary);
  margin-bottom: 12px;
}

.pool-cost {
  color: var(--color-primary-light);
  font-weight: 600;
}

.item-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 12px;
}

.item-chip {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  border-radius: var(--radius-full);
  font-size: 12px;
  background: var(--bg-secondary);
}

.item-chip.depleted {
  opacity: 0.4;
}

.item-chip.rarity-common { border: 1px solid var(--rarity-common); }
.item-chip.rarity-rare { border: 1px solid var(--rarity-rare); }
.item-chip.rarity-epic { border: 1px solid var(--rarity-epic); }
.item-chip.rarity-legendary { border: 1px solid var(--rarity-legendary); }

.item-icon { font-size: 14px; }
.item-qty { color: var(--text-muted); }

.draw-btn {
  font-size: 16px;
  padding: 14px;
}

.empty {
  color: var(--text-muted);
  text-align: center;
  padding: var(--spacing-xl);
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}

.result-popup {
  text-align: center;
  padding: var(--spacing-xl);
  animation: fadeIn 0.3s ease;
  min-width: 260px;
}

.result-popup.rarity-legendary {
  border: 2px solid var(--rarity-legendary);
  box-shadow: 0 0 30px rgba(245, 158, 11, 0.3);
}

.result-popup.rarity-epic {
  border: 2px solid var(--rarity-epic);
}

.result-icon {
  font-size: 48px;
  margin-bottom: 12px;
}

.result-name {
  font-size: 18px;
  font-weight: 600;
  margin: 8px 0;
}

.rarity-common { color: var(--rarity-common); }
.rarity-rare { color: var(--rarity-rare); }
.rarity-epic { color: var(--rarity-epic); }
.rarity-legendary { color: var(--rarity-legendary); }
</style>
