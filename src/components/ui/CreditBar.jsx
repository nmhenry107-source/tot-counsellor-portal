import React from 'react'

export default function CreditBar({ allocated, used, remaining }) {
  const pct = allocated > 0 ? Math.round((used / allocated) * 100) : 0
  const color = pct >= 80 ? 'bg-red-500' : pct >= 60 ? 'bg-amber-500' : 'bg-tot-green'

  return (
    <div>
      <div className="flex justify-between text-xs text-gray-500 mb-1.5">
        <span>{used} used</span>
        <span>{remaining} remaining of {allocated}</span>
      </div>
      <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${color}`}
          style={{ width: `${Math.min(pct, 100)}%` }}
        />
      </div>
      <div className="flex justify-between text-xs mt-1">
        <span className={`font-medium ${pct >= 80 ? 'text-red-500' : 'text-gray-500'}`}>
          {pct}% used
        </span>
        {pct >= 80 && (
          <span className="text-red-500 font-medium animate-pulse">⚠ Low credits</span>
        )}
      </div>
    </div>
  )
}
