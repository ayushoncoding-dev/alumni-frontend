import React from 'react'
import { Input } from './ui/input'

const SearchBar = ({ value, onChange, onSubmit, placeholder = 'Search by job title, keyword...' }) => {
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit && onSubmit(); }} className="w-full">
      <Input value={value} onChange={(e) => onChange && onChange(e.target.value)} placeholder={placeholder} />
    </form>
  )
}

export default SearchBar
