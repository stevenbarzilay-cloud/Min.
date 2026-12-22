// ציור לכל סרט, בתוך ריבוע 400×400. ink = הצללית, alt = הצבע השני של הסרט.
window.MIN_DRAWINGS = {
  // Fresh Guacamole: חצי רימון, חצי אבוקדו. הגלעין הוא הנקודה.
  guacamole: `<g class="ink"><path d="M196 104c58 0 92 62 92 122 0 66-40 110-92 110s-92-44-92-110c0-60 34-122 92-122z"/>
    <path d="M168 62h56q6 0 6 6v44h-68V68q0-6 6-6z"/><path d="M196 50h72q14 0 22 14l32 98q4 14-8 18t-18-10l-28-84h-72z"/></g>
    <circle cx="136" cy="74" r="24" fill="none" class="line" stroke-width="9"/>
    <path class="alt" d="M196 134c40 0 66 46 66 92 0 50-28 84-66 84s-66-34-66-84c0-46 26-92 66-92z"/><circle class="ink" cx="196" cy="244" r="34"/>`,
  // El empleo: אדם בתנוחת כיסא, בלי כיסא
  empleo: `<g class="ink"><path d="M203 76C208 58 222 52 236 54c20 3 27 24 21 45-3 10-8 14-8 27v24h-35l1-18c-8 3-16 1-17-6v-8l-4-5 3-6-10-5c6-8 12-14 16-26z"/>
    <path d="M200 146c18-24 46-20 56 10 14 40 18 60 16 82-2 16-12 22-26 22h-46c-8-40-10-86 0-114z"/>
    <path d="M262 214c4 32-8 46-32 46h-82c-22 0-28-34 0-36z"/><path d="M128 240c2-18 34-18 36 2l-2 86h-26c-6-30-8-60-8-88z"/>
    <path d="M136 322h26v22H92c0-12 14-13 24-15 10-1 14-3 20-7z"/>
    <path d="M206 160c6-14 30-10 28 8-2 16-10 34-18 44-4 5-10 7-16 8l-52 6c-10 1-16 0-16-6 0-7 6-9 14-11l42-9z"/></g>`,
  // A Chairy Tale: כיסא עץ מכופף
  chairy: `<g fill="none" class="line" stroke-linecap="round" stroke-linejoin="round"><path d="M268 264C286 222 296 166 286 86" stroke-width="13"/>
    <path d="M150 270L138 344" stroke-width="12"/><path d="M262 270q4 42 22 74" stroke-width="12"/>
    <path d="M178 270l-3 70M238 270l7 70" stroke-width="7"/><path d="M146 306q60-34 122 4" stroke-width="7"/></g><rect class="ink" x="128" y="259" width="154" height="16" rx="8"/>`,
  // The Maker: יצור ארוך אוזניים מנגן
  maker: `<g class="ink"><path d="M214 118C196 70 196 34 214 26s26 40 22 92zM238 118c4-52 24-84 40-76s2 52-20 86z"/>
    <path d="M176 142q8-44 56-44 46 2 48 44 0 40-46 44-34 2-48-14l-14-10q-8-8 4-20z"/><path d="M206 182h52l8 16q32 10 34 52l14 170H180l16-170q0-44 10-68z"/></g>
    <g class="alt" transform="translate(150 190) rotate(11)"><path d="M66-22C54-42 26-38 20-22 16-12 4-12-2-20-14-34-36-28-38-2-36 26-14 32-2 18 4 10 16 10 20 20 26 38 54 40 66 20 72 8 72-10 66-22z"/>
    <path d="M-34-6h-62v11h62z"/><path d="M-92-9h-16q-12 0-12 9t12 9q8 0 8-6h8z"/></g>
    <path d="M200 262L122 92" class="line" stroke-width="6" stroke-linecap="round"/>
    <path class="ink" d="M214 204q-10-12-24-2l-52 26-36-12q-12-2-12 8t10 12l40 14 14-2 54-24z"/>`,
  // The Last Repair Shop: חצוצרה
  repair: `<g transform="rotate(-14 200 200)"><g fill="none" class="line" stroke-width="13" stroke-linecap="round" stroke-linejoin="round">
    <path d="M344 172H120"/><path d="M178 172c-34 0-34 74 0 74h92c34 0 34-74 0-74"/></g>
    <path class="ink" d="M150 165C96 164 66 140 46 104q-10-6-14 4v128q4 10 14 4c20-36 50-60 104-61z"/>
    <path class="ink" d="M336 160l22-7v38l-22-7z"/><g class="ink"><rect x="190" y="130" width="20" height="134" rx="5"/><rect x="216" y="130" width="20" height="134" rx="5"/><rect x="242" y="130" width="20" height="134" rx="5"/>
    <circle cx="200" cy="112" r="11"/><circle cx="226" cy="112" r="11"/><circle cx="252" cy="112" r="11"/></g></g>`,
};
