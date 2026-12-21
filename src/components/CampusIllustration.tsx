export function CampusIllustration({ className = '' }: { className?: string }) {
  return (
    <div className={`relative w-full h-full overflow-hidden bg-gradient-to-br from-[#063560] via-[#084A6E] to-[#0B7B84] ${className}`}>
      <svg
        viewBox="0 0 800 540"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full object-cover"
        aria-label="Ilustrasi arsitektur gedung Lampung Qur'anic Boarding School"
      >
        <defs>
          <linearGradient id="skyGlow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#031B33" />
            <stop offset="55%" stopColor="#063560" />
            <stop offset="100%" stopColor="#0B7B84" />
          </linearGradient>
          <radialGradient id="sunHalo" cx="0.72" cy="0.22" r="0.38">
            <stop offset="0%" stopColor="#DCA834" stopOpacity="0.45" />
            <stop offset="50%" stopColor="#C9931C" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#C9931C" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="goldAccent" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F1C967" />
            <stop offset="100%" stopColor="#B88312" />
          </linearGradient>
          <linearGradient id="wallLight" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#E6EEF5" />
          </linearGradient>
          <linearGradient id="wallShade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#DCE7F0" />
            <stop offset="100%" stopColor="#C2D4E3" />
          </linearGradient>
          <pattern id="geoPattern" width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M16 0L32 16L16 32L0 16Z" stroke="#FFFFFF" strokeOpacity="0.06" strokeWidth="1" fill="none" />
            <circle cx="16" cy="16" r="2.2" fill="#DCA834" fillOpacity="0.12" />
          </pattern>
        </defs>

        {/* Background Sky */}
        <rect width="800" height="540" fill="url(#skyGlow)" />
        <rect width="800" height="430" fill="url(#geoPattern)" />
        <rect width="800" height="540" fill="url(#sunHalo)" />

        {/* Subtle Crescent Accent in Sky */}
        <g transform="translate(565, 86)">
          <circle cx="0" cy="0" r="30" fill="#F1C967" fillOpacity="0.9" />
          <circle cx="11" cy="-6" r="25" fill="#063560" />
        </g>

        {/* Distant Hills / Greenery */}
        <path d="M0 430 Q180 390 360 422 T800 402 L800 540 L0 540 Z" fill="#075960" fillOpacity="0.6" />
        <path d="M0 452 Q240 428 480 448 T800 438 L800 540 L0 540 Z" fill="#042D3E" />

        {/* Ground Courtyard */}
        <rect x="0" y="458" width="800" height="82" fill="#0A3B4C" />
        <path d="M240 458 L560 458 L690 540 L110 540 Z" fill="#114C62" />
        <path d="M365 458 L435 458 L470 540 L330 540 Z" fill="#C9931C" fillOpacity="0.22" />

        {/* Main Academic Building Wings */}
        <rect x="115" y="295" width="165" height="163" rx="3" fill="url(#wallShade)" />
        <rect x="520" y="295" width="165" height="163" rx="3" fill="url(#wallShade)" />

        {/* Wing Roof Cornices */}
        <rect x="108" y="286" width="175" height="12" rx="2" fill="#063560" />
        <rect x="108" y="282" width="175" height="4" fill="url(#goldAccent)" />
        <rect x="517" y="286" width="175" height="12" rx="2" fill="#063560" />
        <rect x="517" y="282" width="175" height="4" fill="url(#goldAccent)" />

        {/* Wing Arched Windows */}
        {[140, 186, 232].map((x) => (
          <g key={`lw-${x}`}>
            <path d={`M${x} 352 V328 Q${x + 13} 314 ${x + 26} 328 V352 Z`} fill="#0B7B84" fillOpacity="0.85" />
            <path d={`M${x} 410 V386 Q${x + 13} 372 ${x + 26} 386 V410 Z`} fill="#063560" fillOpacity="0.78" />
          </g>
        ))}
        {[542, 588, 634].map((x) => (
          <g key={`rw-${x}`}>
            <path d={`M${x} 352 V328 Q${x + 13} 314 ${x + 26} 328 V352 Z`} fill="#0B7B84" fillOpacity="0.85" />
            <path d={`M${x} 410 V386 Q${x + 13} 372 ${x + 26} 386 V410 Z`} fill="#063560" fillOpacity="0.78" />
          </g>
        ))}

        {/* Central Mosque / Main Campus Dome */}
        <path d="M312 248 Q312 162 400 132 Q488 162 488 248 Z" fill="#0B7B84" />
        <path d="M342 248 Q342 178 400 144 Q458 178 458 248 Z" fill="#0F8D97" fillOpacity="0.5" />
        <line x1="400" y1="106" x2="400" y2="134" stroke="#F1C967" strokeWidth="4" strokeLinecap="round" />
        <circle cx="400" cy="100" r="6" fill="#F1C967" />

        {/* Central Main Hall */}
        <rect x="268" y="248" width="264" height="210" rx="4" fill="url(#wallLight)" />
        <rect x="260" y="238" width="280" height="14" rx="2" fill="#063560" />
        <rect x="260" y="233" width="280" height="5" fill="url(#goldAccent)" />

        {/* Central Islamic Pointed Arch Portal */}
        <path
          d="M326 458 V332 Q326 276 400 258 Q474 276 474 332 V458 Z"
          fill="#063560"
        />
        <path
          d="M338 458 V336 Q338 288 400 272 Q462 288 462 336 V458 Z"
          fill="#0B7B84"
        />
        <path
          d="M352 458 V344 Q352 302 400 288 Q448 302 448 344 V458 Z"
          fill="#031B33"
        />
        {/* Golden Mashrabiya Window above doorway */}
        <path
          d="M362 356 Q362 316 400 302 Q438 316 438 356 Z"
          fill="#C9931C"
          fillOpacity="0.28"
          stroke="#F1C967"
          strokeWidth="2"
        />
        <circle cx="400" cy="336" r="14" stroke="#F1C967" strokeWidth="1.5" fill="none" />
        <path d="M400 322 L404 332 L414 336 L404 340 L400 350 L396 340 L386 336 L396 332 Z" fill="#F1C967" />

        {/* Warm Entrance Doors */}
        <rect x="366" y="378" width="32" height="80" rx="2" fill="#E9B84A" fillOpacity="0.88" />
        <rect x="402" y="378" width="32" height="80" rx="2" fill="#E9B84A" fillOpacity="0.88" />
        <line x1="382" y1="378" x2="382" y2="458" stroke="#063560" strokeWidth="1.2" strokeOpacity="0.25" />
        <line x1="418" y1="378" x2="418" y2="458" stroke="#063560" strokeWidth="1.2" strokeOpacity="0.25" />

        {/* Side Pillars */}
        {[288, 308, 492, 512].map((x) => (
          <rect key={`p-${x}`} x={x - 5} y="252" width="10" height="206" fill="#DCE7F0" />
        ))}

        {/* Entrance Steps */}
        <rect x="310" y="452" width="180" height="8" rx="1" fill="#E2E8F0" />
        <rect x="292" y="460" width="216" height="8" rx="1" fill="#CBD5E1" />

        {/* Stylized Palm / Courtyard Trees */}
        {[72, 728].map((tx, idx) => (
          <g key={`tree-${idx}`} transform={`translate(${tx}, 458)`}>
            <rect x="-5" y="-56" width="10" height="56" rx="3" fill="#04253B" />
            <ellipse cx="0" cy="-76" rx="32" ry="44" fill="#0B7B84" fillOpacity="0.92" />
            <ellipse cx="-8" cy="-84" rx="18" ry="26" fill="#18A3AF" fillOpacity="0.45" />
          </g>
        ))}

        {/* Warm Ground Lamp Posts */}
        {[260, 540].map((lx) => (
          <g key={`lamp-${lx}`}>
            <rect x={lx - 2} y="410" width="4" height="50" fill="#031B33" />
            <circle cx={lx} cy="406" r="7" fill="#FDE68A" />
            <circle cx={lx} cy="406" r="14" fill="#FDE68A" fillOpacity="0.18" />
          </g>
        ))}
      </svg>
    </div>
  );
}
