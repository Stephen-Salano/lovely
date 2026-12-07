const storageKey = 'lovely:name'

/** The name a guest signs wishes and photos with, remembered on this device. */
export function useSenderName(fallback: () => string) {
  const name = useState('sender-name', () => '')

  onMounted(() => {
    if (!name.value)
      name.value = localStorage.getItem(storageKey) || fallback()
  })

  watch(name, (value) => {
    if (import.meta.client && value.trim())
      localStorage.setItem(storageKey, value.trim())
  })

  return name
}
