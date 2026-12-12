<script setup>
import { computed, onMounted, ref } from 'vue'
import { request } from '../api.js'
import TaskCreateForm from '../components/tasks/TaskCreateForm.vue'
import TaskDetailsDialog from '../components/tasks/TaskDetailsDialog.vue'
import TaskFilters from '../components/tasks/TaskFilters.vue'
import TaskList from '../components/tasks/TaskList.vue'

const details = ref(null)
const detailsBusy = ref(false)
const tasks = ref([])
const pagination = ref(null)
const busy = ref(false)
const listError = ref('')
const actionError = ref('')
const status = ref('')
const taskFilters = [
  { value: '', label: '全部', empty: '目前沒有待辦。' },
  { value: '0', label: '未完成', empty: '目前沒有未完成的待辦。' },
  { value: '1', label: '已完成', empty: '目前沒有已完成的待辦。' },
]
const taskFilterKey = 'east-desk.task-filter'
const activeFilter = ref(taskFilters[0])
const activeTag = ref(null)
const tags = ref([])
const availableTags = computed(() => {
  const selected = activeTag.value
  return selected && !tags.value.includes(selected) ? [...tags.value, selected] : tags.value
})
const page = computed(() => pagination.value?.current_page ?? 1)

try {
  const savedFilter = localStorage.getItem(taskFilterKey)
  activeFilter.value = taskFilters.find((filter) => filter.value === savedFilter) ?? taskFilters[0]
} catch {
  // Storage can be unavailable in some browser contexts.
}

async function loadPage(number = 1) {
  listError.value = ''
  try {
    const query = new URLSearchParams({ page: number })
    if (activeFilter.value.value !== '') query.set('completed', activeFilter.value.value)
    if (activeTag.value !== null) query.set('tag', activeTag.value)
    const result = await request('/tasks?' + query)
    tasks.value = result.data
    pagination.value = result.meta
    tags.value = result.meta.tags ?? []
  } catch (failure) {
    listError.value = failure.message
  }
}

async function showPage(number) {
  busy.value = true
  actionError.value = ''
  status.value = ''
  try {
    await loadPage(number)
  } finally {
    busy.value = false
  }
}

function selectFilter(filter) {
  if (busy.value || activeFilter.value.value === filter.value) return
  activeFilter.value = filter
  try {
    localStorage.setItem(taskFilterKey, filter.value)
  } catch {
    // The selected filter still applies to the current page.
  }
  return resetList()
}

function resetList() {
  tasks.value = []
  pagination.value = null
  return showPage(1)
}

async function changeTask(save, success) {
  busy.value = true
  actionError.value = ''
  status.value = ''
  try {
    await save()
    status.value = success
    return true
  } catch (failure) {
    actionError.value = failure.message
    return false
  } finally {
    busy.value = false
  }
}

function addTask(attributes) {
  return changeTask(async () => {
    await request('/tasks', { method: 'POST', body: attributes })
    await loadPage(1)
  }, '已新增待辦。')
}

function completeTask(task) {
  return changeTask(async () => {
    const result = await request('/tasks/' + task.id, {
      method: 'PATCH',
      body: { completed: true },
    })
    if (activeFilter.value.value === '0') {
      const targetPage = tasks.value.length === 1 ? Math.max(1, page.value - 1) : page.value
      await loadPage(targetPage)
    } else {
      updateTaskInList(result.data)
    }
  }, '已完成待辦。')
}

async function refreshEditedTask(task) {
  const previous = tasks.value.find((item) => item.id === task.id)
  if (previous?.tag === task.tag) {
    updateTaskInList(task)
    return
  }

  const leavesFilter = activeTag.value !== null && activeTag.value !== (task.tag ?? '')
  const targetPage = leavesFilter && tasks.value.length === 1 ? Math.max(1, page.value - 1) : page.value
  await showPage(targetPage)
}

function updateTaskInList(task) {
  tasks.value = tasks.value.map((item) => item.id === task.id ? task : item)
}

onMounted(() => showPage(1))
</script>

<template>
  <section>
    <div class="page-heading">
      <div class="task-heading">
        <h1>我的待辦</h1>
        <p v-if="pagination" class="muted">共 {{ pagination.total }} 筆</p>
      </div>
      <div class="filter-controls">
        <TaskFilters :options="taskFilters" :selected="activeFilter.value" :busy="busy" @select="selectFilter" />
        <label>標籤
          <select v-model="activeTag" :disabled="busy" @change="resetList">
            <option :value="null">所有標籤</option>
            <option value="">無標籤</option>
            <option v-for="tag in availableTags" :key="tag" :value="tag">{{ tag }}</option>
          </select>
        </label>
      </div>
    </div>

    <TaskCreateForm :busy="busy" :create-task="addTask" />

    <p v-if="actionError" class="error" role="alert">{{ actionError }}</p>
    <p v-if="status" class="notice" role="status">{{ status }}</p>

    <TaskList
      :tasks="tasks"
      :pagination="pagination"
      :busy="busy"
      :details-busy="detailsBusy"
      :list-error="listError"
      :empty-message="activeTag === null ? activeFilter.empty : '沒有符合此標籤與狀態的待辦。'"
      @page="showPage"
      @view="details.open($event)"
      @complete="completeTask"
    />
    <TaskDetailsDialog ref="details" @updated="refreshEditedTask" @loading="detailsBusy = $event" />
  </section>
</template>

<style scoped>
.page-heading { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: .75rem 1rem; margin-bottom: 1.4rem; }
.page-heading p { margin: 0; }
.task-heading { display: flex; align-items: baseline; flex-wrap: wrap; gap: .25rem .75rem; }
.filter-controls { display: flex; flex-wrap: wrap; align-items: center; gap: .5rem .75rem; }
.filter-controls label { display: flex; align-items: center; gap: .4rem; font-size: .875rem; }
.filter-controls select { max-width: min(12rem, 60vw); padding: .5rem; border: 1px solid #a9b8ae; border-radius: .55rem; color: inherit; background: white; font: inherit; }
</style>
