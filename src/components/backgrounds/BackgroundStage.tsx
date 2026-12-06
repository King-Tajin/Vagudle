import type React from "react";
import { Suspense } from "react";
import { BackgroundGrid } from "./BackgroundGrid";
import { VagudleSprinkles } from "./VagudleSprinkles";
import { BACKGROUNDS, type BackgroundId } from "../../lib/backgrounds";
import {
  FlakeRain,
  SevenLetterWords,
  VideoBackground,
  SpinningCarrots,
  PulsingPurple,
  LetterRain,
  Snowfall,
  DvdScreensaver,
  FireStreak,
  Fireworks,
  DuckParade,
  FlyingMudskipper,
  EmojiRain,
  LetterPile,
  TntRain,
  LiquidRipple,
  WrappingPaper,
} from "../../lazyComponents";

type Props = {
  backgroundId: BackgroundId;
  isMobile: boolean;
  extraEffects: boolean;
  keyboardRef: React.RefObject<HTMLDivElement | null>;
  guessesUsed: number;
  maxChallenges: number;
  currentWinStreak: number;
  guesses: string[];
};

export const BackgroundStage = ({
  backgroundId,
  isMobile,
  extraEffects,
  keyboardRef,
  guessesUsed,
  maxChallenges,
  currentWinStreak,
  guesses,
}: Props): React.JSX.Element | null => {
  const bg = BACKGROUNDS.find((b) => b.id === backgroundId);

  if (bg?.kind === "video" && bg.videoSrc) {
    return (
      <Suspense
        fallback={
          <div
            className="fixed inset-0 pointer-events-none"
            style={{ background: "#0d1322", zIndex: 0 }}
          />
        }
      >
        <VideoBackground
          key={bg.videoSrc}
          src={bg.videoSrc}
          audioEnabled={extraEffects}
          objectPosition={bg.objectPosition}
        />
      </Suspense>
    );
  }

  switch (backgroundId) {
    case "sprinkles":
      return isMobile ? (
        <div
          className="fixed inset-0 pointer-events-none"
          style={{ background: "#0d1322", zIndex: 0 }}
        />
      ) : (
        <VagudleSprinkles keyboardRef={keyboardRef} />
      );
    case "flakes":
      return isMobile ? (
        <BackgroundGrid />
      ) : (
        <>
          <BackgroundGrid />
          <Suspense fallback={null}>
            <FlakeRain keyboardRef={keyboardRef} />
          </Suspense>
        </>
      );
    case "seven_letters":
      return (
        <Suspense
          fallback={
            <div
              className="fixed inset-0 pointer-events-none"
              style={{ background: "#ffffff", zIndex: 0 }}
            />
          }
        >
          <SevenLetterWords />
        </Suspense>
      );
    case "carrots":
      return (
        <Suspense
          fallback={
            <div
              className="fixed inset-0 pointer-events-none"
              style={{ background: "#2d1508", zIndex: 0 }}
            />
          }
        >
          <SpinningCarrots />
        </Suspense>
      );
    case "pulsing_purple":
      return (
        <Suspense
          fallback={
            <div
              className="fixed inset-0 pointer-events-none"
              style={{ background: "#0d0020", zIndex: 0 }}
            />
          }
        >
          <PulsingPurple />
        </Suspense>
      );
    case "letter_rain":
      return (
        <Suspense
          fallback={
            <div
              className="fixed inset-0 pointer-events-none"
              style={{ background: "#0d1322", zIndex: 0 }}
            />
          }
        >
          <LetterRain />
        </Suspense>
      );
    case "snowfall":
      return (
        <Suspense
          fallback={
            <div
              className="fixed inset-0 pointer-events-none"
              style={{ background: "#122341", zIndex: 0 }}
            />
          }
        >
          <Snowfall guessesUsed={guessesUsed} maxGuesses={maxChallenges} />
        </Suspense>
      );
    case "dvd_screensaver":
      return (
        <Suspense
          fallback={
            <div
              className="fixed inset-0 pointer-events-none"
              style={{ background: "#000000", zIndex: 0 }}
            />
          }
        >
          <DvdScreensaver />
        </Suspense>
      );
    case "escalating_fire":
      return (
        <Suspense
          fallback={
            <div
              className="fixed inset-0 pointer-events-none"
              style={{ background: "#3d0f04", zIndex: 0 }}
            />
          }
        >
          <FireStreak currentStreak={currentWinStreak} />
        </Suspense>
      );
    case "fireworks":
      return (
        <Suspense
          fallback={
            <div
              className="fixed inset-0 pointer-events-none"
              style={{ background: "#02030d", zIndex: 0 }}
            />
          }
        >
          <Fireworks extraEffects={extraEffects} />
        </Suspense>
      );
    case "duck_parade":
      return (
        <Suspense
          fallback={
            <div
              className="fixed inset-0 pointer-events-none"
              style={{ background: "#8fd3f4", zIndex: 0 }}
            />
          }
        >
          <DuckParade keyboardRef={keyboardRef} />
        </Suspense>
      );
    case "flying_mudskipper":
      return (
        <Suspense
          fallback={
            <div
              className="fixed inset-0 pointer-events-none"
              style={{ background: "#4a3018", zIndex: 0 }}
            />
          }
        >
          <FlyingMudskipper />
        </Suspense>
      );
    case "emoji_rain":
      return (
        <Suspense
          fallback={
            <div
              className="fixed inset-0 pointer-events-none"
              style={{ background: "#151025", zIndex: 0 }}
            />
          }
        >
          <EmojiRain />
        </Suspense>
      );
    case "letter_pile":
      return (
        <Suspense
          fallback={
            <div
              className="fixed inset-0 pointer-events-none"
              style={{ background: "#0d1322", zIndex: 0 }}
            />
          }
        >
          <LetterPile
            guessesUsed={guessesUsed}
            maxGuesses={maxChallenges}
            guesses={guesses}
          />
        </Suspense>
      );
    case "tnt_rain":
      return (
        <Suspense
          fallback={
            <div
              className="fixed inset-0 pointer-events-none"
              style={{ background: "#0d1322", zIndex: 0 }}
            />
          }
        >
          <TntRain keyboardRef={keyboardRef} />
        </Suspense>
      );
    case "liquid_ripple":
      return (
        <Suspense
          fallback={
            <div
              className="fixed inset-0 pointer-events-none"
              style={{ background: "#070b16", zIndex: 0 }}
            />
          }
        >
          <LiquidRipple />
        </Suspense>
      );
    case "wrapping_paper":
      return (
        <Suspense
          fallback={
            <div
              className="fixed inset-0 pointer-events-none"
              style={{ background: "#111a30", zIndex: 0 }}
            />
          }
        >
          <WrappingPaper />
        </Suspense>
      );
    default:
      return null;
  }
};
