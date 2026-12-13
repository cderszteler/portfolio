import React from 'react'
import {StreamBoat} from './StreamBoat'
import {rng} from './geometry'

const random = rng(736)
const flickers = Array.from({length: 52}, (_,i) => ({
  x: Math.round(110 * random()), y: Math.round(110 * random()),
  width: Math.round(3 + 14 * random()), opacity: (.16 + .42 * random()).toFixed(2),
  ink: i % 6 === 0 ? '#ffdc94' : i % 4 === 0 ? '#174867' : '#e8fffb',
}))

/** A paper boat follows the current down the outside of the CV. */
export function Brook() {
  return (
    <svg className="brook" viewBox="0 0 220 740" aria-hidden="true">
      <defs>
        <linearGradient id="stream" x2=".07" y2="1">
          <stop stopColor="#478899"/><stop offset=".13" stopColor="#aadbe2"/>
          <stop offset=".18" stopColor="#81c6d5"/><stop offset=".31" stopColor="#438baf"/>
          <stop offset=".45" stopColor="#94d2d4"/><stop offset=".55" stopColor="#569fbf"/>
          <stop offset=".66" stopColor="#468cb0"/><stop offset=".75" stopColor="#98d2cb"/>
          <stop offset=".92" stopColor="#4093ab"/><stop offset="1" stopColor="#35718a"/>
        </linearGradient>
        <linearGradient id="shallows" x2=".65" y2="1">
          <stop stopColor="#b3d7a0"/><stop offset=".26" stopColor="#c0e1c5"/>
          <stop offset=".58" stopColor="#42928b"/><stop offset=".84" stopColor="#b3d39e"/>
          <stop offset="1" stopColor="#6bb89b"/>
        </linearGradient>
        <filter id="brook-wash" filterUnits="userSpaceOnUse" x="0" y="-45" width="270" height="830" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency=".045 .066" numOctaves="3" seed="41" result="grain"/>
          <feDisplacementMap in="SourceGraphic" in2="grain" scale="13" xChannelSelector="R" yChannelSelector="G"/>
        </filter>
        <filter id="soft-flow" x="-45%" y="-15%" width="190%" height="130%">
          <feGaussianBlur stdDeviation="4"/>
        </filter>
        <pattern id="reflections" patternUnits="userSpaceOnUse" width="110" height="110">
          {flickers.map(({x,y,width,opacity,ink},i) => (
            <path key={i} fill={ink} opacity={opacity} d={`M${x} ${y}q${width*.3} -1.8 ${width} 0q-${width*.6} 1.4 -${width} 0`}/>
          ))}
        </pattern>
        <linearGradient id="slate" x2=".24" y2="1">
          <stop stopColor="#fff3c8"/><stop offset=".46" stopColor="#a69b88"/>
          <stop offset=".52" stopColor="#827e76"/><stop offset="1" stopColor="#585e63"/>
        </linearGradient>
        {/* The banks, the current and the boat all use this centreline.
            Even the narrowest stretch clears the entire 28-unit wake. */}
        <path id="course" d="M255 28C169 63 94 61 94 119S161 189 161 236
          C161 291 81 314 81 381S159 422 159 493C159 535 111 562 111 596
          C111 641 175 656 252 677"/>
        <g id="rock">
          <ellipse cy="3" rx="12" ry="5" fill="#27534e" opacity=".32"/>
          <path d="M-11 2Q-9-7-4-7L3-8Q9-8 12 1Q7 6-6 5Z" fill="url(#slate)"/>
          <path d="M-9-2L-5-7L4-8Z" fill="#f8efd3"/>
        </g>
        <path id="glint" d="M0-7Q0 0 6 0Q0 0 0 7Q0 0-6 0Q0 0 0-7"/>
        <g id="tuft">
          <path fill="#929840" d="M0 0Q-6-18-19-18Q-10-14 0 0Q-4-17 1-29L0 0Q9-25 15-24Z"/>
          <path fill="#597a49" d="M0 0Q-10-6-19-5Q-6-8 0 0Q8-14 23-11Q14-11 0 0"/>
          <path stroke="#8f974c" fill="none" d="M1 0Q1-20-10-27M0-3Q5-28 8-33"/>
          <circle cx="-10" cy="-27" r="4" fill="#fffbe5"/><circle cx="-10" cy="-27" r="2" fill="#f4aa46"/>
          <circle cx="8" cy="-33" r="3" fill="#ea8e70"/>
        </g>
        <g id="rushes">
          <path d="M0 0Q-22-17-21-29Q-10-24 0 0Q-3-31 7-42Q3-16 0 0Q8-21 21-24Q8-7 0 0" fill="#748844"/>
          <path d="M0 0Q-24-9-25-5L0 0Q13-19 16-35L0 0Q-2-45-12-49Z" fill="#a5af55"/>
          <path d="M-1 0Q5-29-4-51" fill="none" stroke="#627344" strokeWidth="1.6"/>
          <path d="M-4-46L-7-58" stroke="#99603b" strokeLinecap="round" strokeWidth="4"/>
        </g>
      </defs>
      <g className="brook-paint">
        <g fill="none" filter="url(#brook-wash)">
          <use href="#course" stroke="#a4b876" strokeWidth="114" opacity=".13"/>
          <use href="#course" stroke="#8a9447" strokeWidth="100" opacity=".34"/>
          <use href="#course" stroke="#c1b77a" strokeWidth="89"/>
          <use href="#course" stroke="#6b865b" strokeWidth="92" strokeDasharray="5 20 2 33 11 5" opacity=".48"/>
          <use href="#course" stroke="#486f68" strokeWidth="82"/>
          <use href="#course" stroke="url(#shallows)" strokeWidth="77"/>
          <use href="#course" stroke="url(#stream)" strokeWidth="68"/>
          <g filter="url(#soft-flow)">
            <use href="#course" transform="translate(10 -1)" stroke="#254d76" opacity=".26" strokeWidth="40"/>
            <use href="#course" transform="translate(-14 2)" stroke="#efffed" opacity=".29" strokeWidth="24"/>
          </g>
          <use href="#course" stroke="url(#reflections)" strokeWidth="75"/>
        </g>
        <g fill="none" stroke="#effeed" strokeLinecap="round">
          <use href="#course" className="brook-current" transform="translate(15 -5)" strokeDasharray="5 72 23 30" opacity=".64" strokeWidth="1.3"/>
          <use href="#course" className="brook-current" transform="translate(-19 6)" strokeDasharray="4 26 8 16 12 64" opacity=".58"/>
          <path d="M94 83Q68 98 73 123M149 189Q199 231 163 267M63 388Q65 417 102 437M91 607Q96 643 168 674M131 613Q165 640 219 648" opacity=".55" strokeWidth="2.4"/>
          <path d="M49 117q16 9 31 0M145 315q18 7 27 -1M119 395q18 7 33 0M166 536q21 10 34 -2M74 648q20 7 33 1"/>
        </g>
        <g opacity=".65">
          <use href="#tuft" transform="translate(59 154) scale(.55) rotate(-45)"/>
          <use href="#tuft" transform="translate(195 271) scale(.8) rotate(38)"/>
          <use href="#rushes" transform="translate(43 398) scale(-.6 .56)"/>
          <use href="#tuft" transform="translate(208 504) scale(-.6 .76)"/>
          <use href="#tuft" transform="translate(73 598) scale(.59) rotate(-24)"/>
        </g>
        {[[57,114,1.15],[61,123,.55],[168,311,1.3],[157,320,.55],[46,373,.5],
          [134,391,.95],[146,394,.52],[187,539,1.2],[190,531,.65],[88,645,1.4],[102,655,.77],[130,676,.45]]
          .map(([x,y,size]) => <use key={x} href="#rock" transform={`translate(${x} ${y}) scale(${size})`}/>)}
        {[[146,22,.67],[45,115,.45],[201,195,.72],[118,244,.7],[38,375,.98],
          [53,429,.52],[191,459,.94],[80,553,.62],[67,631,.75],[189,706,.56]]
          .map(([x,y,size]) => <use key={y} href="#tuft" transform={`translate(${x} ${y}) scale(${size})`}/>)}
        <use href="#rushes" x="52" y="111"/>
        <use href="#rushes" transform="translate(170 310) scale(-.68 .68)"/>
        <use href="#rushes" x="192" y="533"/>
        <use href="#rushes" transform="translate(69 637) scale(-.83 .83)"/>
      </g>
      {[[159,71],[175,74],[144,206],[137,212],[94,329],[95,394],[108,399],[172,467],[128,557],[177,656],[165,648]]
        .map(([x,y],i) => <use key={y} className="brook-shine" href="#glint" x={x} y={y} style={{animationDelay: `${-.69 * i}s`}}/>)}
      <StreamBoat/>
    </svg>
  )
}
