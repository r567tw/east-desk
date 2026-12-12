<script setup>
import { ref } from 'vue'

const props = defineProps({
  busy: Boolean,
  createTask: { type: Function, required: true },
})

const title = ref('')
const description = ref('')
const tag = ref('')
const advanced = ref(false)

async function submit() {
  const value = title.value.trim()
  if (!value || props.busy) return

  const created = await props.createTask({
    title: value,
    description: description.value.trim() || null,
    tag: tag.value.trim() || null,
  })
  if (!created) return

  title.value = ''
  description.value = ''
  tag.value = ''
  advanced.value = false
}
</script>

<template>
  <form class="card add-form" @submit.prevent="submit">
    <label for="task-title">新增待辦</label>
    <div class="add-row">
      <input id="task-title" v-model="title" maxlength="255" placeholder="輸入待辦事項" required :disabled="busy">
      <button :disabled="busy || !title.trim()">新增</button>
    </div>
    <button class="advanced-toggle" type="button" :aria-expanded="advanced" aria-controls="task-advanced" @click="advanced = !advanced">
      <span aria-hidden="true">{{ advanced ? '−' : '+' }}</span> 進階設定
    </button>
    <div v-show="advanced" id="task-advanced">
      <label>標籤（選填）
        <input v-model="tag" maxlength="255" :disabled="busy">
      </label>
      <label for="task-description">描述（選填）</label>
      <textarea id="task-description" v-model="description" rows="3" maxlength="255" :disabled="busy"></textarea>
    </div>
  </form>
</template>

<style scoped>
.add-form { padding: 1rem; }
.add-row { display: flex; gap: .65rem; margin-top: .55rem; }
#task-advanced label + label { margin-top: .85rem; }
.advanced-toggle { display: inline-flex; align-items: center; gap: .35rem; margin-top: .4rem; padding-inline: 0; color: #235c47; background: transparent; }
</style>
