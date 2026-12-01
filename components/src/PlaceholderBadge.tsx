import type { FC } from 'react'

type PlaceholderBadgeProps = {
  label?: string
}

const PlaceholderBadge: FC<PlaceholderBadgeProps> = ({
  label = '@atoms/components',
}) => (
  <span
    style={{
      display: 'inline-block',
      padding: '4px 10px',
      borderRadius: 6,
      background: '#e8eef5',
      color: '#1a2b3c',
      fontSize: 13,
      fontFamily: 'ui-sans-serif, system-ui, sans-serif',
    }}
  >
    {label}
  </span>
)

export { PlaceholderBadge }
export type { PlaceholderBadgeProps }
