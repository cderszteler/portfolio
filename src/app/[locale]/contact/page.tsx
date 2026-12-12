'use client'

import {SimpleLayout} from "@/components/SimpleLayout";
import {LiquidGlass} from "@/components/glass/LiquidGlass";
import {GitHubIcon, LinkedInIcon} from "@/components/SocialIcons";
import {ArrowRightIcon, EnvelopeIcon} from "@heroicons/react/24/outline";
import Link from "next/link";
import React, {useState} from "react";
import {useTranslation} from "react-i18next";
import {Button} from "@/components/Button";
import {Input, Label, Textarea} from "@/components/Input";
import {useBeforeUnload} from "@/lib/useBeforeUnload";
import {emailFormat, messageFormat, nameFormat, validForm} from "@/lib/mail";
import {CenteredLoading} from "@/components/Loading";
import clsx from "clsx";
import Modal from "@/components/Modal";
import {CheckIcon, XMarkIcon} from "@heroicons/react/24/outline";
import {DialogTitle} from "@headlessui/react";

type State = 'invalid' | 'submitting' | 'failed' | 'ok'

export default function Contact() {
  const { t } = useTranslation()
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [state, setState] = useState<State | undefined>()
  const [modalOpen, setModalOpen] = useState<Extract<State, 'failed' | 'ok'> | undefined>()

  useBeforeUnload(
    !!(firstName.trim() || lastName.trim() || email.trim() || message.trim()),
    t('error.leaving')
  )

  const submit = async () => {
    if (state && state !== 'invalid') {
      return
    } else if (!validForm(firstName, lastName, email, message)) {
      setState('invalid')
      return
    }
    setState('submitting')

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({firstName, lastName, email, message})
      })
      if (!response.ok) {
        throw new Error()
      }
      setFirstName('')
      setLastName('')
      setEmail('')
      setMessage('')
      setState('ok')
      setModalOpen('ok')
    } catch (error) {
      setState('failed')
      setModalOpen('failed')
    }
    setTimeout(() => setState(undefined), 1000)
  }

  return (
    <SimpleLayout>
      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-5 lg:grid-cols-5">
      <LiquidGlass as="aside" variant="frosted" radius={40} className="flex animate-rise flex-col p-8 sm:p-10 lg:col-span-2">
        <h1 className="text-5xl font-semibold leading-[0.98] tracking-[-0.04em] sm:text-6xl">{t('metadata.title')}</h1>
        <p className="mt-5 text-lg leading-relaxed text-ink/70 dark:text-white/70">{t('metadata.description')}</p>
        <div className="mt-auto pt-12">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink/50 dark:text-white/50">{t('direct')}</p>
          <Link href="mailto:contact@derszteler.de" className="group mt-3 flex items-center gap-3 text-lg font-semibold">
            <EnvelopeIcon className="h-5 w-5"/>
            contact@derszteler.de
            <ArrowRightIcon className="h-4 w-4 stroke-2 opacity-50 transition duration-500 ease-spring group-hover:translate-x-1 group-hover:opacity-100"/>
          </Link>
          <p className="mt-8 text-xs font-semibold uppercase tracking-[0.16em] text-ink/50 dark:text-white/50">{t('socials')}</p>
          <div className="mt-3 flex gap-2">
            <LiquidGlass as="a" href="https://github.com/cderszteler" target="_blank" rel="noreferrer" aria-label="GitHub" variant="regular" radius={999} interactive className="grid h-12 w-12 place-items-center transition-transform duration-500 ease-spring hover:scale-105">
              <GitHubIcon className="h-5 w-5 fill-current"/>
            </LiquidGlass>
            <LiquidGlass as="a" href="https://linkedin.com/in/cderszteler" target="_blank" rel="noreferrer" aria-label="LinkedIn" variant="regular" radius={999} interactive className="grid h-12 w-12 place-items-center transition-transform duration-500 ease-spring hover:scale-105">
              <LinkedInIcon className="h-5 w-5 fill-current"/>
            </LiquidGlass>
          </div>
        </div>
      </LiquidGlass>
      <LiquidGlass as="form" variant="frosted" radius={40} className="animate-rise p-8 [animation-delay:100ms] sm:p-10 lg:col-span-3">
        <div className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2">
          <div>
            <Label htmlFor="first-name">{t('form.firstName')}</Label>
            <div className="mt-2">
              <Input
                type="text"
                name="first-name"
                id="first-name"
                autoComplete="given-name"
                value={firstName}
                onChange={(event) => setFirstName(event.target.value)}
                displayInvalid={state === 'invalid'}
                error={t('error.firstName')}
                pattern={nameFormat}
                />
            </div>
          </div>
          <div>
            <Label htmlFor="last-name">{t('form.lastName')}</Label>
            <div className="mt-2">
              <Input
                type="text"
                name="last-name"
                id="last-name"
                autoComplete="family-name"
                value={lastName}
                onChange={(event) => setLastName(event.target.value)}
                displayInvalid={state === 'invalid'}
                error={t('error.lastName')}
                pattern={nameFormat}
                />
            </div>
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="email">{t('form.email')}</Label>
            <div className="mt-2">
              <Input
                type="email"
                name="email"
                id="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                displayInvalid={state === 'invalid'}
                error={t('error.email')}
                pattern={emailFormat}
                />
            </div>
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="message">{t('form.message')}</Label>
            <div className="mt-2">
              <Textarea
                name="message"
                id="message"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                displayInvalid={state === 'invalid'}
                error={t('error.message')}
                pattern={messageFormat}
                className="min-h-40 max-h-80 resize-y"
              />
            </div>
          </div>
        </div>
        <div className="mt-8">
          <Button
            variant="primary"
            size="lg"
            type="submit"
            onClick={(event) => {
              event.preventDefault()
              submit()
            }}
            className={clsx(
              "w-full flex items-center",
              state === 'submitting' ? "cursor-not-allowed" : "",
              state === 'failed' ? 'animate-shake [--g-rgb:220_38_38]' : '',
              state === 'ok' ? 'animate-up [--g-rgb:22_163_74]' : ''
            )}
            disabled={state && state !== 'invalid'}
          >
            {t('form.submit')}
            {state === 'submitting'
              ? <CenteredLoading className="w-4"/>
              : <ArrowRightIcon className="h-4 w-4 stroke-2"/>}
          </Button>
        </div>
      </LiquidGlass>
      </div>
      <OkModal open={modalOpen === 'ok'} onClose={() => setModalOpen(undefined)}/>
      <FailedModal open={modalOpen === 'failed'} onClose={() => setModalOpen(undefined)}/>
    </SimpleLayout>
  )
}

