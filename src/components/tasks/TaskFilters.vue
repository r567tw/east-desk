<script setup>
defineProps({
  options: { type: Array, required: true },
  selected: { type: String, required: true },
  busy: Boolean,
})
defineEmits(['select'])
</script>

<template>
  <div class="task-filters" role="group" aria-label="待辦篩選">
    <button v-for="filter in options" :key="filter.value" class="task-filter" type="button"
      :aria-pressed="selected === filter.value" :disabled="busy" @click="$emit('select', filter)">
      {{ filter.label }}
    </button>
  </div>
</template>

<style scoped>
.task-filters { display: inline-flex; gap: .125rem; padding: .2rem; border: 1px solid #cee0d2; border-radius: .7rem; background: #f0f6f0; }
.task-filter { min-height: 2.25rem; padding: .35rem .65rem; color: #1c4c3a; background: transparent; font-size: .875rem; }
.task-filter[aria-pressed="true"] { color: #fff; background: #235c47; }
</style>
