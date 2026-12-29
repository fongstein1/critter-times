import React from 'react';
import {
  Lightbulb,
  SearchCheck,
  ShoppingBag,
  Play,
  ArrowRight,
  Plus,
} from 'lucide-react';
import type { KidProfile, MathMode } from '../types';
import { AvatarSvg } from './AvatarSvg';
import { PetSvg } from './PetSvg';

interface WelcomeIntroProps {
  profile: KidProfile;
  onStartPractice: (mode: MathMode, tableNumber: number) => void;
  onExploreMap: () => void;
}

export const WelcomeIntro: React.FC<WelcomeIntroProps> = ({
  profile,
  onStartPractice,
  onExploreMap,
}) => {
  return (
    <section className="intro-hero-card" aria-label="Welcome to Critter Times">
      <div className="intro-hero-top">
        <div className="intro-cast" aria-hidden="true">
          <PetSvg speciesId="fox" mood="cheer" size={92} />
          <AvatarSvg
            skin={profile.avatarSkin}
            hairStyle={profile.avatarHairStyle}
            hairColor={profile.avatarHairColor}
            hat={profile.equippedHat || 'hat_cap'}
            outfit={profile.equippedOutfit}
            accessory={profile.equippedAccessory}
            background={profile.equippedBackground}
            mood="cheer"
            size={132}
          />
          <PetSvg speciesId="dino" mood="cheer" size={92} />
        </div>

        <h2 className="intro-title">Welcome to Critter Times!</h2>
        <p className="intro-lead">
          Master <strong>Addition (+1 to +12)</strong> and{' '}
          <strong>Multiplication (1× to 12×)</strong> starting small with
          visual helpers, unlocking cool shortcuts, and earning Star Coins for
          outfits &amp; adorable virtual pets!
        </p>
      </div>

      <div className="intro-steps-grid">
        <article className="intro-step-card">
          <div
            className="intro-step-icon"
            style={{ backgroundColor: '#eaf7ef', color: '#257347' }}
          >
            <Lightbulb size={24} />
          </div>
          <h3>1. Start Small with Visual Helpers</h3>
          <p>
            Choose <strong>Addition</strong> (Ten-Frames &amp; Count-On hops) or{' '}
            <strong>Multiplication</strong> (dot groups &amp; skip-counting).
            Start with friendly tables like <code>1</code>, <code>2</code>,{' '}
            <code>5</code>, and <code>10</code>.
          </p>
        </article>

        <article className="intro-step-card">
          <div
            className="intro-step-icon"
            style={{ backgroundColor: '#ebf4fc', color: '#1f5c96' }}
          >
            <SearchCheck size={24} />
          </div>
          <h3>2. Drop Crutches &amp; Check Your Work</h3>
          <p>
            Hints gently fade as you improve until you type answers from memory!
            After each round, unlock <strong>Secret Shortcuts</strong> and{' '}
            <strong>Math Detective</strong> tricks to check your own answers.
          </p>
        </article>

        <article className="intro-step-card">
          <div
            className="intro-step-icon"
            style={{ backgroundColor: '#fff6de', color: '#b46906' }}
          >
            <ShoppingBag size={24} />
          </div>
          <h3>3. Earn Star Coins for Pets &amp; Outfits</h3>
          <p>
            Every right answer saves right away and wins Star Coins to customize
            your explorer and adopt <strong>8 illustrated virtual pets</strong>!
            Siblings can even create their own profiles.
          </p>
        </article>
      </div>

      <div className="intro-actions">
        <button
          id="intro-start-mul-btn"
          type="button"
          className="btn btn-primary intro-cta-btn"
          onClick={() => onStartPractice('mul', 1)}
        >
          <Play size={19} /> Start Multiplication (1×)
        </button>
        <button
          id="intro-start-add-btn"
          type="button"
          className="btn btn-sky intro-cta-btn"
          onClick={() => onStartPractice('add', 1)}
        >
          <Plus size={19} /> Start Addition (+1)
        </button>
        <button
          id="intro-open-map-btn"
          type="button"
          className="btn btn-soft"
          onClick={onExploreMap}
        >
          Adventure Map <ArrowRight size={17} />
        </button>
      </div>
    </section>
  );
};
