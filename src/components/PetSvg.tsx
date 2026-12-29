import React from 'react';
import { PET_SPECIES, getPetLevelTier } from '../data/catalog';

export interface PetSvgProps {
  speciesId: string;
  mood?: 'idle' | 'cheer';
  size?: number;
  level?: number;
  className?: string;
}

export const PetSvg: React.FC<PetSvgProps> = ({
  speciesId,
  mood = 'idle',
  size = 96,
  level,
  className = '',
}) => {
  const cheering = mood === 'cheer';
  const meta = PET_SPECIES.find((p) => p.id === speciesId);
  const bgTint = meta?.bgTint || '#FFF8E6';
  const tierInfo = typeof level === 'number' ? getPetLevelTier(level) : null;

  return (
    <div
      className={`pet-art-frame ${cheering ? 'is-cheering' : ''} ${
        tierInfo ? `pet-tier-${tierInfo.tier}` : ''
      } ${className}`}
      style={{
        width: size,
        height: size,
        backgroundColor: bgTint,
      }}
      role="img"
      aria-label={
        meta
          ? `${meta.name} the ${meta.speciesLabel}${level ? `, Level ${level}` : ''}`
          : `${speciesId} virtual pet`
      }
    >
      <img
        src={`/art/pets/${speciesId}.webp`}
        alt={meta ? `${meta.name} the ${meta.speciesLabel}` : speciesId}
        width={size}
        height={size}
        loading="lazy"
        draggable={false}
        className="pet-art-img"
      />
      {typeof level === 'number' && level > 0 && (
        <span
          className={`pet-level-pill pet-tier-${tierInfo?.tier || 'starter'}`}
          title={tierInfo ? `Level ${level} · ${tierInfo.title}` : `Level ${level}`}
        >
          {level >= 10 ? '👑 MAX' : level >= 5 ? `⭐ Lv.${level}` : `Lv.${level}`}
        </span>
      )}
      {cheering && (
        <span className="pet-cheer-burst" aria-hidden="true">
          ✨
        </span>
      )}
    </div>
  );
};
