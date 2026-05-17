<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import axios from 'axios'
import { marked } from 'marked'
import { MessageSquare, CheckCircle2, Reply, Trash2, XCircle } from 'lucide-vue-next'
import type { CollabComment, CollabUser } from '../../types'

const props = defineProps<{
  docId: number
  comments: CollabComment[]
  user: CollabUser | null
  prefillText?: string
  prefillSelection?: { from: number; to: number } | null
}>()

const emit = defineEmits<{
  (e: 'refresh'): void
  (e: 'commentClick', commentId: number): void
}>()

const newComment = ref(props.prefillText || '')
const prefillSel = ref(props.prefillSelection || null)
watch(() => props.prefillText, (val) => {
  if (val) newComment.value = val
})
watch(() => props.prefillSelection, (val) => {
  prefillSel.value = val || null
})
const replyTo = ref<number | null>(null)
const replyText = ref('')
const composing = ref(false)
const showResolved = ref(false)

// Image paste handler
function handlePaste(e: ClipboardEvent, target: 'comment' | 'reply') {
  const items = e.clipboardData?.items
  if (!items) return
  for (const item of items) {
    if (item.type.startsWith('image/')) {
      e.preventDefault()
      uploadImage(item.getAsFile()!, target)
      return
    }
  }
}

async function uploadImage(file: File, target: 'comment' | 'reply') {
  try {
    const form = new FormData()
    form.append('file', file)
    form.append('docId', String(props.docId))
    const res = await axios.post('/api/collaboration/upload-image', form)
    const url = res.data.data?.url || ''
    const md = `![image](${url})`
    if (target === 'comment') {
      newComment.value = newComment.value ? newComment.value + '\n' + md : md
    } else {
      replyText.value = replyText.value ? replyText.value + '\n' + md : md
    }
  } catch {
    // fallback: base64
    const reader = new FileReader()
    reader.onload = () => {
      const md = `![image](${reader.result})`
      if (target === 'comment') newComment.value = newComment.value ? newComment.value + '\n' + md : md
      else replyText.value = replyText.value ? replyText.value + '\n' + md : md
    }
    reader.readAsDataURL(file)
  }
}

async function addComment() {
  if (!newComment.value.trim()) return
  composing.value = true
  try {
    await axios.post(`/api/collaboration/documents/${props.docId}/comments`, {
      content: newComment.value.trim(),
      user_id: props.user?.id,
      selection: prefillSel.value || null,
    })
    newComment.value = ''
    prefillSel.value = null
    emit('refresh')
  } catch { /* offline */ }
  composing.value = false
}

async function addReply(parentId: number) {
  if (!replyText.value.trim()) return
  try {
    await axios.post(`/api/collaboration/documents/${props.docId}/comments`, {
      content: replyText.value.trim(),
      user_id: props.user?.id,
      parent_id: parentId,
    })
    replyText.value = ''
    replyTo.value = null
    emit('refresh')
  } catch { /* offline */ }
}

async function resolveComment(comment: CollabComment) {
  try {
    await axios.put(`/api/collaboration/documents/${props.docId}/comments/${comment.id}/resolve`, {
      user_id: props.user?.id,
    })
    emit('refresh')
  } catch { /* offline */ }
}

async function unresolveComment(comment: CollabComment) {
  try {
    await axios.put(`/api/collaboration/documents/${props.docId}/comments/${comment.id}/unresolve`, {
      user_id: props.user?.id,
    })
    emit('refresh')
  } catch { /* offline */ }
}

async function deleteComment(comment: CollabComment) {
  if (!confirm('删除这条评论？')) return
  try {
    await axios.delete(`/api/collaboration/documents/${props.docId}/comments/${comment.id}`)
    emit('refresh')
  } catch { /* offline */ }
}