function OkModal({ open, onClose }: { open: boolean, onClose: () => void }) {
  const { t } = useTranslation()

  return (
    <Modal open={open} onClose={onClose}>
      <div>
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-500/15 ring-1 ring-green-500/30">
          <CheckIcon className="h-7 w-7 stroke-2 text-green-600 dark:text-green-400" aria-hidden="true"/>
        </div>
        <div className="mt-3 text-center sm:mt-5">
          <DialogTitle as="h3" className="text-xl font-semibold tracking-tight">
            {t('response.ok.title')}
          </DialogTitle>
          <div className="mt-2">
            <p className="leading-relaxed text-ink/70 dark:text-white/70">
              {t('response.ok.description')}
            </p>
          </div>
        </div>
      </div>
      <div className="mt-5 sm:mt-6">
        <button
          type="button"
          className="inline-flex h-12 w-full items-center justify-center rounded-full bg-ink text-[15px] font-semibold text-white transition hover:scale-[1.02] active:scale-95 dark:bg-white dark:text-ink"
          onClick={onClose}
        >
          {t('response.ok.button')}
        </button>
      </div>
    </Modal>
  )
}

function FailedModal({ open, onClose }: { open: boolean, onClose: () => void }) {
  const { t } = useTranslation()

  return (
    <Modal open={open} onClose={onClose}>
      <div>
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-500/15 ring-1 ring-red-500/30">
          <XMarkIcon className="h-7 w-7 stroke-2 text-red-600 dark:text-red-400" aria-hidden="true"/>
        </div>
        <div className="mt-3 text-center sm:mt-5">
          <DialogTitle as="h3" className="text-xl font-semibold tracking-tight">
            {t('response.failed.title')}
          </DialogTitle>
          <div className="mt-2">
            <p className="leading-relaxed text-ink/70 dark:text-white/70">
              {t('response.failed.description')}
            </p>
          </div>
        </div>
      </div>
      <div className="mt-5 sm:mt-6">
        <button
          type="button"
          className="inline-flex h-12 w-full items-center justify-center rounded-full bg-ink text-[15px] font-semibold text-white transition hover:scale-[1.02] active:scale-95 dark:bg-white dark:text-ink"
          onClick={onClose}
        >
          {t('response.failed.button')}
        </button>
      </div>
    </Modal>
  )
}