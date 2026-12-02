'use client'

import { Tab, TabGroup, TabList, TabPanel, TabPanels } from '@headlessui/react'
import type { FC, ReactNode } from 'react'

import { cx } from './cx'

type TabItem = {
  id: string
  label: ReactNode
  panel: ReactNode
  tabTestId?: string
  panelTestId?: string
}

type TabsProps = {
  items: TabItem[]
  value: string
  onChange: (id: string) => void
  'aria-label'?: string
  className?: string
  listClassName?: string
  panelsClassName?: string
}

const Tabs: FC<TabsProps> = ({
  items,
  value,
  onChange,
  'aria-label': ariaLabel,
  className,
  listClassName,
  panelsClassName,
}) => {
  const selectedIndex = Math.max(
    0,
    items.findIndex((item) => item.id === value),
  )

  return (
    <TabGroup
      selectedIndex={selectedIndex}
      onChange={(index) => {
        const next = items[index]
        if (next) {
          onChange(next.id)
        }
      }}
      className={cx('flex min-h-0 min-w-0 flex-col', className)}
    >
      <TabList
        aria-label={ariaLabel}
        className={cx(
          'flex items-center gap-1 border-b border-[#2a2e38] bg-[#12141a] px-2.5 py-2',
          listClassName,
        )}
      >
        {items.map((item) => (
          <Tab
            key={item.id}
            data-testid={item.tabTestId}
            className={({ selected }) =>
              cx(
                'm-0 appearance-none cursor-pointer rounded-lg border px-3 py-1.5 [font:inherit]',
                selected
                  ? 'border-[#2a2e38] bg-[#1a1d26] text-[#eceef2] shadow-[inset_0_-1px_0_#7c93ff]'
                  : 'border-transparent bg-transparent text-[#8b909c] hover:bg-[#1a1d26] hover:text-[#eceef2]',
              )
            }
          >
            {item.label}
          </Tab>
        ))}
      </TabList>

      <TabPanels className={cx('relative min-h-0 flex-1', panelsClassName)}>
        {items.map((item) => (
          <TabPanel
            key={item.id}
            unmount={false}
            data-testid={item.panelTestId}
            className="absolute inset-0 [&[hidden]]:!block [&[hidden]]:invisible [&[hidden]]:pointer-events-none"
          >
            {item.panel}
          </TabPanel>
        ))}
      </TabPanels>
    </TabGroup>
  )
}

export { Tabs }
export type { TabItem, TabsProps }
