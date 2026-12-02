'use client'

import {
  Dialog,
  DialogPanel,
  DialogTitle,
  Transition,
  TransitionChild,
} from '@headlessui/react'
import type { FC, ReactNode } from 'react'
import { Fragment } from 'react'

import { cx } from './cx'

type DrawerProps = {
  open: boolean
  onClose: () => void
  title?: ReactNode
  children: ReactNode
  'aria-label'?: string
}

const Drawer: FC<DrawerProps> = ({
  open,
  onClose,
  title,
  children,
  'aria-label': ariaLabel,
}) => (
  <Transition show={open} as={Fragment}>
    <Dialog className="relative z-50" onClose={onClose} aria-label={ariaLabel}>
      <TransitionChild
        as={Fragment}
        enter="ease-out duration-200"
        enterFrom="opacity-0"
        enterTo="opacity-100"
        leave="ease-in duration-150"
        leaveFrom="opacity-100"
        leaveTo="opacity-0"
      >
        <div className="fixed inset-0 bg-black/50" aria-hidden="true" />
      </TransitionChild>

      <div className="fixed inset-0 flex justify-start">
        <TransitionChild
          as={Fragment}
          enter="ease-out duration-200"
          enterFrom="-translate-x-full"
          enterTo="translate-x-0"
          leave="ease-in duration-150"
          leaveFrom="translate-x-0"
          leaveTo="-translate-x-full"
        >
          <DialogPanel
            className={cx(
              'flex h-full w-[min(320px,88vw)] flex-col border-r border-[#2c3038]',
              'bg-[#12141a] text-[#f2f3f5] shadow-xl outline-none',
            )}
            data-testid="app-drawer"
          >
            {title ? (
              <DialogTitle className="border-b border-[#2c3038] px-4 py-3 text-sm font-semibold">
                {title}
              </DialogTitle>
            ) : null}
            <div className="min-h-0 flex-1 overflow-y-auto p-2">{children}</div>
          </DialogPanel>
        </TransitionChild>
      </div>
    </Dialog>
  </Transition>
)

export { Drawer }
export type { DrawerProps }
