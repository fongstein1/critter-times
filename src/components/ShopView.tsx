import React, { useState } from 'react';
import { Check, Sparkles, Star } from 'lucide-react';
import type {
  AvatarItem,
  ItemCategory,
  KidProfile,
  PetSpecies,
  ProfilePet,
} from '../types';
import { AVATAR_ITEMS, PET_SPECIES } from '../data/catalog';
import { playSwitchSound } from '../utils/sound';
import { AvatarSvg } from './AvatarSvg';
import { PetSvg } from './PetSvg';

interface ShopViewProps {
  profile: KidProfile;
  adoptedPets: ProfilePet[];
  isBusy: boolean;
  onAdoptPet: (pet: PetSpecies) => Promise<void>;
  onBuyItem: (item: AvatarItem) => Promise<void>;
  onEquipItem: (item: AvatarItem) => Promise<void>;
}

type ShopTab = 'pets' | ItemCategory;

export const ShopView: React.FC<ShopViewProps> = ({
  profile,
  adoptedPets,
  isBusy,
  onAdoptPet,
  onBuyItem,
  onEquipItem,
}) => {
  const [tab, setTab] = useState<ShopTab>('pets');

  const adoptedIds = new Set(adoptedPets.map((p) => p.speciesId));
  const ownedIds = new Set(profile.ownedItems);

  const filteredItems = AVATAR_ITEMS.filter(
    (item) => item.category === tab && item.price > 0
  );

  return (
    <div>
      <div className="section-header">
        <div>
          <h2 className="section-title">Star Coin Reward Shop</h2>
          <p className="section-sub">
            Redeem {profile.displayName}&apos;s Star Coins for storybook virtual
            pets and outfits!
          </p>
        </div>
        <span className="coin-pill">
          <Star size={18} fill="#f5a623" color="#c97d0b" /> {profile.starCoins}{' '}
          Star Coins
        </span>
      </div>

      <div className="shop-filter-row" role="tablist" aria-label="Shop categories">
        {[
          { id: 'pets' as ShopTab, label: `Virtual Pets (${PET_SPECIES.length})` },
          { id: 'hat' as ShopTab, label: 'Hats' },
          { id: 'outfit' as ShopTab, label: 'Outfits' },
          { id: 'accessory' as ShopTab, label: 'Accessories' },
          { id: 'background' as ShopTab, label: 'Scenes' },
        ].map((f) => (
          <button
            key={f.id}
            id={`shop-tab-${f.id}`}
            type="button"
            className={`filter-pill ${tab === f.id ? 'is-active' : ''}`}
            onClick={() => {
              playSwitchSound(profile.soundEnabled);
              setTab(f.id);
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {tab === 'pets' ? (
        <div className="catalog-grid">
          {PET_SPECIES.map((pet) => {
            const owned = adoptedIds.has(pet.id);
            const canAfford = profile.starCoins >= pet.price;

            return (
              <article key={pet.id} className="catalog-card">
                <PetSvg
                  speciesId={pet.id}
                  mood={owned ? 'cheer' : 'idle'}
                  size={128}
                />
                <h3 className="catalog-name">
                  {pet.name} · {pet.speciesLabel}
                </h3>
                <p className="catalog-desc">{pet.bio}</p>
                <div
                  style={{
                    fontSize: '0.78rem',
                    fontWeight: 800,
                    color: '#8a7e70',
                  }}
                >
                  Loves: {pet.favoriteTreat}
                </div>

                {owned ? (
                  <button type="button" className="btn btn-soft" disabled>
                    <Check size={17} /> Adopted!
                  </button>
                ) : (
                  <button
                    id={`adopt-pet-${pet.id}`}
                    type="button"
                    className={`btn ${canAfford ? 'btn-gold' : 'btn-soft'}`}
                    disabled={isBusy || !canAfford}
                    onClick={() => onAdoptPet(pet)}
                  >
                    <Sparkles size={17} />
                    {canAfford
                      ? `Adopt · ${pet.price} ⭐`
                      : `Need ${pet.price} ⭐`}
                  </button>
                )}
              </article>
            );
          })}
        </div>
      ) : (
        <div className="catalog-grid">
          {filteredItems.map((item) => {
            const owned = ownedIds.has(item.id);
            const equipped =
              profile.equippedHat === item.id ||
              profile.equippedOutfit === item.id ||
              profile.equippedAccessory === item.id ||
              profile.equippedBackground === item.id;
            const canAfford = profile.starCoins >= item.price;

            return (
              <article key={item.id} className="catalog-card">
                <div className="catalog-preview">
                  <AvatarSvg
                    skin={profile.avatarSkin}
                    hairStyle={profile.avatarHairStyle}
                    hairColor={profile.avatarHairColor}
                    hat={item.category === 'hat' ? item.id : profile.equippedHat}
                    outfit={
                      item.category === 'outfit'
                        ? item.id
                        : profile.equippedOutfit
                    }
                    accessory={
                      item.category === 'accessory'
                        ? item.id
                        : profile.equippedAccessory
                    }
                    background={
                      item.category === 'background'
                        ? item.id
                        : profile.equippedBackground
                    }
                    size={124}
                  />
                </div>
                <h3 className="catalog-name">{item.name}</h3>
                <p className="catalog-desc">{item.description}</p>

                {owned ? (
                  <button
                    type="button"
                    className={`btn ${equipped ? 'btn-soft' : 'btn-primary'}`}
                    disabled={isBusy || equipped}
                    onClick={() => onEquipItem(item)}
                  >
                    <Check size={17} /> {equipped ? 'Wearing' : 'Wear Now'}
                  </button>
                ) : (
                  <button
                    id={`buy-item-${item.id}`}
                    type="button"
                    className={`btn ${canAfford ? 'btn-gold' : 'btn-soft'}`}
                    disabled={isBusy || !canAfford}
                    onClick={() => onBuyItem(item)}
                  >
                    <Star size={17} />
                    {canAfford
                      ? `Redeem · ${item.price} ⭐`
                      : `Need ${item.price} ⭐`}
                  </button>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
