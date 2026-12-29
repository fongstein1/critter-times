import React, { useState, useEffect } from 'react';
import {
  Heart,
  Sparkles,
  Star,
  Cookie,
  ShoppingBag,
  Check,
  ArrowUpCircle,
  Trees,
  Award,
  PawPrint,
  Shirt,
} from 'lucide-react';
import type {
  AvatarHairColorKey,
  AvatarHairStyleKey,
  AvatarSkinKey,
  KidProfile,
  ProfilePet,
} from '../types';
import {
  AVATAR_HAIR_COLORS,
  AVATAR_HAIR_STYLES,
  AVATAR_ITEMS,
  AVATAR_SKINS,
  PET_MAX_LEVEL,
  PET_SPECIES,
  getPetLevelTier,
  getPetXpProgress,
} from '../data/catalog';
import { playPetSound, playSwitchSound } from '../utils/sound';
import { AvatarSvg } from './AvatarSvg';
import { PetSvg } from './PetSvg';

interface SanctuaryViewProps {
  profile: KidProfile;
  adoptedPets: ProfilePet[];
  isBusy: boolean;
  onUpdateProfile: (patch: Partial<KidProfile>) => Promise<void>;
  onCarePet: (
    pet: ProfilePet,
    action: 'pet' | 'feed' | 'levelup'
  ) => Promise<void>;
  onPetAllZoo: (zooPets: ProfilePet[]) => Promise<void>;
  onRenamePet: (pet: ProfilePet, newName: string) => Promise<void>;
  onOpenShop: () => void;
}

const PET_ZOO_REACTIONS = [
  'loves belly rubs!',
  'did a happy little twirl!',
  'giggled and booped your hand!',
  'wagged happily in the meadow!',
  'snuggled right up to you!',
];

