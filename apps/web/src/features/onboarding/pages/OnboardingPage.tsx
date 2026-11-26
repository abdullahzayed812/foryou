import { useRef, useState, type PointerEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import "@/features/auth/ui/fonts";
import { decorAssets, onboardingAssets } from "@/features/auth/ui/assets";
import { BrandLogo } from "@/features/auth/ui/components";
import { ChevronRightIcon } from "@/components/ui/icons";
import { markOnboardingSeen } from "../storage";

const SLIDES = [0, 1, 2] as const;
const SWIPE_PX = 48;

/** p2–p4 — three intro slides with dots, next/start and skip. */
export function OnboardingPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [index, setIndex] = useState(0);
  const startX = useRef<number | null>(null);
  const rtl = i18n.dir() === "rtl";
  const isLast = index === SLIDES.length - 1;

  function finish() {
    markOnboardingSeen();
    void navigate("/login", { replace: true });
  }

  function go(next: number) {
    setIndex(Math.max(0, Math.min(SLIDES.length - 1, next)));
  }

  function onPointerDown(e: PointerEvent) {
    startX.current = e.clientX;
  }

  function onPointerUp(e: PointerEvent) {
    if (startX.current === null) return;
    // "Forward" is a swipe toward the reading direction's start edge.
    const dx = (e.clientX - startX.current) * (rtl ? 1 : -1);
    startX.current = null;
    if (dx > SWIPE_PX) go(index + 1);
    else if (dx < -SWIPE_PX) go(index - 1);
  }

  const key = `onboarding.slides.${index}`;

  return (
    <div className="fy-screen">
      <img
        src={decorAssets.onboardingCorner}
        alt=""
        aria-hidden="true"
        className="fy-decor fy-decor--onboarding-corner"
      />
      <main className="fy-column !pb-[calc(env(safe-area-inset-bottom)+40px)]">
        <BrandLogo />

        <section
          key={index}
          className="fy-slide-enter flex flex-1 flex-col"
          aria-roledescription={t("onboarding.slideRole")}
          aria-label={t("onboarding.slideLabel", { n: index + 1, total: SLIDES.length })}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          style={{ touchAction: "pan-y" }}
        >
          <img
            src={onboardingAssets[index]}
            alt={t(`${key}.alt`)}
            width={1100}
            height={733}
            draggable={false}
            className="fy-onboarding-art mt-2"
          />
          <h1 className="fy-title !mt-3">
            <span className="block">{t(`${key}.title`)}</span>
            <span className="block">
              <span className="fy-title-gold">{t(`${key}.highlight`)}</span>{" "}
              <span aria-hidden="true">{t(`${key}.emoji`)}</span>
            </span>
          </h1>
          <p className="fy-subtitle">{t(`${key}.body`)}</p>
        </section>

        <div className="mt-6 flex flex-col gap-5">
          <div className="fy-dots" role="tablist" aria-label={t("onboarding.progress")}>
            {SLIDES.map((i) => (
              <button
                key={i}
                type="button"
                role="tab"
                className="fy-dots__dot"
                aria-current={i === index}
                aria-selected={i === index}
                aria-label={t("onboarding.slideLabel", { n: i + 1, total: SLIDES.length })}
                onClick={() => go(i)}
              />
            ))}
          </div>

          <button
            type="button"
            className="fy-button fy-button--primary"
            onClick={() => (isLast ? finish() : go(index + 1))}
          >
            <span>{isLast ? t("onboarding.start") : t("onboarding.next")}</span>
            <ChevronRightIcon className="fy-button__chevron h-6 w-6" strokeWidth={2.25} aria-hidden="true" />
          </button>

          <button type="button" onClick={finish} className="fy-footnote mx-auto px-4 py-1 font-medium">
            {t("onboarding.skip")}
          </button>
        </div>
      </main>
    </div>
  );
}
