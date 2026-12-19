export function SantaHatMark({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 32" fill="none" className={className} aria-hidden="true">
      <path
        d="M5 23C6.5 11.5 14 5 24 6.5C27.5 7 30 9.5 31 12.5L26 15C24.5 12.5 21 11.5 18 13C14 15 12.5 19.5 12 23H5Z"
        fill="#DE4D5B"
        stroke="#422E25"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <rect
        x="3"
        y="21"
        width="23"
        height="7"
        rx="3.5"
        fill="#FFFCF7"
        stroke="#422E25"
        strokeWidth="2"
      />
      <circle cx="30" cy="14" r="4" fill="#FFFCF7" stroke="#422E25" strokeWidth="2" />
    </svg>
  );
}

export function HollyBranch({ className = 'w-8 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M19 13C14 7 8 6 3 9C6 12 6 15 3 18C9 19 14 17 19 13Z"
        fill="#3F9974"
        stroke="#27423D"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M21 13C26 7 32 6 37 9C34 12 34 15 37 18C31 19 26 17 21 13Z"
        fill="#52B089"
        stroke="#27423D"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="20" cy="11" r="3" fill="#DE4D5B" stroke="#422E25" strokeWidth="1.4" />
      <circle cx="17.5" cy="14.5" r="2.6" fill="#E86572" stroke="#422E25" strokeWidth="1.4" />
      <circle cx="22.5" cy="14.5" r="2.6" fill="#DE4D5B" stroke="#422E25" strokeWidth="1.4" />
    </svg>
  );
}

export function FairyGarland() {
  const bulbs = [
    { cx: 56, cy: 13, color: '#F9D176', cls: 'twinkle-a' },
    { cx: 142, cy: 18, color: '#EC7FA0', cls: 'twinkle-b' },
    { cx: 230, cy: 15, color: '#FF9EB8', cls: 'twinkle-c' },
    { cx: 318, cy: 19, color: '#F9D176', cls: 'twinkle-a' },
    { cx: 406, cy: 14, color: '#E05A82', cls: 'twinkle-b' },
    { cx: 494, cy: 18, color: '#F9D176', cls: 'twinkle-c' },
    { cx: 582, cy: 14, color: '#EC7FA0', cls: 'twinkle-a' },
    { cx: 670, cy: 19, color: '#9BD4B8', cls: 'twinkle-b' },
    { cx: 758, cy: 14, color: '#F9D176', cls: 'twinkle-c' },
    { cx: 844, cy: 17, color: '#E05A82', cls: 'twinkle-a' },
  ];

  return (
    <svg
      viewBox="0 0 900 28"
      fill="none"
      className="w-full h-7 pointer-events-none select-none"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d="M0 8 Q 100 26 200 10 T 400 10 T 600 10 T 800 10 Q 850 18 900 8"
        stroke="#7A4B5A"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.55"
      />
      {bulbs.map((bulb, i) => (
        <g key={i} className={bulb.cls} style={{ transformOrigin: `${bulb.cx}px ${bulb.cy}px` }}>
          <rect x={bulb.cx - 2.2} y={bulb.cy - 6.5} width="4.4" height="4" rx="1" fill="#7A4B5A" />
          <circle cx={bulb.cx} cy={bulb.cy} r="5.5" fill={bulb.color} opacity="0.32" />
          <circle cx={bulb.cx} cy={bulb.cy} r="3.4" fill={bulb.color} />
          <circle cx={bulb.cx - 1} cy={bulb.cy - 1} r="1" fill="#FFFAFB" opacity="0.9" />
        </g>
      ))}
    </svg>
  );
}

