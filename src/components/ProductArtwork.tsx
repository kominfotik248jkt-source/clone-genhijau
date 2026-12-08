import { useState } from 'react';
import { Leaf } from 'lucide-react';
import type { SvgIllustrationType } from '../data/genHijauData';

interface ProductArtworkProps {
  image?: string;
  svgIllustration?: SvgIllustrationType;
  alt: string;
  className?: string;
}

function CustomStudioSvg({ type }: { type: SvgIllustrationType }) {
  switch (type) {
    case 'tumbler-gen-hijau':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="tumblerGardenBg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#A9D487" />
              <stop offset="45%" stopColor="#6EA84F" />
              <stop offset="100%" stopColor="#265A2B" />
            </linearGradient>
            <linearGradient id="woodTable" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#C99968" />
              <stop offset="100%" stopColor="#A37246" />
            </linearGradient>
            <linearGradient id="bottleBody" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#1B1F23" />
              <stop offset="32%" stopColor="#3B4249" />
              <stop offset="68%" stopColor="#171A1E" />
              <stop offset="100%" stopColor="#0E1012" />
            </linearGradient>
          </defs>
          {/* Sunlit Garden Bokeh Backdrop */}
          <rect width="400" height="232" fill="url(#tumblerGardenBg)" />
          <circle cx="74" cy="64" r="36" fill="#E3F4B4" opacity="0.28" />
          <circle cx="322" cy="52" r="46" fill="#D4EE9A" opacity="0.22" />
          <circle cx="290" cy="146" r="28" fill="#8CD067" opacity="0.25" />
          <circle cx="116" cy="154" r="32" fill="#467C3A" opacity="0.35" />
          {/* Wooden Table */}
          <rect x="0" y="228" width="400" height="72" fill="url(#woodTable)" />
          <line x1="0" y1="228" x2="400" y2="228" stroke="#DFB484" strokeWidth="2" />
          <ellipse cx="200" cy="248" rx="64" ry="10" fill="#5D3E21" opacity="0.45" />
          {/* Tumbler Cap & Handle */}
          <path d="M180 34 C180 26, 220 26, 220 34" fill="none" stroke="#1A1D20" strokeWidth="6" strokeLinecap="round" />
          <rect x="172" y="38" width="56" height="22" rx="4" fill="#23282D" />
          <rect x="175" y="60" width="50" height="8" rx="2" fill="#3B4249" />
          {/* Bottle Body */}
          <path
            d="M168 68 C161 72, 158 80, 158 92 L158 232 C158 242, 165 247, 174 247 L226 247 C235 247, 242 242, 242 232 L242 92 C242 80, 239 72, 232 68 Z"
            fill="url(#bottleBody)"
          />
          {/* White Gen Hijau Emblem on Tumbler */}
          <circle cx="200" cy="146" r="20" fill="#FFFFFF" opacity="0.92" />
          <path d="M186 146 C192 138, 208 138, 214 146 C208 154, 192 154, 186 146 Z" fill="#1F8A38" />
          <path d="M178 134 C182 124, 192 122, 197 128" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
          <text x="200" y="182" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700" fontFamily="sans-serif">
            Gen Hijau
          </text>
        </svg>
      );

    case 'pot-tanaman-daur-ulang':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="potGardenBg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#BCE18E" />
              <stop offset="55%" stopColor="#77B155" />
              <stop offset="100%" stopColor="#2F6B33" />
            </linearGradient>
            <linearGradient id="coirPot" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#9E7650" />
              <stop offset="50%" stopColor="#BC926A" />
              <stop offset="100%" stopColor="#7D5A3B" />
            </linearGradient>
          </defs>
          <rect width="400" height="228" fill="url(#potGardenBg)" />
          <circle cx="92" cy="70" r="42" fill="#E6F5B7" opacity="0.3" />
          <circle cx="310" cy="90" r="38" fill="#D5EE9B" opacity="0.25" />
          <rect x="0" y="228" width="400" height="72" fill="#C29061" />
          <ellipse cx="200" cy="252" rx="70" ry="11" fill="#634224" opacity="0.4" />
          {/* Lush Plant Leaves */}
          <path d="M200 132 C176 90, 146 66, 134 76 C148 98, 174 114, 198 134 Z" fill="#237D36" />
          <path d="M202 132 C226 86, 256 62, 268 74 C252 96, 226 112, 204 134 Z" fill="#1A652A" />
          <path d="M200 132 C194 74, 200 40, 212 42 C216 70, 212 102, 202 132 Z" fill="#3CA44B" />
          <path d="M196 132 C164 112, 132 106, 126 118 C148 126, 172 130, 196 134 Z" fill="#52BA59" />
          <path d="M204 132 C236 110, 268 104, 274 116 C252 124, 228 128, 204 134 Z" fill="#46AE4F" />
          {/* Soil */}
          <ellipse cx="200" cy="134" rx="58" ry="10" fill="#3F2D1D" />
          {/* Recycled Kraft / Coir Pot */}
          <polygon points="140,134 260,134 244,248 156,248" fill="url(#coirPot)" stroke="#755436" strokeWidth="1.5" />
          {/* Twine Ribbon & Bow */}
          <rect x="143" y="156" width="114" height="7" rx="2" fill="#D9B78D" />
          <path d="M200 159 C184 146, 174 154, 188 163 Z" fill="#D9B78D" stroke="#A68259" strokeWidth="1" />
          <path d="M200 159 C216 146, 226 154, 212 163 Z" fill="#D9B78D" stroke="#A68259" strokeWidth="1" />
          {/* Hanging Tag */}
          <polygon points="178,176 200,164 222,176 222,222 178,222" fill="#F5ECD8" stroke="#B69971" strokeWidth="1.2" />
          <circle cx="200" cy="186" r="11" fill="#1F8A38" />
          <text x="200" y="210" textAnchor="middle" fill="#14532D" fontSize="9.5" fontWeight="700" fontFamily="sans-serif">
            Gen Hijau
          </text>
        </svg>
      );

    case 'keranjang-serbaguna':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="basketBg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#B4DC8A" />
              <stop offset="55%" stopColor="#72AB53" />
              <stop offset="100%" stopColor="#2D6630" />
            </linearGradient>
          </defs>
          <rect width="400" height="228" fill="url(#basketBg)" />
          <circle cx="80" cy="64" r="34" fill="#E4F4B4" opacity="0.28" />
          <circle cx="326" cy="76" r="44" fill="#D3EC99" opacity="0.25" />
          <rect x="0" y="228" width="400" height="72" fill="#C49365" />
          <ellipse cx="200" cy="248" rx="116" ry="12" fill="#634224" opacity="0.4" />
          {/* Basket Inner Rim */}
          <rect x="94" y="92" width="212" height="146" rx="10" fill="#D5B27C" stroke="#A37C49" strokeWidth="2" />
          <ellipse cx="200" cy="96" rx="96" ry="12" fill="#856235" />
          {/* Woven Texture */}
          {[0, 1, 2, 3, 4].map((row) =>
            [0, 1, 2, 3, 4, 5, 6].map((col) => (
              <rect
                key={`${row}-${col}`}
                x={106 + col * 27}
                y={108 + row * 24}
                width="23"
                height="18"
                rx="4"
                fill={(row + col) % 2 === 0 ? '#E4C696' : '#C39A62'}
                stroke="#A57E4B"
                strokeWidth="0.9"
              />
            ))
          )}
          {/* Wooden Gen Hijau Plaque */}
          <rect x="150" y="152" width="100" height="46" rx="4" fill="#FAF2DF" stroke="#A68255" strokeWidth="1.5" />
          <circle cx="200" cy="170" r="10" fill="#1F8A38" />
          <text x="200" y="191" textAnchor="middle" fill="#14532D" fontSize="10" fontWeight="700" fontFamily="sans-serif">
            Gen Hijau
          </text>
        </svg>
      );

    case 'pot-hdpe':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <rect width="400" height="300" fill="#EFF3EE" />
          <ellipse cx="200" cy="248" rx="92" ry="12" fill="#C9D4C8" opacity="0.55" />
          <polygon points="128,132 272,132 254,242 146,242" fill="#F2F3EE" stroke="#C6D0C5" strokeWidth="1.5" />
          <polygon points="122,126 278,126 274,136 126,136" fill="#FAFBF9" stroke="#C6D0C5" strokeWidth="1.5" />
          <polygon points="154,154 166,149 169,161 157,164" fill="#156228" />
          <polygon points="196,168 209,164 212,176 199,179" fill="#E67E22" />
          <polygon points="234,152 246,156 242,167 230,162" fill="#2E6F9E" />
          <polygon points="172,196 184,191 187,203 175,207" fill="#D9A434" />
          <polygon points="218,205 232,199 235,213 221,216" fill="#1E7E48" />
        </svg>
      );

    case 'pouch-anyaman':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <rect width="400" height="300" fill="#EFF3EE" />
          <rect x="100" y="96" width="200" height="134" rx="10" fill="#F8FAF7" stroke="#C2CCC1" strokeWidth="1.5" />
          {[0, 1, 2, 3, 4].map((row) =>
            [0, 1, 2, 3, 4, 5, 6].map((col) => (
              <rect
                key={`${row}-${col}`}
                x={116 + col * 24}
                y={110 + row * 22}
                width="21"
                height="18"
                rx="2"
                fill={(row + col) % 2 === 0 ? '#1E7E48' : '#D4DDD3'}
              />
            ))
          )}
        </svg>
      );

    case 'kartu-bibit':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="cardBg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#EFF3EE" />
              <stop offset="100%" stopColor="#DCE6DA" />
            </linearGradient>
          </defs>
          <rect width="400" height="300" fill="url(#cardBg)" />
          <ellipse cx="200" cy="245" rx="95" ry="9" fill="#C7D1C6" opacity="0.5" />
          <g transform="rotate(-8 200 155)">
            <rect x="135" y="54" width="84" height="178" rx="4" fill="#EAEBE3" stroke="#C5CEC3" strokeWidth="1.4" />
          </g>
          <g transform="rotate(5 215 155)">
            <rect x="176" y="56" width="88" height="184" rx="4" fill="#FAF9F4" stroke="#B9C5B7" strokeWidth="1.5" />
            <circle cx="220" cy="76" r="4.5" fill="#EFF3EE" stroke="#B7C2B5" strokeWidth="1.2" />
            <path d="M220 162 C220 132, 234 118, 240 118 C240 138, 230 156, 220 162 Z" fill="#1E7E48" />
            <path d="M220 162 C220 140, 206 128, 200 128 C200 144, 210 156, 220 162 Z" fill="#156228" />
            <line x1="220" y1="162" x2="220" y2="182" stroke="#156228" strokeWidth="1.5" />
          </g>
        </svg>
      );

    case 'pupuk-cair':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="pocBg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#EFF3EE" />
              <stop offset="100%" stopColor="#DCE6DA" />
            </linearGradient>
          </defs>
          <rect width="400" height="300" fill="url(#pocBg)" />
          <ellipse cx="200" cy="248" rx="76" ry="10" fill="#C7D1C6" opacity="0.55" />
          <rect x="180" y="52" width="40" height="18" rx="3" fill="#156228" />
          <rect x="184" y="70" width="32" height="16" fill="#D9DFD8" stroke="#BDC7BC" strokeWidth="1.2" />
          <path
            d="M184 86 L154 114 L154 236 C154 242, 159 246, 165 246 L235 246 C241 246, 246 242, 246 236 L246 114 L216 86 Z"
            fill="#F6F8F5"
            stroke="#BDC7BC"
            strokeWidth="1.5"
          />
          <path
            d="M156 138 L244 138 L244 235 C244 240, 240 244, 235 244 L165 244 C160 244, 156 240, 156 235 Z"
            fill="#5C4426"
            opacity="0.88"
          />
          <rect x="164" y="144" width="72" height="72" rx="4" fill="#FAFBF9" stroke="#C5CEC3" strokeWidth="1" />
          <rect x="164" y="144" width="72" height="18" rx="3" fill="#156228" />
        </svg>
      );
  }
}

export function ProductArtwork({ image, svgIllustration, alt, className = '' }: ProductArtworkProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (image && !imgFailed) {
    return (
      <img
        src={image}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setImgFailed(true)}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  if (svgIllustration) {
    return (
      <div className={`w-full h-full overflow-hidden bg-[#EFF3EE] ${className}`}>
        <CustomStudioSvg type={svgIllustration} />
      </div>
    );
  }

  return (
    <div
      className={`w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#EFF3EE] to-[#DCE8DA] text-[#156228] p-6 text-center ${className}`}
    >
      <Leaf className="w-8 h-8 opacity-75" />
      <span className="text-xs font-medium text-[#4A5A4E] line-clamp-2">{alt}</span>
    </div>
  );
}