function formatDate(d: string): string {
  try { return new Date(d).toLocaleString('zh-CN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) }
  catch { return d }
}

function renderContent(content: string): string {
  try {
    return marked.parse(content, { breaks: true }) as string
  } catch {
    return content.replace(/\n/g, '<br>')
  }
}

const resolvedCount = computed(() => props.comments.filter(c => c.resolved).length)
const displayedComments = computed(() => {
  if (showResolved.value) return props.comments
  return props.comments.filter(c => !c.resolved || c.id === replyTo.value)
})
</script>

<template>
  <div class="flex flex-col h-full">
    <!-- Comment Input -->
    <div class="mb-3">
      <textarea
        v-model="newComment"
        placeholder="添加文档评论... (支持粘贴图片)"
        rows="2"
        class="w-full rounded-lg border border-divider bg-canvas px-3 py-2 text-xs text-body placeholder:text-hint/50 outline-none focus:border-primary-500/50 focus:ring-1 focus:ring-primary-500/10 resize-none transition-all"
        @paste="(e: ClipboardEvent) => handlePaste(e, 'comment')"
      />
      <div class="flex items-center justify-between mt-2">
        <span class="text-[10px] text-hint">支持粘贴图片 (Ctrl+V)</span>
        <button
          class="rounded-lg bg-primary-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-primary-700 transition-colors disabled:opacity-50"
          :disabled="!newComment.trim() || composing"
          @click="addComment"
        >
          {{ composing ? '发布中...' : '发布评论' }}
        </button>
      </div>
    </div>

    <!-- Resolved toggle -->
    <div v-if="resolvedCount > 0" class="mb-3 flex items-center gap-2">
      <button
        class="text-[11px] text-hint hover:text-body transition-colors flex items-center gap-1"
        @click="showResolved = !showResolved"
      >
        <CheckCircle2 class="h-3 w-3" :class="showResolved ? 'text-emerald-500' : ''" />
        {{ showResolved ? '隐藏' : '显示' }} 已解决 ({{ resolvedCount }})
      </button>
    </div>

    <!-- Comments List -->
    <div v-if="displayedComments.length === 0" class="flex-1 flex flex-col items-center justify-center text-center">
      <MessageSquare class="h-6 w-6 text-hint/30 mb-2" />
      <p class="text-xs text-hint">暂无评论</p>
    </div>

    <div v-else class="flex-1 space-y-3 overflow-y-auto">
      <div
        v-for="comment in displayedComments"
        :key="comment.id"
        class="rounded-lg border p-3 text-xs cursor-pointer hover:border-primary-300 dark:hover:border-primary-700 transition-colors"
        :class="comment.resolved ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-900/10' : 'border-divider bg-canvas'"
        @click="emit('commentClick', comment.id)"
      >
        <!-- Parent Comment -->
        <div class="flex items-start gap-2">
          <span
            class="flex-shrink-0 h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-semibold text-white"
            :style="{ backgroundColor: comment.user?.avatar_color || '#999' }"
          >
            {{ comment.user?.nickname?.[0] || '?' }}
          </span>
          <div class="flex-1 min-w-0">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <span class="font-medium text-title">{{ comment.user?.nickname || '匿名' }}</span>
                <span class="text-[10px] text-hint">{{ formatDate(comment.createdAt) }}</span>
                <span v-if="comment.resolved" class="text-[10px] text-emerald-600 font-medium">✓ 已解决</span>
              </div>
              <div class="flex items-center gap-1">
                <button
                  v-if="comment.resolved"
                  class="rounded p-0.5 text-hint hover:text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-colors"
                  @click="unresolveComment(comment)"
                  title="重新打开"
                >
                  <XCircle class="h-3 w-3" />
                </button>
                <button
                  v-if="!comment.resolved"
                  class="rounded p-0.5 text-hint hover:text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-colors"
                  @click="resolveComment(comment)"
                  title="标记已解决"
                >
                  <CheckCircle2 class="h-3 w-3" />
                </button>
                <button
                  class="rounded p-0.5 text-hint hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                  @click="deleteComment(comment)"
                  title="删除"
                >
                  <Trash2 class="h-3 w-3" />
                </button>
              </div>
            </div>
            <div class="mt-1 text-body leading-relaxed comment-content" v-html="renderContent(comment.content)" />

            <!-- Replies -->
            <div v-if="comment.replies?.length" class="mt-2 pl-3 border-l-2 border-divider space-y-2">
              <div v-for="reply in comment.replies" :key="reply.id" class="flex items-start gap-2">
                <span
                  class="flex-shrink-0 h-5 w-5 rounded-full flex items-center justify-center text-[9px] font-semibold text-white"
                  :style="{ backgroundColor: reply.user?.avatar_color || '#999' }"
                >
                  {{ reply.user?.nickname?.[0] || '?' }}
                </span>
                <div class="flex-1 min-w-0">
                  <div class="flex items-center gap-1.5">
                    <span class="font-medium text-title text-[11px]">{{ reply.user?.nickname || '匿名' }}</span>
                    <span class="text-[10px] text-hint">{{ formatDate(reply.createdAt) }}</span>
                  </div>
                  <div class="text-[11px] text-body leading-relaxed comment-content" v-html="renderContent(reply.content)" />
                </div>
              </div>
            </div>

            <!-- Reply Input -->
            <div v-if="replyTo === comment.id" class="mt-2">
              <textarea
                v-model="replyText"
                placeholder="输入回复... (支持粘贴图片)"
                rows="2"
                class="w-full rounded-md border border-divider bg-card px-2 py-1.5 text-[11px] text-body outline-none focus:border-primary-500/50 resize-none"
                @paste="(e: ClipboardEvent) => handlePaste(e, 'reply')"
              />
              <div class="flex items-center justify-end gap-1 mt-1">
                <button class="rounded px-2 py-0.5 text-[10px] text-hint hover:text-body" @click="replyTo = null">取消</button>
                <button
                  class="rounded bg-primary-600 px-2 py-0.5 text-[10px] font-medium text-white hover:bg-primary-700 disabled:opacity-50"
                  :disabled="!replyText.trim()"
                  @click="addReply(comment.id)"
                >回复</button>
              </div>
            </div>
            <button
              v-if="replyTo !== comment.id && !comment.resolved"
              class="mt-2 inline-flex items-center gap-1 text-[10px] text-hint hover:text-primary-600 transition-colors"
              @click="replyTo = comment.id; replyText = ''"
            >
              <Reply class="h-3 w-3" />
              回复
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.comment-content :deep(img) {
  max-width: 100%;
  border-radius: 6px;
  margin: 4px 0;
}
.comment-content :deep(p) {
  margin: 0;
}
</style>
