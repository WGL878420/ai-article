<script setup lang="ts">
import { ref, onMounted } from 'vue'
import axios from 'axios'
import { BarChart3, FileText, Zap, DollarSign, TrendingUp } from 'lucide-vue-next'

const stats = ref({ totalArticles: 0, totalTokens: 0, totalCost: 0, successRate: 0 })
const dailyData = ref<any[]>([])
const modelCosts = ref<any[]>([])
const loading = ref(true)

onMounted(async () => {
  try {
    const [overview, daily, costs] = await Promise.all([
      axios.get('/api/stats/overview'),
      axios.get('/api/stats/daily'),
      axios.get('/api/stats/model-costs'),
    ])
    const o = overview.data.data
    const dailyList = daily.data.data || []
    const costList = costs.data.data || []
    stats.value = {
      totalArticles: o.totalArticles || 0,
      totalTokens: dailyList.reduce((s: number, d: any) => s + (Number(d.total_tokens) || 0), 0),
      totalCost: o.monthlyCost || 0,
      successRate: o.publishSuccessRate || 0,
    }
    dailyData.value = dailyList
    modelCosts.value = costList
  } catch { /* offline */ }
  loading.value = false
})

function formatCost(n: number): string { return n >= 0.01 ? `$${n.toFixed(2)}` : n > 0 ? `$${n.toFixed(4)}` : '$0' }
function fmtTokens(n: any): string { n = Number(n) || 0; return n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(1) + 'K' : String(n) }
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-center gap-2">
      <BarChart3 class="h-6 w-6 text-primary-500" />
      <h1 class="font-display text-2xl font-bold text-title">统计看板</h1>
    </div>

    <div v-if="loading" class="space-y-6">
      <div class="grid grid-cols-4 gap-6">
        <div v-for="i in 4" :key="i" class="h-24 skeleton" />
      </div>
    </div>

    <template v-else>
      <div class="grid grid-cols-4 gap-6">
        <div class="card p-5"><div class="flex items-center gap-2 mb-1"><FileText class="h-4 w-4 text-blue-500" /><span class="text-sm text-hint">总文章</span></div><p class="font-display text-2xl font-bold text-title">{{ stats.totalArticles }}</p></div>
        <div class="card p-5"><div class="flex items-center gap-2 mb-1"><Zap class="h-4 w-4 text-amber-500" /><span class="text-sm text-hint">总 Tokens</span></div><p class="font-display text-2xl font-bold text-title">{{ fmtTokens(stats.totalTokens) }}</p></div>
        <div class="card p-5"><div class="flex items-center gap-2 mb-1"><DollarSign class="h-4 w-4 text-emerald-500" /><span class="text-sm text-hint">本月花费</span></div><p class="font-display text-2xl font-bold text-title">{{ formatCost(Number(stats.totalCost)) }}</p></div>
        <div class="card p-5"><div class="flex items-center gap-2 mb-1"><TrendingUp class="h-4 w-4 text-green-500" /><span class="text-sm text-hint">发布成功率</span></div><p class="font-display text-2xl font-bold text-green-600">{{ stats.successRate }}%</p></div>
      </div>

      <div class="card p-6">
        <h2 class="mb-4 text-lg font-semibold text-title font-display">近 7 天 Token 消耗趋势</h2>
        <div v-if="dailyData.length" class="flex items-end gap-2 h-32">
          <div v-for="d in dailyData" :key="d.date" class="flex-1 flex flex-col items-center gap-1">
            <span class="text-xs text-hint">{{ fmtTokens(d.total_tokens) }}</span>
            <div class="w-full rounded-t bg-primary-500 transition-all" :style="{ height: Math.max(2, ((Number(d.total_tokens) || 0) / Math.max(1, ...dailyData.map((x: any) => Number(x.total_tokens) || 0))) * 100) + '%' }" />
            <span class="text-[10px] text-hint">{{ (d.date || '').slice(5) }}</span>
          </div>
        </div>
        <div v-else class="py-12 text-center text-sm text-hint">暂无数据</div>
      </div>

      <div class="card p-6">
        <h2 class="mb-4 text-lg font-semibold text-title font-display">模型成本排行</h2>
        <table v-if="modelCosts.length" class="w-full text-sm">
          <thead><tr class="border-b text-left text-hint"><th class="pb-2 font-medium">模型</th><th class="pb-2 font-medium">提供商</th><th class="pb-2 font-medium">Tokens</th><th class="pb-2 font-medium">花费</th><th class="pb-2 font-medium w-32">占比</th></tr></thead>
          <tbody>
            <tr v-for="m in modelCosts" :key="m.name" class="border-b border-gray-50">
              <td class="py-2.5 font-medium text-title">{{ m.name }}</td>
              <td class="py-2.5 text-hint">{{ m.provider }}</td>
              <td class="py-2.5 text-body">{{ fmtTokens(m.total_tokens) }}</td>
              <td class="py-2.5 text-title">{{ formatCost(Number(m.total_cost)) }}</td>
              <td class="py-2.5"><div class="h-2 w-full rounded-full bg-gray-100"><div class="h-full rounded-full bg-primary-500" :style="{ width: Number(stats.totalCost) > 0 ? ((Number(m.total_cost) / Number(stats.totalCost)) * 100).toFixed(0) + '%' : '0%' }" /></div></td>
            </tr>
          </tbody>
        </table>
        <div v-else class="py-12 text-center text-sm text-hint">暂无成本数据</div>
      </div>
    </template>
  </div>
</template>
