import React, { useId } from 'react';
import { AVATAR_HAIR_COLORS, AVATAR_SKINS } from '../data/catalog';
import type {
  AvatarHairColorKey,
  AvatarHairStyleKey,
  AvatarSkinKey,
} from '../types';

export interface AvatarSvgProps {
  skin: AvatarSkinKey;
  hairStyle?: AvatarHairStyleKey;
  hairColor?: AvatarHairColorKey;
  hat: string;
  outfit: string;
  accessory: string;
  background: string;
  mood?: 'happy' | 'cheer' | 'thinking';
  size?: number;
  className?: string;
}

export const AvatarSvg: React.FC<AvatarSvgProps> = ({
  skin,
  hairStyle = 'classic',
  hairColor = 'cocoa',
  hat,
  outfit,
  accessory,
  background,
  mood = 'happy',
  size = 136,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const skinP = AVATAR_SKINS[skin] || AVATAR_SKINS.peach;
  const hairP = AVATAR_HAIR_COLORS[hairColor] || AVATAR_HAIR_COLORS.cocoa;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 180 180"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`avatar-svg ${mood === 'cheer' ? 'is-cheering' : ''} ${className}`}
      role="img"
      aria-label="Explorer avatar"
    >
      <defs>
        <clipPath id={`frame-${uid}`}>
          <rect x="6" y="6" width="168" height="168" rx="40" />
        </clipPath>

        {/* Skin Gradient */}
        <radialGradient id={`skin-${uid}`} cx="44%" cy="34%" r="68%">
          <stop offset="0%" stopColor={skinP.highlight} />
          <stop offset="68%" stopColor={skinP.fill} />
          <stop offset="100%" stopColor={skinP.shade} />
        </radialGradient>

        {/* Hair Gradient */}
        <linearGradient id={`hair-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={hairP.highlight} />
          <stop offset="55%" stopColor={hairP.base} />
          <stop offset="100%" stopColor={hairP.dark} />
        </linearGradient>

        {/* Gold Metallic Gradient */}
        <linearGradient id={`gold-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFF3A8" />
          <stop offset="48%" stopColor="#F8B526" />
          <stop offset="100%" stopColor="#C47408" />
        </linearGradient>

        {/* Meadow Sky */}
        <linearGradient id={`sky-meadow-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#9EDDFB" />
          <stop offset="65%" stopColor="#DDF4FF" />
          <stop offset="100%" stopColor="#FFF7DA" />
        </linearGradient>

        {/* Beach Sky */}
        <linearGradient id={`sky-beach-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#72D3F8" />
          <stop offset="62%" stopColor="#C9F5FF" />
          <stop offset="100%" stopColor="#FFF3D2" />
        </linearGradient>

        {/* Treehouse Sunset */}
        <linearGradient id={`sky-tree-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FBC48A" />
          <stop offset="55%" stopColor="#FDE7C2" />
          <stop offset="100%" stopColor="#D99B66" />
        </linearGradient>

        {/* Galaxy Nebula */}
        <linearGradient id={`sky-galaxy-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#122142" />
          <stop offset="52%" stopColor="#234078" />
          <stop offset="100%" stopColor="#355B96" />
        </linearGradient>

        {/* Lantern / Sun Glow */}
        <radialGradient id={`glow-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFF7C2" stopOpacity="0.95" />
          <stop offset="55%" stopColor="#FFD166" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#FFD166" stopOpacity="0" />
        </radialGradient>

        {/* Cheek Blush */}
        <radialGradient id={`blush-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={skinP.cheek} stopOpacity="0.72" />
          <stop offset="100%" stopColor={skinP.cheek} stopOpacity="0" />
        </radialGradient>

        {/* Outfit Gradients */}
        <linearGradient id={`tee-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4B97DB" />
          <stop offset="100%" stopColor="#2663A0" />
        </linearGradient>
        <linearGradient id={`denim-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4C7EC2" />
          <stop offset="100%" stopColor="#2B5089" />
        </linearGradient>
        <linearGradient id={`hoodie-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#40C994" />
          <stop offset="100%" stopColor="#1D8A62" />
        </linearGradient>
        <linearGradient id={`cape-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F06853" />
          <stop offset="100%" stopColor="#B83223" />
        </linearGradient>
        <linearGradient id={`space-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#D7E3F1" />
        </linearGradient>
        <linearGradient id={`wiz-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3B6BE8" />
          <stop offset="100%" stopColor="#1B3587" />
        </linearGradient>
        <linearGradient id={`dino-hood-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#58C483" />
          <stop offset="100%" stopColor="#2B8450" />
        </linearGradient>
      </defs>

      <g clipPath={`url(#frame-${uid})`}>
        {/* === 1. SCENIC BACKGROUNDS === */}
        {background === 'bg_beach' ? (
          <>
            <rect x="6" y="6" width="168" height="168" fill={`url(#sky-beach-${uid})`} />
            <circle cx="140" cy="38" r="26" fill={`url(#glow-${uid})`} />
            <circle cx="140" cy="38" r="13" fill="#FFE066" />
            <ellipse cx="44" cy="38" rx="20" ry="8" fill="#FFFFFF" opacity="0.88" />
            <ellipse cx="58" cy="40" rx="14" ry="7" fill="#FFFFFF" opacity="0.88" />
            <path d="M6 116 Q48 104 94 116 T174 112 L174 174 L6 174 Z" fill="#1FB8AC" />
            <path d="M16 124 Q42 119 66 124 M110 122 Q138 117 164 123" stroke="#A7F3EE" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
            <path d="M6 138 Q62 128 118 140 T174 136 L174 174 L6 174 Z" fill="#F8DDA4" />
          </>
        ) : background === 'bg_treehouse' ? (
          <>
            <rect x="6" y="6" width="168" height="168" fill={`url(#sky-tree-${uid})`} />
            <circle cx="28" cy="36" r="34" fill="#EA8C42" opacity="0.45" />
            <circle cx="152" cy="34" r="36" fill="#D9623B" opacity="0.4" />
            <circle cx="142" cy="74" r="24" fill={`url(#glow-${uid})`} />
            <line x1="142" y1="6" x2="142" y2="66" stroke="#7A4B2A" strokeWidth="2" />
            <rect x="135" y="64" width="14" height="18" rx="6" fill="#FFE37D" stroke="#C97A18" strokeWidth="1.8" />
            <rect x="6" y="138" width="168" height="36" fill="#8C5835" />
            <line x1="6" y1="146" x2="174" y2="146" stroke="#6E4124" strokeWidth="2" />
          </>
        ) : background === 'bg_galaxy' ? (
          <>
            <rect x="6" y="6" width="168" height="168" fill={`url(#sky-galaxy-${uid})`} />
            <circle cx="38" cy="40" r="22" fill="#4C7BD9" opacity="0.22" />
            <circle cx="142" cy="38" r="14" fill="#F5A623" />
            <ellipse cx="142" cy="38" rx="24" ry="6" transform="rotate(-18 142 38)" stroke="#FDE68A" strokeWidth="2.8" fill="none" />
            <circle cx="32" cy="34" r="2.6" fill="#FFF3B0" />
            <circle cx="62" cy="24" r="1.8" fill="#FFFFFF" />
            <circle cx="106" cy="28" r="2.2" fill="#FFE066" />
            <circle cx="154" cy="76" r="2" fill="#BAE6FD" />
            <circle cx="26" cy="82" r="2.2" fill="#FFF3B0" />
            <path d="M6 142 Q90 122 174 142 L174 174 L6 174 Z" fill="#1B325E" />
          </>
        ) : (
          <>
            <rect x="6" y="6" width="168" height="168" fill={`url(#sky-meadow-${uid})`} />
            <circle cx="144" cy="38" r="28" fill={`url(#glow-${uid})`} />
            <circle cx="144" cy="38" r="13" fill="#FFD966" />
            <ellipse cx="44" cy="36" rx="20" ry="9" fill="#FFFFFF" opacity="0.92" />
            <ellipse cx="60" cy="38" rx="14" ry="7" fill="#FFFFFF" opacity="0.92" />
            <path d="M6 126 Q54 106 108 124 T174 118 L174 174 L6 174 Z" fill="#77C98A" />
            <path d="M6 144 Q86 130 174 146 L174 174 L6 174 Z" fill="#4BA868" />
            <circle cx="28" cy="146" r="3" fill="#FFFFFF" />
            <circle cx="28" cy="146" r="1.4" fill="#FFD166" />
            <circle cx="152" cy="144" r="3" fill="#FFFFFF" />
            <circle cx="152" cy="144" r="1.4" fill="#F48FB1" />
          </>
        )}

        {/* === 2. BACK ACCESSORIES (Wings, Jetpack, Cape) === */}
        {accessory === 'acc_wings' && (
          <g>
            <path
              d="M52 114 C14 82, 10 124, 46 134 C24 140, 26 160, 54 148 Z"
              fill="#F97316"
              stroke="#9A3412"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path
              d="M128 114 C166 82, 170 124, 134 134 C156 140, 154 160, 126 148 Z"
              fill="#F97316"
              stroke="#9A3412"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <circle cx="32" cy="112" r="5" fill="#FEF08A" />
            <circle cx="148" cy="112" r="5" fill="#FEF08A" />
            <circle cx="38" cy="142" r="3.5" fill="#FDE68A" />
            <circle cx="142" cy="142" r="3.5" fill="#FDE68A" />
          </g>
        )}

        {accessory === 'acc_jetpack' && (
          <g>
            <rect x="36" y="102" width="18" height="42" rx="8" fill="#0EA5E9" stroke="#0369A1" strokeWidth="2.5" />
            <rect x="41" y="108" width="5" height="24" rx="2.5" fill="#BAE6FD" opacity="0.7" />
            <rect x="126" y="102" width="18" height="42" rx="8" fill="#0EA5E9" stroke="#0369A1" strokeWidth="2.5" />
            <rect x="131" y="108" width="5" height="24" rx="2.5" fill="#BAE6FD" opacity="0.7" />
            <path d="M40 144 L45 162 L50 144 Z" fill="#F97316" />
            <path d="M42.5 144 L45 154 L47.5 144 Z" fill="#FEF08A" />
            <path d="M130 144 L135 162 L140 144 Z" fill="#F97316" />
            <path d="M132.5 144 L135 154 L137.5 144 Z" fill="#FEF08A" />
          </g>
        )}

        {outfit === 'outfit_cape' && (
          <path d="M52 116 L28 174 L152 174 L128 116 Z" fill={`url(#cape-${uid})`} />
        )}

        {/* === 3. BACK HAIR (Style-specific) === */}
        {hairStyle === 'puffs' && (
          <g>
            <circle cx="44" cy="56" r="20" fill={`url(#hair-${uid})`} />
            <circle cx="136" cy="56" r="20" fill={`url(#hair-${uid})`} />
            <ellipse cx="38" cy="48" rx="6" ry="4" fill={hairP.highlight} opacity="0.45" />
            <ellipse cx="130" cy="48" rx="6" ry="4" fill={hairP.highlight} opacity="0.45" />
          </g>
        )}
        {hairStyle === 'curly' && (
          <g fill={`url(#hair-${uid})`}>
            <circle cx="50" cy="60" r="18" />
            <circle cx="130" cy="60" r="18" />
            <circle cx="44" cy="84" r="16" />
            <circle cx="136" cy="84" r="16" />
            <circle cx="56" cy="102" r="14" />
            <circle cx="124" cy="102" r="14" />
            <ellipse cx="90" cy="68" rx="44" ry="38" />
          </g>
        )}
        {hairStyle === 'bob' && (
          <path
            d="M44 74 C42 40, 138 40, 136 74 L138 112 C130 118, 118 114, 114 106 L66 106 C62 114, 50 118, 42 112 Z"
            fill={`url(#hair-${uid})`}
          />
        )}
        {hairStyle === 'braids' && (
          <g>
            <ellipse cx="90" cy="70" rx="42" ry="36" fill={`url(#hair-${uid})`} />
            {/* Left braid */}
            <circle cx="50" cy="102" r="9" fill={`url(#hair-${uid})`} />
            <circle cx="48" cy="116" r="8.5" fill={`url(#hair-${uid})`} />
            <circle cx="46" cy="129" r="7.5" fill={`url(#hair-${uid})`} />
            <rect x="41" y="133" width="10" height="4" rx="2" fill="#F5A623" />
            {/* Right braid */}
            <circle cx="130" cy="102" r="9" fill={`url(#hair-${uid})`} />
            <circle cx="132" cy="116" r="8.5" fill={`url(#hair-${uid})`} />
            <circle cx="134" cy="129" r="7.5" fill={`url(#hair-${uid})`} />
            <rect x="129" y="133" width="10" height="4" rx="2" fill="#F5A623" />
          </g>
        )}
        {(hairStyle === 'classic' || hairStyle === 'spiky') && (
          <ellipse cx="90" cy="70" rx="41" ry="37" fill={`url(#hair-${uid})`} />
        )}

        {/* === 4. TORSO & DETAILED OUTFITS === */}
        {outfit === 'outfit_overalls' ? (
          <g>
            <path d="M48 174 C50 132, 64 116, 90 116 C116 116, 130 132, 132 174 Z" fill="#FFF4D9" />
            <path d="M54 134 H126 M52 146 H128" stroke="#F0A878" strokeWidth="4" opacity="0.65" />
            <path d="M62 132 L118 132 L124 174 L56 174 Z" fill={`url(#denim-${uid})`} />
            <rect x="65" y="116" width="11" height="24" rx="4" fill={`url(#denim-${uid})`} />
            <rect x="104" y="116" width="11" height="24" rx="4" fill={`url(#denim-${uid})`} />
            <circle cx="70.5" cy="136" r="3.6" fill={`url(#gold-${uid})`} />
            <circle cx="109.5" cy="136" r="3.6" fill={`url(#gold-${uid})`} />
            <rect x="76" y="146" width="28" height="16" rx="5" fill="#234375" opacity="0.35" stroke="#9CC2F0" strokeWidth="1.4" strokeDasharray="3 2" />
          </g>
        ) : outfit === 'outfit_hoodie' ? (
          <g>
            <path d="M46 174 C48 130, 62 114, 90 114 C118 114, 132 130, 134 174 Z" fill={`url(#hoodie-${uid})`} />
            <path d="M66 116 Q90 134 114 116" stroke="#16684A" strokeWidth="5" fill="none" strokeLinecap="round" />
            <line x1="80" y1="125" x2="78" y2="144" stroke="#E6FFF4" strokeWidth="2.8" strokeLinecap="round" />
            <line x1="100" y1="125" x2="102" y2="144" stroke="#E6FFF4" strokeWidth="2.8" strokeLinecap="round" />
            <path
              d="M90 136 L93.2 143.5 L101.2 144 L95 149 L97 157 L90 152.5 L83 157 L85 149 L78.8 144 L86.8 143.5 Z"
              fill={`url(#gold-${uid})`}
            />
          </g>
        ) : outfit === 'outfit_cape' ? (
          <g>
            <path d="M48 174 C50 130, 64 114, 90 114 C116 114, 130 130, 132 174 Z" fill="#2753B5" />
            <path d="M64 118 Q90 130 116 118" stroke={`url(#gold-${uid})`} strokeWidth="4" fill="none" strokeLinecap="round" />
            <circle cx="90" cy="125" r="6" fill={`url(#gold-${uid})`} />
            <circle cx="90" cy="148" r="13" fill={`url(#gold-${uid})`} />
            <path d="M90 139 L92.6 145.2 L99 145.6 L94 149.8 L95.6 156 L90 152.4 L84.4 156 L86 149.8 L81 145.6 L87.4 145.2 Z" fill="#D9483B" />
          </g>
        ) : outfit === 'outfit_space' ? (
          <g>
            <path d="M46 174 C48 130, 62 114, 90 114 C118 114, 132 130, 134 174 Z" fill={`url(#space-${uid})`} stroke="#B8C9DC" strokeWidth="2.2" />
            <ellipse cx="90" cy="118" rx="22" ry="6" fill="#0284C7" />
            <rect x="70" y="134" width="40" height="24" rx="7" fill="#0F4C81" stroke="#38BDF8" strokeWidth="2" />
            <circle cx="80" cy="146" r="3.8" fill="#FBBF24" />
            <circle cx="91" cy="146" r="3.8" fill="#4ADE80" />
            <rect x="99" y="141" width="5" height="10" rx="2" fill="#F87171" />
          </g>
        ) : (
          <g>
            <path d="M48 174 C50 132, 64 116, 90 116 C116 116, 130 132, 132 174 Z" fill={`url(#tee-${uid})`} />
            <path d="M74 117 Q90 128 106 117" stroke="#A6D5FA" strokeWidth="4" fill="none" strokeLinecap="round" />
            <path
              d="M90 134 L93.4 141.6 L101.6 142.2 L95.3 147.4 L97.3 155.4 L90 151 L82.7 155.4 L84.7 147.4 L78.4 142.2 L86.6 141.6 Z"
              fill={`url(#gold-${uid})`}
            />
          </g>
        )}

        {/* Scarf Accessory */}
        {accessory === 'acc_scarf' && (
          <g>
            <rect x="64" y="109" width="52" height="16" rx="8" fill="#E85D4A" stroke="#B63626" strokeWidth="1.8" />
            <rect x="74" y="110" width="8" height="14" fill="#FFD166" />
            <rect x="96" y="110" width="8" height="14" fill="#FFD166" />
            <rect x="102" y="120" width="14" height="28" rx="6" fill="#E85D4A" stroke="#B63626" strokeWidth="1.8" />
            <rect x="103" y="132" width="12" height="5" fill="#FFD166" />
          </g>
        )}

        {/* === 5. NECK, EARS & FACE === */}
        <rect x="81" y="102" width="18" height="18" rx="7" fill={skinP.shade} />
        <ellipse cx="90" cy="108" rx="11" ry="4" fill="#2B241D" opacity="0.12" />

        {/* Ears */}
        <circle cx="52" cy="84" r="10" fill={`url(#skin-${uid})`} />
        <circle cx="52" cy="84" r="5" fill={skinP.shade} opacity="0.45" />
        <circle cx="128" cy="84" r="10" fill={`url(#skin-${uid})`} />
        <circle cx="128" cy="84" r="5" fill={skinP.shade} opacity="0.45" />

        {/* Head */}
        <circle cx="90" cy="82" r="36" fill={`url(#skin-${uid})`} />

        {/* Soft Airbrushed Cheeks */}
        <ellipse cx="67" cy="91" rx="9" ry="6" fill={`url(#blush-${uid})`} />
        <ellipse cx="113" cy="91" rx="9" ry="6" fill={`url(#blush-${uid})`} />

        {/* Eyebrows */}
        <path
          d={mood === 'thinking' ? 'M67 69 Q74 66 80 69' : 'M67 68 Q74 64 81 67'}
          stroke={hairP.dark}
          strokeWidth="2.8"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d={mood === 'thinking' ? 'M100 67 Q107 62 114 66' : 'M99 67 Q106 64 113 68'}
          stroke={hairP.dark}
          strokeWidth="2.8"
          strokeLinecap="round"
          fill="none"
        />

        {/* Expressive Storybook Eyes */}
        {mood === 'cheer' ? (
          <>
            <path d="M68 81 Q75 73 82 81" stroke="#2B241D" strokeWidth="3.6" strokeLinecap="round" fill="none" />
            <path d="M98 81 Q105 73 112 81" stroke="#2B241D" strokeWidth="3.6" strokeLinecap="round" fill="none" />
          </>
        ) : (
          <>
            <ellipse cx="75" cy="80" rx="5.5" ry="6.2" fill="#2B241D" />
            <ellipse cx="105" cy="80" rx="5.5" ry="6.2" fill="#2B241D" />
            <circle cx="75" cy="81.5" r="3" fill="#4A3528" />
            <circle cx="105" cy="81.5" r="3" fill="#4A3528" />
            <circle cx="73.2" cy="77.5" r="2.1" fill="#FFFFFF" />
            <circle cx="103.2" cy="77.5" r="2.1" fill="#FFFFFF" />
            <circle cx="77.2" cy="82.5" r="1" fill="#FFFFFF" />
            <circle cx="107.2" cy="82.5" r="1" fill="#FFFFFF" />
          </>
        )}

        {/* Cute Button Nose */}
        <path d="M88 87 Q90 89.5 92 87" stroke={skinP.shade} strokeWidth="2.4" strokeLinecap="round" fill="none" />

        {/* Mouth */}
        {mood === 'cheer' ? (
          <g>
            <path d="M77 95 Q90 109 103 95 Z" fill="#D94B43" stroke="#2B241D" strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M84 102 Q90 106 96 102" fill="#F8A3A0" />
          </g>
        ) : mood === 'thinking' ? (
          <path d="M83 98 Q90 95 97 98" stroke="#2B241D" strokeWidth="3" strokeLinecap="round" fill="none" />
        ) : (
          <path d="M79 95 Q90 104 101 95" stroke="#2B241D" strokeWidth="3" strokeLinecap="round" fill="none" />
        )}

        {/* === 6. FRONT HAIR / BANGS === */}
        {hairStyle === 'spiky' ? (
          <path
            d="M52 72 C52 50, 68 42, 78 44 L86 34 L94 45 L106 36 L112 48 C122 50, 128 60, 128 72 C118 60, 108 58, 96 62 L90 54 L80 62 C68 58, 60 62, 52 72 Z"
            fill={`url(#hair-${uid})`}
          />
        ) : hairStyle === 'curly' ? (
          <g fill={`url(#hair-${uid})`}>
            <circle cx="62" cy="56" r="12" />
            <circle cx="78" cy="50" r="13" />
            <circle cx="96" cy="49" r="13" />
            <circle cx="114" cy="55" r="12" />
          </g>
        ) : (
          <>
            <path
              d="M53 74 C55 46, 78 38, 98 42 C116 45, 126 56, 127 74 C118 62, 106 58, 92 61 C78 64, 65 62, 53 74 Z"
              fill={`url(#hair-${uid})`}
            />
            <path
              d="M68 50 Q86 44 104 50"
              stroke={hairP.highlight}
              strokeWidth="3.5"
              strokeLinecap="round"
              opacity="0.45"
              fill="none"
            />
          </>
        )}

        {/* === 7. GLASSES ACCESSORY === */}
        {accessory === 'acc_glasses' && (
          <g>
            <circle cx="75" cy="80" r="11" fill="#FFFFFF" fillOpacity="0.22" stroke={`url(#gold-${uid})`} strokeWidth="3.4" />
            <circle cx="105" cy="80" r="11" fill="#FFFFFF" fillOpacity="0.22" stroke={`url(#gold-${uid})`} strokeWidth="3.4" />
            <line x1="86" y1="80" x2="94" y2="80" stroke={`url(#gold-${uid})`} strokeWidth="3.4" />
            <path d="M68 75 L73 72" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" opacity="0.8" />
            <path d="M98 75 L103 72" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" opacity="0.8" />
          </g>
        )}

        {/* === 8. DETAILED HATS === */}
        {hat === 'hat_cap' && (
          <g>
            <path d="M52 60 C54 34, 126 34, 128 60 Z" fill="#EF6C57" />
            <path d="M74 59 C76 37, 104 37, 106 59 Z" fill="#FFD166" />
            <circle cx="90" cy="37" r="4" fill="#2B59C3" />
            <path d="M50 60 Q94 52 138 64 Q128 71 92 65 Q62 65 50 60 Z" fill="#2554B8" />
          </g>
        )}

        {hat === 'hat_cat' && (
          <g>
            <path d="M55 60 C59 38, 121 38, 125 60" stroke="#EC6FA3" strokeWidth="6" fill="none" strokeLinecap="round" />
            <polygon points="56,52 50,24 76,40" fill="#F48FB1" stroke="#DB2777" strokeWidth="2.2" strokeLinejoin="round" />
            <polygon points="59,48 55,32 70,41" fill="#FDE2EE" />
            <polygon points="124,52 130,24 104,40" fill="#F48FB1" stroke="#DB2777" strokeWidth="2.2" strokeLinejoin="round" />
            <polygon points="121,48 125,32 110,41" fill="#FDE2EE" />
            <circle cx="90" cy="43" r="4.5" fill={`url(#gold-${uid})`} />
          </g>
        )}

        {hat === 'hat_flower' && (
          <g>
            <path d="M54 58 Q90 46 126 58" stroke="#389A63" strokeWidth="7" strokeLinecap="round" fill="none" />
            {[62, 80, 100, 118].map((cx, i) => (
              <g key={cx} transform={`translate(${cx}, ${i === 1 || i === 2 ? 50 : 55})`}>
                <circle cx="0" cy="-5" r="4" fill="#FFFFFF" />
                <circle cx="5" cy="0" r="4" fill="#FFFFFF" />
                <circle cx="0" cy="5" r="4" fill="#FFFFFF" />
                <circle cx="-5" cy="0" r="4" fill="#FFFFFF" />
                <circle cx="0" cy="0" r="3.6" fill={i % 2 === 0 ? '#FFD166' : '#F472B6'} />
              </g>
            ))}
          </g>
        )}

        {hat === 'hat_dino' && (
          <g>
            <path d="M50 62 C50 28, 130 28, 130 62 Z" fill={`url(#dino-hood-${uid})`} />
            <polygon points="68,35 76,18 84,33" fill={`url(#gold-${uid})`} />
            <polygon points="86,32 95,15 103,33" fill={`url(#gold-${uid})`} />
            <polygon points="105,37 115,24 120,42" fill={`url(#gold-${uid})`} />
            <circle cx="68" cy="48" r="5" fill="#FFFFFF" />
            <circle cx="68" cy="48" r="2.5" fill="#1F2937" />
            <circle cx="112" cy="48" r="5" fill="#FFFFFF" />
            <circle cx="112" cy="48" r="2.5" fill="#1F2937" />
          </g>
        )}

        {hat === 'hat_wizard' && (
          <g>
            <ellipse cx="90" cy="56" rx="46" ry="11" fill="#172E6E" />
            <path d="M60 55 L92 8 L120 55 Z" fill={`url(#wiz-${uid})`} />
            <path d="M63 51 Q90 57 117 51" stroke={`url(#gold-${uid})`} strokeWidth="5" fill="none" />
            <path d="M88 26 L90.6 31.5 L96.5 32 L92 35.8 L93.4 41.5 L88 38.4 L82.6 41.5 L84 35.8 L79.5 32 L85.4 31.5 Z" fill={`url(#gold-${uid})`} />
            <circle cx="104" cy="43" r="2.4" fill="#FEF08A" />
          </g>
        )}

        {hat === 'hat_crown' && (
          <g>
            <path
              d="M60 56 L62 28 L78 42 L90 20 L102 42 L118 28 L120 56 Z"
              fill={`url(#gold-${uid})`}
              stroke="#A15C07"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <circle cx="90" cy="43" r="4.5" fill="#EF4444" stroke="#FFF3A8" strokeWidth="1.2" />
            <circle cx="72" cy="46" r="3.4" fill="#38BDF8" stroke="#FFF3A8" strokeWidth="1" />
            <circle cx="108" cy="46" r="3.4" fill="#34D399" stroke="#FFF3A8" strokeWidth="1" />
          </g>
        )}

        {hat === 'hat_astro' && (
          <g>
            <circle
              cx="90"
              cy="80"
              r="47"
              fill="#BAE6FD"
              fillOpacity="0.18"
              stroke="#E2E8F0"
              strokeWidth="5.5"
            />
            <path d="M58 56 Q70 43 86 43" stroke="#FFFFFF" strokeWidth="4.2" strokeLinecap="round" opacity="0.82" />
            <rect x="40" y="74" width="8" height="14" rx="4" fill="#0EA5E9" />
            <rect x="132" y="74" width="8" height="14" rx="4" fill="#0EA5E9" />
          </g>
        )}

        {/* === 9. FRONT ACCESSORY: MAGIC WAND === */}
        {accessory === 'acc_wand' && (
          <g>
            <circle cx="148" cy="100" r="18" fill={`url(#glow-${uid})`} />
            <line x1="134" y1="154" x2="147" y2="104" stroke="#8C4E22" strokeWidth="5" strokeLinecap="round" />
            <path
              d="M148 84 L152 93.5 L162 94 L154.2 100.8 L156.8 110.8 L148 105.2 L139.2 110.8 L141.8 100.8 L134 94 L144 93.5 Z"
              fill={`url(#gold-${uid})`}
              stroke="#B45309"
              strokeWidth="1.8"
            />
          </g>
        )}
      </g>

      {/* Storybook Frame */}
      <rect
        x="6"
        y="6"
        width="168"
        height="168"
        rx="40"
        stroke="#FFFFFF"
        strokeWidth="5.5"
      />
    </svg>
  );
};
