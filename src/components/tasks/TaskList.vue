<script setup>
import { computed } from 'vue'
import { formatDuration } from './formatDuration.js'

const props = defineProps({
  tasks: { type: Array, required: true },
  pagination: Object,
  busy: Boolean,
  detailsBusy: Boolean,
  listError: String,
  emptyMessage: { type: String, required: true },
})
defineEmits(['page', 'view', 'complete'])

const page = computed(() => props.pagination?.current_page ?? 1)
</script>

<template>
  <div class="card task-list" :aria-busy="busy">
    <div v-if="listError" class="empty">
      <p class="error" role="alert">{{ listError }}</p>
      <button class="secondary" :disabled="busy" @click="$emit('page', page)">重新載入</button>
    </div>
    <p v-else-if="!pagination && busy" class="empty muted" role="status">載入中…</p>
    <p v-else-if="!tasks.length" class="empty muted">{{ emptyMessage }}</p>
    <ul v-else>
      <li v-for="task in tasks" :key="task.id">
        <div>
          <span :class="{ completed: task.completed }">{{ task.title }}</span>
          <span v-if="task.tag" class="task-tag">{{ task.tag }}</span>
          <span v-if="task.completed && task.completion_duration_seconds != null" class="task-duration">
            完成耗時 {{ formatDuration(task.completion_duration_seconds) }}
          </span>
        </div>
        <div class="task-actions">
          <button class="secondary" :disabled="busy || detailsBusy" :aria-label="'查看 ' + task.title" @click="$emit('view', task)">查看</button>
          <button v-if="!task.completed" class="secondary" :disabled="busy" :aria-label="'完成 ' + task.title" @click="$emit('complete', task)">完成</button>
        </div>
      </li>
    </ul>
    <nav v-if="pagination?.last_page > 1 && !listError" class="pagination" aria-label="待辦分頁">
      <button class="secondary" :disabled="busy || page <= 1" @click="$emit('page', page - 1)">上一頁</button>
      <span>{{ page }} / {{ pagination.last_page }}</span>
      <button class="secondary" :disabled="busy || page >= pagination.last_page" @click="$emit('page', page + 1)">下一頁</button>
    </nav>
  </div>
</template>

<style scoped>
.task-list { margin-top: 1rem; }
.task-list ul { list-style: none; margin: 0; padding: 0; }
.task-list li { display: flex; align-items: center; justify-content: space-between; gap: 1rem; min-height: 4.15rem; padding: .7rem 1rem; overflow-wrap: anywhere; }
.task-list li + li, .pagination { border-top: 1px solid #e3e9e1; }
.completed { color: #52675b; text-decoration: line-through; }
.task-tag { display: inline-block; max-width: 100%; margin-inline-start: .5rem; padding: .12rem .45rem; border-radius: .35rem; background: #e8f1e8; color: #345d49; font-size: .8rem; }
.task-duration { display: block; margin-top: .2rem; color: #66766d; font-size: .8125rem; }
.done { white-space: nowrap; color: #345d49; font-size: .875rem; }
.pagination { display: flex; align-items: center; justify-content: center; gap: 1rem; padding: .75rem; }
.empty { margin: 0; text-align: center; padding: 1.5rem 1rem; }
.empty p { margin-top: 0; }
</style>
