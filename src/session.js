import { ref } from 'vue'

const key = 'east-desk.token'
export const token = ref(sessionStorage.getItem(key))

export function setToken(value) {
  if (value) {
    sessionStorage.setItem(key, value)
  } else {
    sessionStorage.removeItem(key)
  }
  token.value = value
}