export const SanctuaryView: React.FC<SanctuaryViewProps> = ({
  profile,
  adoptedPets,
  isBusy,
  onUpdateProfile,
  onCarePet,
  onPetAllZoo,
  onRenamePet,
  onOpenShop,
}) => {
  const [subTab, setSubTab] = useState<'pets' | 'closet'>('pets');
  const [nameDraft, setNameDraft] = useState(profile.displayName);
  const [cheeringPetIds, setCheeringPetIds] = useState<Record<string, boolean>>(
    {}
  );
  const [zooBubble, setZooBubble] = useState<string>(
    'Tap any critter in the Petting Zoo to pet them, feed treats, or level them up!'
  );
  const [editingPetId, setEditingPetId] = useState<string | null>(null);
  const [petNameDraft, setPetNameDraft] = useState('');

  useEffect(() => {
    setNameDraft(profile.displayName);
  }, [profile.profileId, profile.displayName]);

  const ownedSet = new Set(profile.ownedItems);
  const ownedHats = AVATAR_ITEMS.filter(
    (i) => i.category === 'hat' && ownedSet.has(i.id)
  );
  const ownedOutfits = AVATAR_ITEMS.filter(
    (i) => i.category === 'outfit' && ownedSet.has(i.id)
  );
  const ownedAccessories = AVATAR_ITEMS.filter(
    (i) => i.category === 'accessory' && ownedSet.has(i.id)
  );
  const ownedBackgrounds = AVATAR_ITEMS.filter(
    (i) => i.category === 'background' && ownedSet.has(i.id)
  );

  const equippedBuddy = adoptedPets.find(
    (p) => p.speciesId === profile.activePetId
  );
  const pettingZooPets = adoptedPets.filter(
    (p) => p.speciesId !== profile.activePetId
  );

  const triggerPetCheer = (speciesIds: string[]) => {
    setCheeringPetIds((prev) => {
      const next = { ...prev };
      speciesIds.forEach((id) => {
        next[id] = true;
      });
      return next;
    });
    window.setTimeout(() => {
      setCheeringPetIds((prev) => {
        const next = { ...prev };
        speciesIds.forEach((id) => {
          delete next[id];
        });
        return next;
      });
    }, 950);
  };

  const renderPetCard = (pet: ProfilePet, isBuddy: boolean) => {
    const meta = PET_SPECIES.find((s) => s.id === pet.speciesId);
    if (!meta) return null;
    const isEditing = editingPetId === pet.speciesId;
    const tier = getPetLevelTier(pet.level);
    const xp = getPetXpProgress(pet.treatsGiven, pet.level);
    const isCheering = Boolean(cheeringPetIds[pet.speciesId]);

    return (
      <article
        key={pet.speciesId}
        className={`adopted-pet-card ${isBuddy ? 'is-buddy' : 'is-zoo-critter'}`}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
            gap: 6,
          }}
        >
          <span
            className="level-pill"
            style={{
              backgroundColor: isBuddy ? '#fff0c2' : '#eaf7ef',
              color: isBuddy ? '#8b5400' : '#257347',
              fontSize: '0.73rem',
              padding: '3px 9px',
            }}
          >
            {isBuddy ? (
              <>
                <Star size={12} fill="#f5a623" /> Equipped Buddy
              </>
            ) : (
              <>
                <Trees size={12} /> Petting Zoo
              </>
            )}
          </span>
          <span
            style={{
              fontSize: '0.74rem',
              fontWeight: 900,
              color: tier.accent,
            }}
          >
            {tier.title}
          </span>
        </div>

        {/* Clickable Portrait for Instant Petting! */}
        <button
          type="button"
          className="pet-tap-target"
          disabled={isBusy}
          title={`Tap to pet ${pet.nickname}!`}
          onClick={async () => {
            playPetSound(profile.soundEnabled);
            triggerPetCheer([pet.speciesId]);
            const reaction =
              PET_ZOO_REACTIONS[
                Math.floor(Math.random() * PET_ZOO_REACTIONS.length)
              ];
            setZooBubble(`${pet.nickname} ${reaction}`);
            await onCarePet(pet, 'pet');
          }}
        >
          <PetSvg
            speciesId={pet.speciesId}
            mood={isCheering ? 'cheer' : 'idle'}
            size={isBuddy ? 124 : 108}
            level={pet.level}
          />
          {isCheering && <span className="zoo-heart-pop">❤️</span>}
        </button>

        {isEditing ? (
          <div style={{ display: 'flex', gap: 6, width: '100%' }}>
            <input
              type="text"
              className="name-input"
              maxLength={24}
              value={petNameDraft}
              onChange={(e) => setPetNameDraft(e.target.value)}
            />
            <button
              type="button"
              className="mini-btn mini-btn-primary"
              onClick={async () => {
                if (petNameDraft.trim()) {
                  await onRenamePet(pet, petNameDraft.trim());
                }
                setEditingPetId(null);
              }}
            >
              Save
            </button>
          </div>
        ) : (
          <div>
            <h3 className="catalog-name">{pet.nickname}</h3>
            <div
              style={{
                fontSize: '0.8rem',
                fontWeight: 800,
                color: '#7a7066',
              }}
            >
              {meta.speciesLabel} · Lv.{pet.level}/{PET_MAX_LEVEL}{' '}
              <button
                type="button"
                style={{
                  border: 'none',
                  background: 'transparent',
                  color: '#2563eb',
                  fontWeight: 800,
                  fontSize: '0.78rem',
                  padding: 0,
                  cursor: 'pointer',
                }}
                onClick={() => {
                  setEditingPetId(pet.speciesId);
                  setPetNameDraft(pet.nickname);
                }}
              >
                Rename
              </button>
            </div>
          </div>
        )}

        {/* Critter Level-Up XP Bar */}
        <div style={{ width: '100%' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '0.75rem',
              fontWeight: 800,
              color: '#63574a',
              marginBottom: 4,
            }}
          >
            <span>{xp.isMax ? 'Max Level Reached!' : `Next Level (Lv.${pet.level + 1})`}</span>
            <span>
              {xp.isMax ? '👑 MAX' : `${xp.currentInLevel}/${xp.neededForNext} XP`}
            </span>
          </div>
          <div className="progress-bar-outer">
            <div
              className="progress-bar-inner"
              style={{
                width: `${xp.percent}%`,
                backgroundColor: xp.isMax ? '#f5a623' : '#2f7ec4',
              }}
            />
          </div>
        </div>

        {/* Happiness Bar */}
        <div style={{ width: '100%' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '0.75rem',
              fontWeight: 800,
              color: '#63574a',
              marginBottom: 4,
            }}
          >
            <span>Happiness</span>
            <span>{pet.happiness}%</span>
          </div>
          <div className="progress-bar-outer">
            <div
              className="progress-bar-inner"
              style={{
                width: `${pet.happiness}%`,
                backgroundColor: '#e85d4a',
              }}
            />
          </div>
        </div>

        <div className="pet-actions-row">
          <button
            type="button"
            className="mini-btn"
            disabled={isBusy}
            onClick={async () => {
              playPetSound(profile.soundEnabled);
              triggerPetCheer([pet.speciesId]);
              const reaction =
                PET_ZOO_REACTIONS[
                  Math.floor(Math.random() * PET_ZOO_REACTIONS.length)
                ];
              setZooBubble(`${pet.nickname} ${reaction}`);
              await onCarePet(pet, 'pet');
            }}
          >
            <Heart size={14} color="#e85d4a" /> Pet
          </button>

          <button
            type="button"
            className="mini-btn mini-btn-gold"
            disabled={isBusy || profile.starCoins < 5}
            title="Feed a treat (+1 XP, +20% Happiness)"
            onClick={async () => {
              triggerPetCheer([pet.speciesId]);
              setZooBubble(`${pet.nickname} munched on ${meta.favoriteTreat}!`);
              await onCarePet(pet, 'feed');
            }}
          >
            <Cookie size={14} /> Treat (5 ⭐)
          </button>

          {!xp.isMax && (
            <button
              id={`levelup-pet-${pet.speciesId}`}
              type="button"
              className="mini-btn mini-btn-levelup"
              disabled={isBusy || profile.starCoins < 10}
              title={`Level up ${pet.nickname} right away to Lv.${pet.level + 1}!`}
              onClick={async () => {
                triggerPetCheer([pet.speciesId]);
                setZooBubble(
                  `🎉 ${pet.nickname} leveled up to Lv.${pet.level + 1}!`
                );
                await onCarePet(pet, 'levelup');
              }}
            >
              <ArrowUpCircle size={14} /> Level Up (10 ⭐)
            </button>
          )}

          {isBuddy ? (
            <button
              type="button"
              className="mini-btn"
              disabled={isBusy}
              onClick={() => onUpdateProfile({ activePetId: '' })}
            >
              <Trees size={14} color="#257347" /> Send to Zoo
            </button>
          ) : (
            <button
              type="button"
              className="mini-btn mini-btn-primary"
              disabled={isBusy}
              onClick={() => onUpdateProfile({ activePetId: pet.speciesId })}
            >
              <Award size={14} /> Equip Buddy
            </button>
          )}
        </div>
      </article>
    );
  };

  return (
    <div className="sanctuary-wrap">
      <div className="sanctuary-subtabs" role="tablist" aria-label="Sanctuary sections">
        <button
          id="sanctuary-tab-pets"
          type="button"
          role="tab"
          aria-selected={subTab === 'pets'}
          className={`sanctuary-subtab ${subTab === 'pets' ? 'is-active' : ''}`}
          onClick={() => {
            playSwitchSound(profile.soundEnabled);
            setSubTab('pets');
          }}
        >
          <PawPrint size={16} /> Critters &amp; Petting Zoo ({adoptedPets.length})
        </button>
        <button
          id="sanctuary-tab-closet"
          type="button"
          role="tab"
          aria-selected={subTab === 'closet'}
          className={`sanctuary-subtab ${subTab === 'closet' ? 'is-active' : ''}`}
          onClick={() => {
            playSwitchSound(profile.soundEnabled);
            setSubTab('closet');
          }}
        >
          <Shirt size={16} /> Explorer Closet
        </button>
      </div>

      <div className={`sanctuary-grid is-view-${subTab}`}>
        {/* Explorer Closet */}
        <section className={`wardrobe-card ${subTab === 'closet' ? 'is-visible-panel' : 'is-hidden-panel'}`}>
        <div style={{ textAlign: 'center' }}>
          <h2 className="section-title" style={{ fontSize: '1.45rem' }}>
            {profile.displayName}&apos;s Look
          </h2>
          <div style={{ margin: '14px auto 8px', display: 'inline-block' }}>
            <AvatarSvg
              skin={profile.avatarSkin}
              hairStyle={profile.avatarHairStyle}
              hairColor={profile.avatarHairColor}
              hat={profile.equippedHat}
              outfit={profile.equippedOutfit}
              accessory={profile.equippedAccessory}
              background={profile.equippedBackground}
              size={156}
            />
          </div>

          <div
            style={{
              display: 'flex',
              gap: 8,
              alignItems: 'center',
              marginTop: 8,
            }}
          >
            <input
              id="explorer-name-input"
              type="text"
              className="name-input"
              maxLength={40}
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              placeholder="Explorer name"
              aria-label="Explorer name"
            />
            <button
              type="button"
              className="mini-btn mini-btn-primary"
              disabled={
                isBusy ||
                !nameDraft.trim() ||
                nameDraft.trim() === profile.displayName
              }
              onClick={() =>
                onUpdateProfile({ displayName: nameDraft.trim().slice(0, 40) })
              }
            >
              <Check size={14} /> Save
            </button>
          </div>

          {/* Skin tone swatches */}
          <div
            className="picker-title"
            style={{ textAlign: 'left', marginTop: 12 }}
          >
            Skin Tone
          </div>
          <div
            className="skin-row"
            aria-label="Choose skin tone"
            style={{ justifyContent: 'flex-start', margin: '4px 0 8px' }}
          >
            {(Object.keys(AVATAR_SKINS) as AvatarSkinKey[]).map((key) => (
              <button
                key={key}
                type="button"
                className={`skin-swatch ${profile.avatarSkin === key ? 'is-active' : ''}`}
                style={{ backgroundColor: AVATAR_SKINS[key].fill }}
                title={AVATAR_SKINS[key].label}
                disabled={isBusy}
                onClick={() => onUpdateProfile({ avatarSkin: key })}
              />
            ))}
          </div>

          {/* Hair Color swatches */}
          <div
            className="picker-title"
            style={{ textAlign: 'left', marginTop: 8 }}
          >
            Hair Color
          </div>
          <div
            className="skin-row"
            aria-label="Choose hair color"
            style={{ justifyContent: 'flex-start', margin: '4px 0 10px' }}
          >
            {(Object.keys(AVATAR_HAIR_COLORS) as AvatarHairColorKey[]).map(
              (key) => (
                <button
                  key={key}
                  type="button"
                  className={`skin-swatch ${profile.avatarHairColor === key ? 'is-active' : ''}`}
                  style={{ backgroundColor: AVATAR_HAIR_COLORS[key].base }}
                  title={AVATAR_HAIR_COLORS[key].label}
                  disabled={isBusy}
                  onClick={() => onUpdateProfile({ avatarHairColor: key })}
                />
              )
            )}
          </div>
        </div>

        {/* Hairstyles & Wardrobe Categories */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
            marginTop: 10,
          }}
        >
          <div>
            <div className="picker-title">Hairstyle</div>
            <div className="wardrobe-chips">
              {(Object.keys(AVATAR_HAIR_STYLES) as AvatarHairStyleKey[]).map(
                (style) => (
                  <button
                    key={style}
                    type="button"
                    className={`wardrobe-chip ${profile.avatarHairStyle === style ? 'is-equipped' : ''}`}
                    disabled={isBusy}
                    onClick={() => onUpdateProfile({ avatarHairStyle: style })}
                  >
                    {AVATAR_HAIR_STYLES[style]}
                  </button>
                )
              )}
            </div>
          </div>

          <div>
            <div className="picker-title">Hats</div>
            <div className="wardrobe-chips">
              <button
                type="button"
                className={`wardrobe-chip ${profile.equippedHat === '' ? 'is-equipped' : ''}`}
                disabled={isBusy}
                onClick={() => onUpdateProfile({ equippedHat: '' })}
              >
                None
              </button>
              {ownedHats.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`wardrobe-chip ${profile.equippedHat === item.id ? 'is-equipped' : ''}`}
                  disabled={isBusy}
                  onClick={() => onUpdateProfile({ equippedHat: item.id })}
                >
                  {item.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="picker-title">Outfits</div>
            <div className="wardrobe-chips">
              {ownedOutfits.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`wardrobe-chip ${profile.equippedOutfit === item.id ? 'is-equipped' : ''}`}
                  disabled={isBusy}
                  onClick={() => onUpdateProfile({ equippedOutfit: item.id })}
                >
                  {item.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="picker-title">Accessories</div>
            <div className="wardrobe-chips">
              <button
                type="button"
                className={`wardrobe-chip ${profile.equippedAccessory === '' ? 'is-equipped' : ''}`}
                disabled={isBusy}
                onClick={() => onUpdateProfile({ equippedAccessory: '' })}
              >
                None
              </button>
              {ownedAccessories.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`wardrobe-chip ${profile.equippedAccessory === item.id ? 'is-equipped' : ''}`}
                  disabled={isBusy}
                  onClick={() => onUpdateProfile({ equippedAccessory: item.id })}
                >
                  {item.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="picker-title">Background Scenes</div>
            <div className="wardrobe-chips">
              {ownedBackgrounds.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`wardrobe-chip ${profile.equippedBackground === item.id ? 'is-equipped' : ''}`}
                  disabled={isBusy}
                  onClick={() =>
                    onUpdateProfile({ equippedBackground: item.id })
                  }
                >
                  {item.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

        {/* Active Buddy + Interactive Petting Zoo */}
        <div
          className={`sanctuary-pets-col ${subTab === 'pets' ? 'is-visible-panel' : 'is-hidden-panel'}`}
        >
          {/* 1. Active Practice Buddy Card */}
          <section className="pets-card">
            <div className="section-header" style={{ marginBottom: 12 }}>
              <div>
                <h2 className="section-title" style={{ fontSize: '1.4rem' }}>
                  Equipped Practice Buddy ({adoptedPets.length}/{PET_SPECIES.length}{' '}
                  Unlocked)
                </h2>
                <p className="section-sub">
                  Your equipped buddy cheers beside you during math &amp; Time
                  Trials and earns +1 XP after every finished run!
                </p>
              </div>
              <button type="button" className="btn btn-soft" onClick={onOpenShop}>
                <ShoppingBag size={16} /> Adopt More
              </button>
            </div>

            {adoptedPets.length === 0 ? (
              <div
                style={{
                  textAlign: 'center',
                  padding: '28px 18px',
                  background: 'var(--bg-canvas)',
                  borderRadius: 'var(--radius-md)',
                  border: '1.5px dashed var(--border-soft)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <PetSvg speciesId="fox" size={116} />
                <h3
                  style={{
                    fontFamily: 'var(--font-display)',
                    margin: '4px 0 0',
                  }}
                >
                  No critters adopted yet!
                </h3>
                <p
                  style={{
                    margin: '0 0 8px',
                    color: '#63574a',
                    fontWeight: 700,
                    fontSize: '0.92rem',
                  }}
                >
                  Finish just 1 practice round to earn enough Star Coins for Pip
                  the Baby Fox (35 ⭐)!
                </p>
                <button
                  type="button"
                  className="btn btn-gold"
                  onClick={onOpenShop}
                >
                  <Sparkles size={17} /> Visit Pet Shop
                </button>
              </div>
            ) : equippedBuddy ? (
              <div style={{ maxWidth: 380 }}>
                {renderPetCard(equippedBuddy, true)}
              </div>
            ) : (
              <div
                style={{
                  padding: '16px 18px',
                  background: 'var(--bg-canvas)',
                  borderRadius: 'var(--radius-md)',
                  border: '1.5px dashed var(--border-soft)',
                  fontWeight: 700,
                  color: '#63574a',
                }}
              >
                No buddy currently equipped — all your critters are playing in the
                Petting Zoo below! Tap <strong>Equip Buddy</strong> on any critter
                to bring them to practice.
              </div>
            )}
          </section>

          {/* 2. Interactive Critter Petting Zoo (for Unlocked Unequipped Pets) */}
          <section className="petting-zoo-meadow" aria-label="Critter Petting Zoo">
            <div className="zoo-header">
              <div>
                <h2 className="section-title" style={{ fontSize: '1.4rem', color: '#1b5835' }}>
                  🌿 Critter Petting Zoo ({pettingZooPets.length})
                </h2>
                <p className="section-sub" style={{ color: '#2b6b45' }}>
                  All unlocked critters you don&apos;t have equipped hang out and
                  play here!
                </p>
              </div>

              {pettingZooPets.length >= 2 && (
                <button
                  id="pet-all-zoo-btn"
                  type="button"
                  className="btn btn-primary"
                  disabled={isBusy}
                  onClick={async () => {
                    triggerPetCheer(pettingZooPets.map((p) => p.speciesId));
                    setZooBubble(
                      `❤️ Everyone in the Petting Zoo loved the group cuddles!`
                    );
                    await onPetAllZoo(pettingZooPets);
                  }}
                >
                  <Heart size={17} fill="#ffffff" /> Pet Everyone!
                </button>
              )}
            </div>

            <div className="zoo-speech-bar">{zooBubble}</div>

            {pettingZooPets.length === 0 ? (
              <div className="zoo-empty-meadow">
                <p
                  style={{
                    margin: 0,
                    fontWeight: 800,
                    color: '#2b6b45',
                    fontSize: '0.94rem',
                  }}
                >
                  {adoptedPets.length === 0
                    ? 'Adopt critters in the Shop to fill your sunny Petting Zoo meadow!'
                    : 'Your only unlocked critter is equipped as your Practice Buddy! Adopt another critter in the Shop (or send your buddy to the zoo) to see them roaming here.'}
                </p>
              </div>
            ) : (
              <div className="pet-sanctuary-grid">
                {pettingZooPets.map((pet) => renderPetCard(pet, false))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
