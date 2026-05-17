import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import axios from 'axios'
import type { WizardStep, HotItem, PlatformInfo } from '../types'
import { WIZARD_STEPS } from '../types'

export const useWizardStore = defineStore('wizard', () => {
  const currentStepIndex = ref(0)
  const currentStep = computed(() => WIZARD_STEPS[currentStepIndex.value])
  const isFirstStep = computed(() => currentStepIndex.value === 0)
  const isLastStep = computed(() => currentStepIndex.value === WIZARD_STEPS.length - 1)
  const completedSteps = ref<Set<WizardStep>>(new Set())

  // Topic (merged S01+S02)
  const selectedHotTopics = ref<HotItem[]>([])
  const topic = ref('')
  const articleType = ref<string>('')
  const writingIntent = ref('')

  // Model selection
  const selectedModelId = ref<number | null>(null)
  const selectedImageModelId = ref<number | null>(null)
  const selectedSkillIds = ref<number[]>([])
  const selectedInjectionIds = ref<number[]>([])

  // Outline
  const outline = ref('')

  // Writing
  const content = ref('')
  const selectedStyle = ref<string>('')
  const isGenerating = ref(false)

  // Finish (auto-generated after writing)
  const seoTitle = ref('')
  const seoSummary = ref('')
  const seoTags = ref<string[]>([])
  const coverImage = ref('')
  const readTime = ref(0)

  // Save state
  const draftId = ref<number | null>(null)
  const saving = ref(false)
  const lastSaved = ref<string>('')

  // Platform selection
  const selectedPlatformIds = ref<number[]>([])
  const availablePlatforms = ref<PlatformInfo[]>([])
  const loadingPlatforms = ref(false)

  async function fetchAvailablePlatforms() {
    loadingPlatforms.value = true
    try {
      const res = await axios.get('/api/platforms')
      availablePlatforms.value = (res.data.data || []).filter(
        (p: PlatformInfo) => p.status === 'enabled'
      )
    } catch { /* ignore */ }
    loadingPlatforms.value = false
  }

  function togglePlatform(platformId: number) {
    const idx = selectedPlatformIds.value.indexOf(platformId)
    if (idx >= 0) {
      selectedPlatformIds.value.splice(idx, 1)
    } else {
      selectedPlatformIds.value.push(platformId)
    }
  }

  const maxCoverDimensions = computed(() => {
    let w = 0, h = 0
    for (const pid of selectedPlatformIds.value) {
      const p = availablePlatforms.value.find(p => p.id === pid)
      if (p?.constraints?.cover?.required) {
        w = Math.max(w, p.constraints.cover.width)
        h = Math.max(h, p.constraints.cover.height)
      }
    }
    return { width: w || 900, height: h || 383 }
  })

  async function saveDraft() {
    if (!topic.value || !content.value || saving.value) return
    saving.value = true
    try {
      if (draftId.value) {
        await axios.put(`/api/articles/${draftId.value}`, {
          title: topic.value,
          content: content.value,
          article_type: articleType.value || undefined,
          style_id: selectedStyle.value || undefined,
          summary: seoSummary.value || undefined,
          seo_title: seoTitle.value || undefined,
          tags: seoTags.value.length ? seoTags.value.join(',') : undefined,
          cover_image: coverImage.value || undefined,
          read_time: readTime.value || undefined,
          platform_ids: selectedPlatformIds.value.length ? selectedPlatformIds.value : undefined,
        })
      } else {
        const res = await axios.post('/api/articles', {
          title: topic.value,
          content: content.value,
          article_type: articleType.value || undefined,
          style_id: selectedStyle.value || undefined,
          summary: seoSummary.value || undefined,
          seo_title: seoTitle.value || undefined,
          tags: seoTags.value.length ? seoTags.value.join(',') : undefined,
          cover_image: coverImage.value || undefined,
          read_time: readTime.value || undefined,
          platform_ids: selectedPlatformIds.value.length ? selectedPlatformIds.value : undefined,
        })
        draftId.value = res.data.data?.id || null
      }
      const now = new Date()
      lastSaved.value = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`
    } catch (e: any) {
      alert('保存失败：' + ((e as any)?.response?.data?.message || (e as any)?.message || '网络异常，请检查后端服务'))
    }
    saving.value = false
  }

  function goToStep(index: number) {
    if (index >= 0 && index < WIZARD_STEPS.length) {
      completedSteps.value.add(WIZARD_STEPS[currentStepIndex.value].id)
      currentStepIndex.value = index
    }
  }

  function nextStep() {
    if (!isLastStep.value) {
      completedSteps.value.add(currentStep.value.id)
      if (currentStep.value.id === 'write' && topic.value && content.value) {
        currentStepIndex.value++
        saveDraft().catch(() => {})
        return
      }
      currentStepIndex.value++
    }
  }

  function prevStep() {
    if (!isFirstStep.value) currentStepIndex.value--
  }

  function canGoNext(): boolean {
    // If step was already completed (e.g. content imported from crawl), allow navigation
    if (completedSteps.value.has(currentStep.value.id)) return true
    switch (currentStep.value.id) {
      case 'topic': return !!topic.value && selectedModelId.value != null
      case 'write': return !!content.value
      default: return true
    }
  }

  function reset() {
    currentStepIndex.value = 0
    completedSteps.value = new Set()
    selectedHotTopics.value = []
    topic.value = ''
    articleType.value = ''
    writingIntent.value = ''
    selectedModelId.value = null
    selectedImageModelId.value = null
    outline.value = ''
    content.value = ''
    selectedStyle.value = ''
    seoTitle.value = ''
    seoSummary.value = ''
    seoTags.value = []
    coverImage.value = ''
    readTime.value = 0
    draftId.value = null
    selectedPlatformIds.value = []
    availablePlatforms.value = []
  }

  return {
    currentStepIndex, currentStep, isFirstStep, isLastStep,
    completedSteps, selectedHotTopics, topic, articleType, writingIntent,
    selectedModelId, selectedImageModelId, selectedSkillIds, selectedInjectionIds,
    outline, content, selectedStyle, isGenerating,
    seoTitle, seoSummary, seoTags, coverImage, readTime, draftId, saving, lastSaved,
    selectedPlatformIds, availablePlatforms, loadingPlatforms,
    fetchAvailablePlatforms, togglePlatform, maxCoverDimensions,
    goToStep, nextStep, prevStep, canGoNext, reset, saveDraft,
  }
})
