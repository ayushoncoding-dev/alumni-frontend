import React from "react"

const Input = React.forwardRef(({ className = "", icon, ...props }, ref) => {
  const pl = icon ? "pl-14" : "pl-4"
  return (
    <div className={`relative w-full ${className}`}>
      {icon && (
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
          {icon}
        </div>
      )}
      <input
        ref={ref}
        {...props}
        className={`w-full rounded-full border border-input bg-white py-3 ${pl} pr-4 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 shadow-sm transition`}
      />
    </div>
  )
})
Input.displayName = "Input"

export { Input }
