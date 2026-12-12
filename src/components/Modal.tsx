import {Dialog, DialogBackdrop, DialogPanel} from '@headlessui/react'
import React from 'react'
import {LiquidGlass} from "@/components/glass/LiquidGlass";

export default function Modal({ open, onClose, children }:
{
  open: boolean
  onClose?: () => void
  children: React.ReactNode
}) {
  return (
    <Dialog open={open} className="relative z-[60]" onClose={onClose || (() => {})}>
      <DialogBackdrop
        transition
        className="fixed inset-0 bg-ink/20 backdrop-blur-[2px] transition duration-300 data-closed:opacity-0 dark:bg-black/40"
      />
      <div className="fixed inset-0 overflow-y-auto">
        <div className="flex min-h-full items-center justify-center p-4">
          <DialogPanel
            transition
            as={LiquidGlass}
            self
            variant="frosted"
            radius={36}
            className="w-full max-w-sm p-6 text-left transition duration-500 ease-spring data-closed:scale-90 data-closed:opacity-0 sm:p-8"
          >
            {children}
          </DialogPanel>
        </div>
      </div>
    </Dialog>
  )
}
