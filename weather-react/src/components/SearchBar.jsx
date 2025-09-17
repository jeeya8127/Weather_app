import { useState } from 'react'

export default function SearchBar({ onSearch, onGeo }) {
  const [value, setValue] = useState('')
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onSearch?.(value)
      }}
      className="search"
    >
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Search city (e.g., London)"
        aria-label="City name"
        autoComplete="off"
      />
      <button type="submit" aria-label="Search">Search</button>
      <button type="button" onClick={onGeo} aria-label="Use my location">Use my location</button>
    </form>
  )
}