export function ChibiChristmasTree({ className = 'w-44 h-auto' }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 270" fill="none" className={className} aria-label="Cây thông Noel và các hộp quà">
      {/* Ground snow shadow */}
      <ellipse cx="110" cy="242" rx="88" ry="16" fill="#E8AFC2" opacity="0.65" />

      {/* Trunk */}
      <rect
        x="94"
        y="196"
        width="32"
        height="40"
        rx="6"
        fill="#A46B4F"
        stroke="#4A2F26"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      <path d="M103 206V226M116 208V222" stroke="#7E4D36" strokeWidth="2.2" strokeLinecap="round" opacity="0.6" />

      {/* Bottom pine tier */}
      <path
        d="M110 108C136 138 164 166 184 188C188 193 184 202 175 203C156 206 134 208 110 208C86 208 64 206 45 203C36 202 32 193 36 188C56 166 84 138 110 108Z"
        fill="#5F9E78"
        stroke="#4A2F26"
        strokeWidth="3.4"
        strokeLinejoin="round"
      />
      {/* Bottom snow edge */}
      <path
        d="M42 193C56 198 68 189 82 196C96 203 114 191 128 198C144 205 162 193 177 195C180 198 177 203 170 204C152 206 130 208 110 208C88 208 66 206 48 203C41 202 38 197 42 193Z"
        fill="#FFFAFB"
        opacity="0.92"
      />

      {/* Middle pine tier */}
      <path
        d="M110 72C132 98 156 122 168 140C172 146 168 154 160 156C144 159 127 161 110 161C93 161 76 159 60 156C52 154 48 146 52 140C64 122 88 98 110 72Z"
        fill="#72B189"
        stroke="#4A2F26"
        strokeWidth="3.4"
        strokeLinejoin="round"
      />
      {/* Middle snow edge */}
      <path
        d="M57 146C70 151 82 143 96 150C110 156 126 145 140 151C150 155 159 149 164 147C167 151 163 156 156 157C141 159 126 161 110 161C93 161 77 159 62 156C56 155 54 150 57 146Z"
        fill="#FFFAFB"
        opacity="0.92"
      />

      {/* Top pine tier */}
      <path
        d="M110 36C125 58 141 80 150 96C153 102 150 109 143 111C133 113 122 114 110 114C98 114 87 113 77 111C70 109 67 102 70 96C79 80 95 58 110 36Z"
        fill="#82C098"
        stroke="#4A2F26"
        strokeWidth="3.4"
        strokeLinejoin="round"
      />
      {/* Top snow cap */}
      <path
        d="M75 101C86 106 96 99 109 105C122 110 135 101 145 102C147 106 144 110 139 111C130 113 120 114 110 114C99 114 89 113 80 111C74 110 72 105 75 101Z"
        fill="#FFFAFB"
        opacity="0.92"
      />

      {/* Soft fairy garland curves */}
      <path
        d="M78 92 Q110 108 142 90"
        stroke="#4A2F26"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.6"
      />
      <path
        d="M61 135 Q110 154 159 133"
        stroke="#4A2F26"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.6"
      />
      <path
        d="M47 177 Q110 198 173 175"
        stroke="#4A2F26"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.6"
      />

      {/* Star topper glow & star */}
      <circle cx="110" cy="27" r="18" fill="#FDE399" opacity="0.55" className="twinkle-a" style={{ transformOrigin: '110px 27px' }} />
      <path
        d="M110 8L115.6 19.4L128.2 21.2L119.1 30.1L121.2 42.6L110 36.7L98.8 42.6L100.9 30.1L91.8 21.2L104.4 19.4L110 8Z"
        fill="#F9D176"
        stroke="#4A2F26"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <circle cx="106" cy="22" r="2.2" fill="#FFFAFB" opacity="0.85" />

      {/* Ornaments / baubles */}
      <g className="twinkle-b" style={{ transformOrigin: '95px 98px' }}>
        <circle cx="95" cy="98" r="6.5" fill="#E86D8D" stroke="#4A2F26" strokeWidth="2.4" />
        <circle cx="93" cy="96" r="1.8" fill="#FFFAFB" opacity="0.85" />
      </g>
      <g className="twinkle-c" style={{ transformOrigin: '126px 96px' }}>
        <circle cx="126" cy="96" r="6" fill="#F9D176" stroke="#4A2F26" strokeWidth="2.4" />
        <circle cx="124" cy="94" r="1.6" fill="#FFFAFB" opacity="0.85" />
      </g>

      <g className="twinkle-a" style={{ transformOrigin: '80px 141px' }}>
        <circle cx="80" cy="141" r="7" fill="#F9D176" stroke="#4A2F26" strokeWidth="2.4" />
        <circle cx="78" cy="139" r="1.9" fill="#FFFAFB" opacity="0.85" />
      </g>
      <g className="twinkle-b" style={{ transformOrigin: '112px 145px' }}>
        <circle cx="112" cy="145" r="7.5" fill="#DE4D5B" stroke="#4A2F26" strokeWidth="2.4" />
        <circle cx="109.5" cy="142.5" r="2" fill="#FFFAFB" opacity="0.85" />
      </g>
      <g className="twinkle-c" style={{ transformOrigin: '142px 139px' }}>
        <circle cx="142" cy="139" r="6.5" fill="#F49CB4" stroke="#4A2F26" strokeWidth="2.4" />
        <circle cx="140" cy="137" r="1.7" fill="#FFFAFB" opacity="0.85" />
      </g>

      <g className="twinkle-c" style={{ transformOrigin: '67px 182px' }}>
        <circle cx="67" cy="182" r="7" fill="#DE4D5B" stroke="#4A2F26" strokeWidth="2.4" />
        <circle cx="65" cy="180" r="1.8" fill="#FFFAFB" opacity="0.85" />
      </g>
      <g className="twinkle-a" style={{ transformOrigin: '98px 188px' }}>
        <circle cx="98" cy="188" r="7.5" fill="#F49CB4" stroke="#4A2F26" strokeWidth="2.4" />
        <circle cx="95.5" cy="185.5" r="2" fill="#FFFAFB" opacity="0.85" />
      </g>
      <g className="twinkle-b" style={{ transformOrigin: '132px 186px' }}>
        <circle cx="132" cy="186" r="7" fill="#F9D176" stroke="#4A2F26" strokeWidth="2.4" />
        <circle cx="130" cy="184" r="1.8" fill="#FFFAFB" opacity="0.85" />
      </g>
      <g className="twinkle-a" style={{ transformOrigin: '158px 181px' }}>
        <circle cx="158" cy="181" r="6.5" fill="#E05A82" stroke="#4A2F26" strokeWidth="2.4" />
        <circle cx="156" cy="179" r="1.7" fill="#FFFAFB" opacity="0.85" />
      </g>

      {/* Gift box 1 (left - blush pink with gold ribbon) */}
      <g>
        <rect x="26" y="212" width="42" height="32" rx="6" fill="#F7A9C1" stroke="#4A2F26" strokeWidth="3" />
        <rect x="22" y="205" width="50" height="11" rx="4.5" fill="#FCC2D4" stroke="#4A2F26" strokeWidth="3" />
        <rect x="42" y="205" width="10" height="39" fill="#F9D176" stroke="#4A2F26" strokeWidth="2.5" />
        <path d="M47 205C42 197 32 197 34 205H47ZM47 205C52 197 62 197 60 205H47Z" fill="#F9D176" stroke="#4A2F26" strokeWidth="2.5" strokeLinejoin="round" />
      </g>

      {/* Gift box 2 (middle-left - cozy cream with berry ribbon) */}
      <g>
        <rect x="64" y="220" width="38" height="28" rx="5.5" fill="#FFFAFB" stroke="#4A2F26" strokeWidth="3" />
        <rect x="60" y="213" width="46" height="10" rx="4" fill="#FFF0F4" stroke="#4A2F26" strokeWidth="3" />
        <rect x="78.5" y="213" width="9" height="35" fill="#E05A82" stroke="#4A2F26" strokeWidth="2.4" />
        <path d="M83 213C78 206 70 206 72 213H83ZM83 213C88 206 96 206 94 213H83Z" fill="#E05A82" stroke="#4A2F26" strokeWidth="2.4" strokeLinejoin="round" />
      </g>

      {/* Gift box 3 (right - candy red with cream ribbon) */}
      <g>
        <rect x="122" y="210" width="46" height="36" rx="6" fill="#E86E7B" stroke="#4A2F26" strokeWidth="3" />
        <rect x="118" y="202" width="54" height="11" rx="4.5" fill="#F18894" stroke="#4A2F26" strokeWidth="3" />
        <rect x="140" y="202" width="10" height="44" fill="#FFFAFB" stroke="#4A2F26" strokeWidth="2.5" />
        <path d="M145 202C139 193 128 194 131 202H145ZM145 202C151 193 162 194 159 202H145Z" fill="#FFFAFB" stroke="#4A2F26" strokeWidth="2.5" strokeLinejoin="round" />
      </g>

      {/* Gift box 4 (small front-right - warm gold with berry bow) */}
      <g>
        <rect x="155" y="224" width="34" height="24" rx="5" fill="#F9D176" stroke="#4A2F26" strokeWidth="3" />
        <rect x="152" y="218" width="40" height="9" rx="3.8" fill="#FBE09B" stroke="#4A2F26" strokeWidth="3" />
        <rect x="168" y="218" width="8" height="30" fill="#DE4D5B" stroke="#4A2F26" strokeWidth="2.3" />
        <path d="M172 218C168 211 160 212 162 218H172ZM172 218C176 211 184 212 182 218H172Z" fill="#DE4D5B" stroke="#4A2F26" strokeWidth="2.3" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

export function ChibiSantaClaus({ className = 'w-44 h-auto' }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 250" fill="none" className={className} aria-label="Biểu tượng ông già Noel chibi">
      {/* Ground snow shadow */}
      <ellipse cx="110" cy="228" rx="68" ry="13" fill="#E8AFC2" opacity="0.7" />

      {/* Gift sack behind right shoulder */}
      <path
        d="M84 128C66 122 46 132 38 156C30 180 38 206 60 212C76 216 92 206 96 190L84 128Z"
        fill="#D6B996"
        stroke="#4A2F26"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path
        d="M65 142C52 154 46 174 52 192"
        stroke="#B69672"
        strokeWidth="2.6"
        strokeLinecap="round"
        opacity="0.65"
      />

      {/* Left waving arm behind torso edge */}
      <path
        d="M148 134C164 126 174 114 180 100L164 93C158 106 148 114 136 120Z"
        fill="#E2736D"
        stroke="#4A2F26"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      {/* Waving mitten */}
      <path
        d="M167 98C163 87 167 74 176 72C184 70 191 77 190 88C189 96 183 102 175 103C172 103 169 101 167 98Z"
        fill="#EE8073"
        stroke="#4A2F26"
        strokeWidth="3.3"
        strokeLinejoin="round"
      />
      <path
        d="M167 89C160 88 157 82 162 79C166 77 170 81 171 86"
        fill="#EE8073"
        stroke="#4A2F26"
        strokeWidth="3.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* White wrist cuff on waving arm */}
      <ellipse
        cx="171"
        cy="102"
        rx="13"
        ry="7"
        transform="rotate(24 171 102)"
        fill="#FFFAFB"
        stroke="#4A2F26"
        strokeWidth="3.2"
      />

      {/* Boots */}
      <path
        d="M84 206H107V222C107 226 103 229 98 229H82C77 229 75 225 76 221L84 206Z"
        fill="#6D4E41"
        stroke="#4A2F26"
        strokeWidth="3.4"
        strokeLinejoin="round"
      />
      <path
        d="M119 206H142L148 221C149 225 147 229 142 229H127C122 229 119 226 119 222V206Z"
        fill="#6D4E41"
        stroke="#4A2F26"
        strokeWidth="3.4"
        strokeLinejoin="round"
      />

      {/* Pants */}
      <path
        d="M81 190H145V207C145 211 141 214 136 214H120C115 214 113 211 113 207V202H112V207C112 211 109 214 104 214H89C84 214 81 211 81 207V190Z"
        fill="#DC6965"
        stroke="#4A2F26"
        strokeWidth="3.4"
        strokeLinejoin="round"
      />

      {/* Plump Santa coat body */}
      <path
        d="M72 132C68 156 68 178 73 192C94 198 132 198 153 192C158 178 158 154 152 130C132 122 92 122 72 132Z"
        fill="#E2736D"
        stroke="#4A2F26"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />

      {/* Vertical white coat strip */}
      <rect x="106" y="136" width="14" height="58" fill="#FFFAFB" stroke="#4A2F26" strokeWidth="2.8" />

      {/* Bottom fluffy white coat trim */}
      <path
        d="M70 186C84 192 100 194 113 194C126 194 142 192 156 186C160 190 158 197 152 199C138 203 88 203 74 199C68 197 66 190 70 186Z"
        fill="#FFFAFB"
        stroke="#4A2F26"
        strokeWidth="3.3"
        strokeLinejoin="round"
      />

      {/* Brown belt & gold buckle */}
      <path
        d="M70 168C94 174 132 174 156 168L155 180C131 186 95 186 71 180L70 168Z"
        fill="#6D4E41"
        stroke="#4A2F26"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      <rect
        x="101"
        y="165"
        width="24"
        height="21"
        rx="5"
        fill="#F9D176"
        stroke="#4A2F26"
        strokeWidth="3.2"
      />
      <rect
        x="108"
        y="171"
        width="10"
        height="9"
        rx="2"
        fill="#6D4E41"
        stroke="#4A2F26"
        strokeWidth="2.2"
      />

      {/* Candy cane & tied sack neck in front hand */}
      <g>
        <path
          d="M84 136C84 128 92 124 98 128C103 131 103 139 99 144L93 156"
          stroke="#4A2F26"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d="M84 136C84 128 92 124 98 128C103 131 103 139 99 144L93 156"
          stroke="#FFFAFB"
          strokeWidth="5.4"
          strokeLinecap="round"
        />
        <path
          d="M85 131L90 128M93 127L98 131M101 136L96 141"
          stroke="#DE4D5B"
          strokeWidth="3.4"
          strokeLinecap="round"
        />
        <path
          d="M90 151L103 163L91 168L85 157Z"
          fill="#D6B996"
          stroke="#4A2F26"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
      </g>

      {/* Right front arm holding candy cane */}
      <path
        d="M72 135C64 148 66 160 80 162L88 148C82 146 80 140 82 134Z"
        fill="#E2736D"
        stroke="#4A2F26"
        strokeWidth="3.3"
        strokeLinejoin="round"
      />
      <ellipse cx="89" cy="148" rx="9.5" ry="9" fill="#EE8073" stroke="#4A2F26" strokeWidth="3.1" />
      <ellipse
        cx="80"
        cy="151"
        rx="8.5"
        ry="6.5"
        transform="rotate(-20 80 151)"
        fill="#FFFAFB"
        stroke="#4A2F26"
        strokeWidth="2.8"
      />

      {/* Ears */}
      <circle cx="72" cy="108" r="8" fill="#FDE0C9" stroke="#4A2F26" strokeWidth="3.2" />
      <circle cx="152" cy="108" r="8" fill="#FDE0C9" stroke="#4A2F26" strokeWidth="3.2" />

      {/* Face */}
      <ellipse
        cx="112"
        cy="104"
        rx="38"
        ry="32"
        fill="#FDE0C9"
        stroke="#4A2F26"
        strokeWidth="3.5"
      />

      {/* Santa hat red crown */}
      <path
        d="M71 84C68 54 90 34 118 37C138 39 152 54 156 76C132 68 96 70 71 84Z"
        fill="#E2736D"
        stroke="#4A2F26"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      {/* Floppy hat tip to the left */}
      <path
        d="M75 68C58 76 50 92 50 105C58 106 67 101 73 91"
        fill="#E2736D"
        stroke="#4A2F26"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      {/* Hat fluffy pom-pom */}
      <circle cx="48" cy="108" r="12" fill="#FFFAFB" stroke="#4A2F26" strokeWidth="3.3" />
      {/* Fluffy white hat brim */}
      <path
        d="M66 86C68 74 90 64 114 63C138 62 156 71 158 84C159 91 153 95 147 93C132 82 96 81 78 94C71 99 65 94 66 86Z"
        fill="#FFFAFB"
        stroke="#4A2F26"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />

      {/* Fluffy eyebrows */}
      <ellipse
        cx="97"
        cy="88"
        rx="7.5"
        ry="4"
        transform="rotate(-12 97 88)"
        fill="#FFFAFB"
        stroke="#4A2F26"
        strokeWidth="2.4"
      />
      <ellipse
        cx="127"
        cy="88"
        rx="7.5"
        ry="4"
        transform="rotate(12 127 88)"
        fill="#FFFAFB"
        stroke="#4A2F26"
        strokeWidth="2.4"
      />

      {/* Happy curved smiling eyes */}
      <path
        d="M91 101C94 95 101 95 104 101"
        stroke="#4A2F26"
        strokeWidth="3.4"
        strokeLinecap="round"
      />
      <path
        d="M120 101C123 95 130 95 133 101"
        stroke="#4A2F26"
        strokeWidth="3.4"
        strokeLinecap="round"
      />

      {/* Rosy cheeks */}
      <ellipse cx="87" cy="109" rx="7.5" ry="4.5" fill="#F5A49B" opacity="0.72" />
      <ellipse cx="137" cy="109" rx="7.5" ry="4.5" fill="#F5A49B" opacity="0.72" />

      {/* Big cloud-like white beard */}
      <path
        d="M72 108C70 128 84 148 112 150C140 152 154 132 152 108C144 120 129 124 112 124C95 124 80 120 72 108Z"
        fill="#FFFAFB"
        stroke="#4A2F26"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />

      {/* Happy little open mouth */}
      <path
        d="M106 116C108 123 116 123 118 116H106Z"
        fill="#DE6E75"
        stroke="#4A2F26"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />

      {/* Fluffy curled mustache */}
      <path
        d="M112 107C104 105 93 109 86 115C92 122 106 120 112 114C118 120 132 122 138 115C131 109 120 105 112 107Z"
        fill="#FFFAFB"
        stroke="#4A2F26"
        strokeWidth="3.1"
        strokeLinejoin="round"
      />

      {/* Cute round rosy nose */}
      <ellipse
        cx="112"
        cy="105"
        rx="8.5"
        ry="6.5"
        fill="#F49A8E"
        stroke="#4A2F26"
        strokeWidth="3"
      />
      <circle cx="109.5" cy="103" r="1.8" fill="#FFFAFB" opacity="0.85" />
    </svg>
  );
}
