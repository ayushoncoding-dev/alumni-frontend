import React from "react"

const Select = React.forwardRef(({ className = "", icon, children, ...props }, ref) => {
  const pl = icon ? "pl-14" : "pl-4"
  return (
    <div className={`relative w-full ${className}`}>
      {icon && (
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
          {icon}
        </div>
      )}
      <select
        ref={ref}
        {...props}
        className={`w-full appearance-none rounded-full border border-input bg-white py-3 ${pl} pr-10 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 shadow-sm transition`}
      >
        {children}
      </select>
      <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 9l-7 7-7-7" />
        </svg>
      </div>
    </div>
  )
})
Select.displayName = "Select"

export { Select }
