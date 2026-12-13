'use client'

import {sound} from './soundscape'
import React from 'react'

/** A visitor on the left edge of the projects section. */
export function Robin() {
  return (
    <svg aria-hidden="true" className="margin-robin" viewBox="0 0 220 260"
      onPointerEnter={event => {
        if (!event.currentTarget.hasAttribute('data-hop')) sound('bird')
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
        event.currentTarget.dataset.hop = ''
      }}
      onAnimationEnd={event => {
        if (event.animationName === 'hop') delete event.currentTarget.dataset.hop
      }}>
      <rect width="220" height="260" fill="transparent"/>
      <defs>
        <linearGradient id="robin-back" x2=".7" y2=".9">
          <stop stopColor="#e7bc87"/><stop offset=".4" stopColor="#a06c42"/><stop offset="1" stopColor="#493d40"/>
        </linearGradient>
        <radialGradient id="robin-front" cx=".68" cy=".4" r=".65">
          <stop stopColor="#ffbf54"/><stop offset=".61" stopColor="#e26c28"/><stop offset="1" stopColor="#ae4324"/>
        </radialGradient>
        <radialGradient id="robin-down" cx=".77" cy=".45" r=".77">
          <stop stopColor="#fffbe8"/><stop offset=".61" stopColor="#efd9bc"/><stop offset="1" stopColor="#998280"/>
        </radialGradient>
        <linearGradient id="sprout" x2=".25" y2="1">
          <stop stopColor="#d7df75"/><stop offset=".52" stopColor="#89a745"/><stop offset=".55" stopColor="#4f773e"/><stop offset="1" stopColor="#719553"/>
        </linearGradient>
        <path id="leaf-tip" fill="url(#sprout)" d="M0 0Q22-23 51-5Q15 19 0 0Z"/>
      </defs>
      <path fill="#6d4a37" d="M-8 167C40 155 67 160 109 158Q146 155 193 120Q168 145 136 158Q161 159 171 155Q147 163 117 163C75 172 40 161-8 183Z"/>
      <path d="M-5 171Q18 162 48 162L98 161Q123 161 147 149" stroke="#d7985e" fill="none" strokeWidth="3"/>
      <path d="M0 168Q16 143 9 113M30 169Q47 192 64 193M151 149L186 141" fill="none" stroke="#895533" strokeWidth="3"/>
      {[[11,137,-51,.94],[10,138,-121,.9],[34,173,74,1.14],[47,187,39,1.08],[52,189,3,.84],
        [159,145,-68,.71],[175,140,16,.77],[171,138,-24,.86],[123,162,22,.62]].map(([x,y,r,k]) =>
        <use key={r} href="#leaf-tip" transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`}/>
      )}
      <g className="perched">
        <path d="M84 128L89 158L96 160M88 158L83 161M108 133L113 157L121 158M113 157L109 160" stroke="#6f462d" strokeWidth="3" strokeLinecap="round" fill="none"/>
        <path className="tail" fill="#604538" d="M75 91Q38 131 8 144L27 142L13 152Q48 144 80 119Z"/>
        <path d="M54 111Q60 57 113 48Q151 54 153 100C153 148 84 160 54 111" fill="url(#robin-down)"/>
        <path d="M84 78Q127 33 146 71Q164 107 129 117L133 113Q112 119 88 96" fill="url(#robin-front)"/>
        <g className="robin-head">
          <path fill="url(#robin-back)" d="M57 94C75 54 92 24 127 32Q156 36 153 72L129 97Z"/>
          <path fill="url(#robin-front)" d="M99 71C119 57 116 32 143 41Q155 47 153 72Q156 96 131 105Q108 103 99 71Z"/>
          <path d="M147 58L169 64L149 68Z" fill="#34272b"/>
          <path d="M148 58L169 64L148 62Z" fill="#756259"/>
          <path d="M119 53Q127 45 135 52" stroke="#efd191" strokeWidth="2" fill="none"/>
          <g className="robin-eye">
            <circle cx="128" cy="57" r="6" fill="#221c22" stroke="#7b422c" strokeWidth="2"/>
            <circle cx="130" cy="55" r="2" fill="#fffdf4"/>
          </g>
        </g>
        <path d="M47 122C67 75 82 52 111 77C117 86 99 113 61 123L67 118Z" fill="url(#robin-back)"/>
        <path d="M51 116Q85 102 94 83M55 111Q78 95 84 80M80 112L97 96M66 103L73 88" stroke="#e2af71" opacity=".71" strokeWidth="2" strokeLinecap="round" fill="none"/>
      </g>
    </svg>
  )
}
