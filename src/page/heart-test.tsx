import type { ComponentType } from "react";
import HandDrawnHeart from "../components/illustrations/HandDrawnHeart";
import HandDrawnHeart2 from "../components/illustrations/HandDrawnHeart2";
import LoveRingsIllustration from "../components/illustrations/LoveRingsIllustration";
import TravelLoveIllustration from "../components/illustrations/TravelLoveIllustration";
import CelebrationChampagneIllustration from "../components/illustrations/CelebrationChampagneIllustration";
import LoveCoffeeCupsIllustration from "../components/illustrations/LoveCoffeeCupsIllustration";
import HandDrawnSpark from "../components/illustrations/HandDrawnSpark";
import LoveHouseIllustration from "../components/illustrations/LoveHouseIllustration";
import TravelHeartFlightIllustration from "../components/illustrations/TravelHeartFlightIllustration";
import LoveCoffeeMugsIllustration from "../components/illustrations/LoveCoffeeMugsIllustration";
import LoveMessageBubblesIllustration from "../components/illustrations/LoveMessageBubblesIllustration";
import CoupleLovePortraitIllustration from "../components/illustrations/CoupleLovePortraitIllustration";

const PAPER = "#f5ebdd";

/** Each illustration with the width it's previewed at. */
const ILLUSTRATIONS: ReadonlyArray<{
  name: string;
  Component: ComponentType<{ size?: number | string }>;
  width: number;
}> = [
  { name: "HandDrawnHeart", Component: HandDrawnHeart, width: 264 },
  { name: "HandDrawnHeart2", Component: HandDrawnHeart2, width: 280 },
  { name: "LoveRings", Component: LoveRingsIllustration, width: 280 },
  { name: "TravelLove", Component: TravelLoveIllustration, width: 320 },
  { name: "CelebrationChampagne", Component: CelebrationChampagneIllustration, width: 320 },
  { name: "LoveCoffeeCups", Component: LoveCoffeeCupsIllustration, width: 280 },
  { name: "HandDrawnSpark", Component: HandDrawnSpark, width: 160 },
  { name: "LoveHouse", Component: LoveHouseIllustration, width: 400 },
  { name: "TravelHeartFlight", Component: TravelHeartFlightIllustration, width: 360 },
  { name: "LoveCoffeeMugs", Component: LoveCoffeeMugsIllustration, width: 320 },
  { name: "LoveMessageBubbles", Component: LoveMessageBubblesIllustration, width: 320 },
  { name: "CoupleLovePortrait", Component: CoupleLovePortraitIllustration, width: 320 },
];

/** Showcase of the hand-drawn illustration components. */
export default function HeartTestPage() {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
        background: PAPER,
      }}
    >
      <div style={{ display: "flex", gap: 40, flexWrap: "wrap", justifyContent: "center" }}>
        {ILLUSTRATIONS.map(({ name, Component, width }) => (
          <div key={name} style={{ width, padding: 20, background: PAPER }}>
            <Component size="100%" />
          </div>
        ))}
      </div>
    </div>
  );
}
