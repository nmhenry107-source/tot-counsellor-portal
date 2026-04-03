import React from 'react'

const variants = {
  green: 'badge-green',
  amber: 'badge-amber',
  red: 'badge-red',
  blue: 'badge-blue',
  gray: 'badge-gray',
}

export default function Badge({ children, variant = 'gray' }) {
  return <span className={variants[variant] || 'badge-gray'}>{children}</span>
}

export function urgencyBadge(urgency) {
  const map = { high: 'red', medium: 'amber', low: 'green' }
  return <Badge variant={map[urgency] || 'gray'}>{urgency}</Badge>
}

export function statusBadge(status) {
  const map = {
    pending: 'amber',
    active: 'green',
    at_review: 'blue',
    closed: 'gray',
    paid: 'green',
    inactive: 'gray',
  }
  const labels = {
    pending: 'Pending',
    active: 'Active',
    at_review: 'At Review',
    closed: 'Closed',
    paid: 'Paid',
    inactive: 'Inactive',
  }
  return <Badge variant={map[status] || 'gray'}>{labels[status] || status}</Badge>
}
