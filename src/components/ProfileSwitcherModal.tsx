import React, { useState } from 'react';
import { Plus, Star, Trash2, Users, X, Check, LogOut } from 'lucide-react';
import type {
  AvatarHairColorKey,
  AvatarHairStyleKey,
  AvatarSkinKey,
  KidProfile,
} from '../types';
import {
  AVATAR_HAIR_COLORS,
  AVATAR_HAIR_STYLES,
  AVATAR_SKINS,
} from '../data/catalog';
import { AvatarSvg } from './AvatarSvg';

interface ProfileSwitcherModalProps {
  profiles: KidProfile[];
  activeProfileId: string;
  isBusy: boolean;
  onSelectProfile: (profileId: string) => void;
  onCreateProfile: (input: {
    displayName: string;
    avatarSkin: AvatarSkinKey;
    avatarHairStyle: AvatarHairStyleKey;
    avatarHairColor: AvatarHairColorKey;
  }) => Promise<void>;
  onDeleteProfile: (profileId: string) => Promise<void>;
  onSignOut?: () => void;
  onClose: () => void;
}

export const ProfileSwitcherModal: React.FC<ProfileSwitcherModalProps> = ({
  profiles,
  activeProfileId,
  isBusy,
  onSelectProfile,
  onCreateProfile,
  onDeleteProfile,
  onSignOut,
  onClose,
}) => {
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const [skin, setSkin] = useState<AvatarSkinKey>('peach');
  const [hairStyle, setHairStyle] = useState<AvatarHairStyleKey>('classic');
  const [hairColor, setHairColor] = useState<AvatarHairColorKey>('cocoa');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleSubmitNew = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = name.trim().slice(0, 40);
    if (!cleaned) return;
    await onCreateProfile({
      displayName: cleaned,
      avatarSkin: skin,
      avatarHairStyle: hairStyle,
      avatarHairColor: hairColor,
    });
    setName('');
    setCreating(false);
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Switch Kid Profile"
    >
      <div className="modal-card">
        <div className="modal-header">
          <div className="modal-title-row">
            <Users size={22} color="#2f7ec4" />
            <h2>Who&apos;s Playing?</h2>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <p className="modal-sub">
          Each explorer gets their own Star Coins, avatar outfits, virtual pets,
          and Addition + Multiplication progress under your account!
        </p>

        {!creating ? (
          <>
            <div className="profiles-grid">
              {profiles.map((p) => {
                const isActive = p.profileId === activeProfileId;
                return (
                  <div
                    key={p.profileId}
                    className={`profile-choice-card ${isActive ? 'is-active' : ''}`}
                  >
                    <button
                      type="button"
                      className="profile-choice-main"
                      onClick={() => {
                        onSelectProfile(p.profileId);
                        onClose();
                      }}
                    >
                      <AvatarSvg
                        skin={p.avatarSkin}
                        hairStyle={p.avatarHairStyle}
                        hairColor={p.avatarHairColor}
                        hat={p.equippedHat}
                        outfit={p.equippedOutfit}
                        accessory={p.equippedAccessory}
                        background={p.equippedBackground}
                        size={86}
                      />
                      <div className="profile-choice-name">{p.displayName}</div>
                      <div className="profile-choice-stats">
                        <Star size={14} fill="#f5a623" color="#c97d0b" />{' '}
                        {p.starCoins} ⭐ · {p.totalCorrect} solved
                      </div>
                      {isActive && (
                        <span className="profile-active-tag">
                          <Check size={12} /> Playing Now
                        </span>
                      )}
                    </button>

                    {profiles.length > 1 && (
                      <div className="profile-delete-row">
                        {confirmDeleteId === p.profileId ? (
                          <>
                            <button
                              type="button"
                              className="mini-btn"
                              style={{ color: '#be3d2c', borderColor: '#f5beb3' }}
                              disabled={isBusy}
                              onClick={async () => {
                                await onDeleteProfile(p.profileId);
                                setConfirmDeleteId(null);
                              }}
                            >
                              Confirm Delete
                            </button>
                            <button
                              type="button"
                              className="mini-btn"
                              onClick={() => setConfirmDeleteId(null)}
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            className="signout-link"
                            onClick={() => setConfirmDeleteId(p.profileId)}
                            title={`Remove ${p.displayName}`}
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}

              {profiles.length < 6 && (
                <button
                  id="add-kid-profile-btn"
                  type="button"
                  className="add-profile-tile"
                  onClick={() => setCreating(true)}
                >
                  <Plus size={30} />
                  <span>Add Kid Profile</span>
                </button>
              )}
            </div>

            {onSignOut && (
              <div className="modal-footer-row">
                <button
                  type="button"
                  className="mini-btn"
                  onClick={onSignOut}
                >
                  <LogOut size={14} /> Sign out of Google
                </button>
              </div>
            )}
          </>
        ) : (
          <form onSubmit={handleSubmitNew} className="new-profile-form">
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <AvatarSvg
                skin={skin}
                hairStyle={hairStyle}
                hairColor={hairColor}
                hat=""
                outfit="outfit_tee"
                accessory=""
                background="bg_meadow"
                mood="cheer"
                size={112}
              />
            </div>

            <label className="picker-title" htmlFor="new-kid-name">
              Explorer Name
            </label>
            <input
              id="new-kid-name"
              type="text"
              className="name-input"
              maxLength={40}
              required
              autoFocus
              placeholder="e.g. Maya or Leo"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            <div className="picker-title" style={{ marginTop: 10 }}>
              Skin Tone
            </div>
            <div className="skin-row" style={{ justifyContent: 'flex-start', margin: '4px 0 8px' }}>
              {(Object.keys(AVATAR_SKINS) as AvatarSkinKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  className={`skin-swatch ${skin === key ? 'is-active' : ''}`}
                  style={{ backgroundColor: AVATAR_SKINS[key].fill }}
                  title={AVATAR_SKINS[key].label}
                  onClick={() => setSkin(key)}
                />
              ))}
            </div>

            <div className="picker-title">Hairstyle</div>
            <div className="wardrobe-chips" style={{ marginBottom: 10 }}>
              {(Object.keys(AVATAR_HAIR_STYLES) as AvatarHairStyleKey[]).map(
                (style) => (
                  <button
                    key={style}
                    type="button"
                    className={`wardrobe-chip ${hairStyle === style ? 'is-equipped' : ''}`}
                    onClick={() => setHairStyle(style)}
                  >
                    {AVATAR_HAIR_STYLES[style]}
                  </button>
                )
              )}
            </div>

            <div className="picker-title">Hair Color</div>
            <div className="skin-row" style={{ justifyContent: 'flex-start', margin: '4px 0 14px' }}>
              {(Object.keys(AVATAR_HAIR_COLORS) as AvatarHairColorKey[]).map(
                (cKey) => (
                  <button
                    key={cKey}
                    type="button"
                    className={`skin-swatch ${hairColor === cKey ? 'is-active' : ''}`}
                    style={{ backgroundColor: AVATAR_HAIR_COLORS[cKey].base }}
                    title={AVATAR_HAIR_COLORS[cKey].label}
                    onClick={() => setHairColor(cKey)}
                  />
                )
              )}
            </div>

            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="btn btn-soft"
                onClick={() => setCreating(false)}
              >
                Back
              </button>
              <button
                id="create-kid-submit-btn"
                type="submit"
                className="btn btn-primary"
                disabled={isBusy || !name.trim()}
              >
                Create Explorer
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
