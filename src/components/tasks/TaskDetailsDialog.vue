<script setup>
import { computed, ref } from 'vue'
import { request } from '../../api.js'
import { formatDuration } from './formatDuration.js'

const emit = defineEmits(['updated', 'loading'])
const detailsDialog = ref(null)
const selectedTask = ref(null)
const detailsError = ref('')
const detailsBusy = ref(false)
const descriptionDraft = ref('')
const tagDraft = ref('')
const savingDetails = ref(false)
const saveError = ref('')
const saveStatus = ref('')
const pendingDescription = computed(() => descriptionDraft.value.trim() || null)
const pendingChanges = computed(() => {
  const task = selectedTask.value
  if (!task) return {}

  const changes = {}
  const tag = tagDraft.value.trim() || null
  if (tag !== (task.tag || null)) changes.tag = tag
  if (!task.completed && pendingDescription.value !== (task.description || null)) {
    changes.description = pendingDescription.value
  }
  return changes
})
const hasChanges = computed(() => Object.keys(pendingChanges.value).length > 0)

async function viewTask(task) {
  if (detailsBusy.value) return
  selectedTask.value = task
  detailsError.value = ''
  saveError.value = ''
  saveStatus.value = ''
  detailsBusy.value = true
  emit('loading', true)
  if (!detailsDialog.value.open) detailsDialog.value.showModal()
  try {
    const result = await request('/tasks/' + task.id)
    selectedTask.value = result.data
    descriptionDraft.value = result.data.description ?? ''
    tagDraft.value = result.data.tag ?? ''
  } catch (failure) {
    detailsError.value = failure.message
  } finally {
    detailsBusy.value = false
    emit('loading', false)
  }
}

async function saveDetails() {
  if (savingDetails.value || !hasChanges.value) return

  savingDetails.value = true
  saveError.value = ''
  saveStatus.value = ''
  const id = selectedTask.value.id

  try {
    const result = await request('/tasks/' + id, {
      method: 'PATCH',
      body: pendingChanges.value,
    })
    selectedTask.value = result.data
    descriptionDraft.value = result.data.description ?? ''
    tagDraft.value = result.data.tag ?? ''
    emit('updated', result.data)
    saveStatus.value = '已儲存變更。'
  } catch (failure) {
    saveError.value = failure.message
  } finally {
    savingDetails.value = false
  }
}

defineExpose({ open: viewTask })
</script>

<template>
  <dialog ref="detailsDialog" class="card task-details" aria-labelledby="details-title" @cancel="savingDetails && $event.preventDefault()">
    <h2 id="details-title">{{ selectedTask?.title }}</h2>
    <p v-if="detailsBusy" class="muted" role="status">載入中…</p>
    <template v-else-if="detailsError">
      <p class="error" role="alert">{{ detailsError }}</p>
      <button class="secondary" @click="viewTask(selectedTask)">重新載入</button>
    </template>
    <template v-else-if="selectedTask">
      <form id="edit-task-details" @submit.prevent="saveDetails" @input="saveStatus = ''; saveError = ''">
        <label>標籤（選填）
          <input v-model="tagDraft" maxlength="255" :disabled="savingDetails">
        </label>
        <template v-if="!selectedTask.completed">
          <label class="description-label" for="details-description">描述（選填）</label>
          <textarea id="details-description" v-model="descriptionDraft" rows="4" maxlength="255"
            placeholder="輸入描述" :disabled="savingDetails"></textarea>
        </template>
        <p v-if="saveError" class="error" role="alert">{{ saveError }}</p>
        <p v-if="saveStatus" class="notice" role="status">{{ saveStatus }}</p>
      </form>
      <dl>
        <template v-if="selectedTask.completed">
          <dt>描述</dt>
          <dd class="task-description">{{ selectedTask.description || '未填寫' }}</dd>
        </template>
        <dt>完成耗時</dt>
        <dd v-if="!selectedTask.completed">尚未完成</dd>
        <dd v-else-if="selectedTask.completion_duration_seconds == null">無完成時間紀錄</dd>
        <dd v-else>{{ formatDuration(selectedTask.completion_duration_seconds) }}</dd>
      </dl>
    </template>
    <form method="dialog" class="task-actions">
      <button class="secondary" :disabled="savingDetails" autofocus>關閉</button>
      <button v-if="selectedTask && !detailsBusy && !detailsError" type="submit" form="edit-task-details"
        :disabled="savingDetails || !hasChanges">{{ savingDetails ? '儲存中…' : '儲存' }}</button>
    </form>
  </dialog>
</template>

<style scoped>
.task-details { width: min(100% - 2rem, 30rem); padding: 1.25rem; color: inherit; overflow-wrap: anywhere; }
.task-details::backdrop { background: rgb(23 46 41 / 45%); }
.task-details h2 { margin-top: 0; }
.task-details dt { font-weight: 650; }
.task-details dd { margin: .35rem 0 1rem; }
.description-label { margin-top: .85rem; }
.task-description { white-space: pre-wrap; }
</style>
