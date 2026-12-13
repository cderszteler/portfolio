import React from 'react'
import {RainCloud} from './RainCloud'
import {rng} from './geometry'

// Reuse one shaded cluster of pine needles at different scales along the trunk.
const random = rng(71)
const needles = Array.from({length: 56}, (_, i) => {
  const x = random() * 88 - 44
  const y = Math.sqrt(1 - (x / 45) ** 2) * (random() * 27 - 22)
  return {x, y, angle: i * 139, color: y < -13 ? '#bed36c' : y < -3 ? '#72a552' : '#387252'}
})

export function Bonsai({label}: {label: string}) {
  return (
    <RainCloud label={label}>
      <svg aria-hidden="true" viewBox="0 0 248 254">
        <defs>
          <linearGradient id="celadon">
            <stop stopColor="#365956"/><stop offset=".21" stopColor="#7ba69a"/>
            <stop offset=".49" stopColor="#578b81"/><stop offset="1" stopColor="#1e4448"/>
          </linearGradient>
          <linearGradient id="pine-bark" x2=".78" y2=".24">
            <stop stopColor="#593933"/><stop offset=".42" stopColor="#af774e"/>
            <stop offset=".78" stopColor="#805035"/><stop offset="1" stopColor="#482d2e"/>
          </linearGradient>
          <linearGradient id="pine-pad" x2=".22" y2="1">
            <stop stopColor="#a7c35f"/><stop offset=".5" stopColor="#49864e"/><stop offset="1" stopColor="#194f42"/>
          </linearGradient>
          <g id="needles">
            <path fill="url(#pine-pad)" d="M-46 0Q-51-9-38-11Q-38-19-25-17Q-16-28-7-23Q7-32 20-20Q34-22 36-12Q49-11 47-3C58 7 23 8 21 6Q4 13-16 7Q-54 10-46 0"/>
            {needles.map(({x,y,angle,color}) => (
              <path key={angle} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${angle})`}
                d="M0 0Q-6 0-8-6L-1-2L1-9L2-2L8-4Q6 2 0 0" fill={color} opacity=".8"/>
            ))}
          </g>
        </defs>
        <ellipse cx="135" cy="232" rx="76" ry="7" fill="#36322c" opacity=".16"/>
        <path d="M84 218H105V232H86ZM161 218H182V232H164Z" fill="#294448"/>
        <path d="M61 198Q65 223 84 226Q130 232 183 226Q201 223 208 198" fill="url(#celadon)"/>
        <path d="M80 219Q122 228 189 219" stroke="#dad396" strokeWidth="1.5" fill="none"/>
        <path d="M53 191Q126 179 215 191L212 202Q140 214 57 202Z" fill="url(#celadon)" stroke="#395c58"/>
        <ellipse cx="134" cy="192" rx="78" ry="8" fill="#4d352a" stroke="#adbd95" strokeWidth="3"/>
        <path d="M68 194Q76 183 93 186Q113 170 135 182Q157 175 165 187Q189 183 199 194Q134 203 68 194" fill="url(#pine-pad)"/>
        <g className="bonsai-crown">
          <path d="M86 195Q126 177 102 161C75 138 97 119 136 108C171 98 157 71 127 64Q105 57 104 34Q112 53 133 55C197 66 182 111 149 122Q96 138 132 158Q155 173 140 185L166 196Q126 184 113 194L124 178Z" fill="url(#pine-bark)"/>
          <path d="M98 142Q71 141 58 111Q79 133 103 131M153 117Q181 144 209 108Q195 144 149 127M141 112Q105 109 84 77Q102 96 153 100M165 77Q191 77 200 59Q195 81 171 88" fill="#734630"/>
          <path d="M119 172Q83 133 128 119M107 142Q109 128 137 119Q198 91 140 64M134 181Q136 168 121 161" stroke="#d7a265" strokeWidth="3" fill="none" strokeLinecap="round"/>
          <path d="M107 181Q130 162 160 191M149 123Q92 143 128 159" stroke="#55372c" fill="none" strokeWidth="2"/>
          <use href="#needles" transform="translate(56 111) scale(.89 .91)"/>
          <use href="#needles" transform="translate(191 108) scale(.88 .79)"/>
          <use href="#needles" transform="translate(191 60) scale(.69 .76)"/>
          <use href="#needles" transform="translate(91 75) scale(.9 .73)"/>
          <use href="#needles" transform="translate(116 43) scale(1.08 1.12)"/>
          <use href="#needles" transform="translate(152 51) scale(.54 .69)"/>
        </g>
        <defs>
          <radialGradient id="cap" cx=".32" cy=".24" r=".75">
            <stop stopColor="#ff9d54"/><stop offset=".52" stopColor="#ec5131"/><stop offset="1" stopColor="#ad3027"/>
          </radialGradient>
          <g id="toadstool">
            <path d="M-5-2Q0-14-4-24H4Q3-15 6-2Q0 1-5-2" fill="#ffebc2" stroke="#996b44"/>
            <path d="M-17-21Q-17-32-6-40Q3-48 13-33Q17-28 17-22Q1-15-17-21" fill="url(#cap)" stroke="#993c24"/>
            <path d="M-16-21Q0-25 16-22Q0-15-16-21" fill="#ffd598"/>
            <g fill="#fff3cf">
              <circle r="3" cy="-37" cx="-3"/><circle r="2.2" cy="-29" cx="-10"/>
              <circle r="2" cy="-26" cx="3"/><circle r="2.6" cy="-33" cx="8"/>
            </g>
          </g>
          <g id="pine-flower">
            <path d="M0 0Q-5-12 0-20M-2-9Q-14-8-15-17Q-4-19-2-9M-2-6Q7-16 11-12Q8-6-2-6" fill="#7bb756" stroke="#43693c" strokeWidth="2"/>
            {[0,60,120,180,240,300].map(a => <ellipse key={a} cy="-27" rx="3.7" ry="6.8" transform={`rotate(${a} 0 -21)`}/>)}
            <circle cy="-21" r="4.5" fill="#e89a32"/>
          </g>
        </defs>
        <g className="sprouts">
          <use href="#toadstool" transform="translate(78 196) rotate(-11) scale(.78)"/>
          <use href="#toadstool" transform="translate(92 197) rotate(14) scale(.47)"/>
          <use href="#toadstool" transform="translate(192 194) rotate(9) scale(.62)"/>
        </g>
        <g className="blossoms">
          <use href="#pine-flower" fill="#ffdf5d" transform="translate(105 193) rotate(-8) scale(.75)"/>
          <use href="#pine-flower" fill="#fffbe8" transform="translate(160 193) rotate(-9) scale(1.14)"/>
          <use href="#pine-flower" fill="#ffb9ab" transform="translate(171 195) rotate(13) scale(.73)"/>
        </g>
      </svg>
    </RainCloud>
  )
}
