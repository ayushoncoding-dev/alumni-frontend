import React, { createContext, useContext, useState } from "react"

const TabsContext = createContext()

function Tabs({ children, defaultValue, value: controlledValue, onValueChange }) {
  const [value, setValue] = useState(defaultValue || null)
  const active = controlledValue !== undefined ? controlledValue : value
  const setActive = (v) => {
    if (onValueChange) onValueChange(v)
    else setValue(v)
  }
  return (
    <TabsContext.Provider value={{ value: active, setValue: setActive }}>
      {children}
    </TabsContext.Provider>
  )
}

function TabsList({ children, className = "" }) {
  return <div className={`inline-flex gap-2 rounded-full bg-muted p-1.5 ${className}`}>{children}</div>
}

function TabsTrigger({ value, children, className = "" }) {
  const ctx = useContext(TabsContext)
  const active = ctx?.value === value
  return (
    <button
      type="button"
      onClick={() => ctx?.setValue(value)}
      className={`px-4 py-2 rounded-full text-sm font-medium transition ${active ? "bg-white shadow-md text-slate-900" : "text-slate-500"} ${className}`}>
      {children}
    </button>
  )
}

export { Tabs, TabsList, TabsTrigger }
