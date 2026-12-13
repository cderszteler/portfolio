import {Dialog, DialogBackdrop, DialogPanel} from '@headlessui/react'
import React from 'react'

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
        className="fixed inset-0 bg-[#17352a]/25 backdrop-blur-[3px] transition duration-300 data-closed:opacity-0 dark:bg-black/45"
      />
      <div className="fixed inset-0 overflow-y-auto">
        <div className="flex min-h-full items-center justify-center p-4">
          <DialogPanel
            transition
            className="card w-full max-w-sm p-6 text-left transition duration-500 ease-spring data-closed:scale-90 data-closed:opacity-0 sm:p-8"
          >
            {children}
          </DialogPanel>
        </div>
      </div>
    </Dialog>
  )
}
