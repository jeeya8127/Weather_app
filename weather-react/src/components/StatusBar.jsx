export default function StatusBar({ message, type }) {
  if (!message) return null
  const cls = 'status' + (type === 'error' ? ' error' : '')
  return <section className={cls} aria-live="polite">{message}</section>
}


