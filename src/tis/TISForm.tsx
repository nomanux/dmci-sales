import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Button from "../Button";
import { StepHeaderStyleContext } from "../StepHeaderV3";
import { sendIconUrl } from "../assets/figmaAssets";
import IdentityStep from "../reservation/apply/IdentityStep";
import { Logo, StepCard } from "../reservation/apply/ApplyLayout";
import privacyLockUrl from "./assets/privacy-lock.png";
import checkCircle from "../reservation/assets/icons/check-circle-success.svg";
import PrivacyStep from "./PrivacyStep";
import PersonalDataStep from "./PersonalDataStep";
import LeaseInfoStep from "./LeaseInfoStep";
import HouseholdStep from "./HouseholdStep";
import ReviewStep, { type ReviewTarget } from "./ReviewStep";

/**
 * The TIS (Tenant Information Sheet) flow, served at /tis-form?step=<slug>.
 * A copy of the CRF-old form shell (crf-old branch, src/crf/CRFForm.tsx): DMCI logo header,
 * "n/5 steps" bar, the step in a white card, and the fixed Previous /
 * Save as draft / Next footer. Only the steps inside the card differ.
 * The Privacy Policy page comes first, without the stepper.
 * Figma: DMCI-SID-Portal, Customer Portal (Client), New Client_TIS Submission.
 */

type StepDef = { slug: string; title: string; description: string };

const PRIVACY = "privacy-policy";
const STEPS: StepDef[] = [
  { slug: "verify-identity", title: "Verify Your Identity", description: "Upload a clear photo of your valid government-issued ID for identity verification" },
  { slug: "personal-data", title: "Lessee Personal Data and Contact", description: "Enter your personal information as it appears on your official records" },
  { slug: "lease-information", title: "Lessee Information", description: "Your seller set these details. Review them before you continue." },
  { slug: "household-and-vehicles", title: "Household and vehicles", description: "List everyone who will live in the unit." },
  { slug: "review-and-submit", title: "Review & Submit", description: "Review the details below to ensure they are correct and up to date before submission." },
];
const LAST = STEPS.length - 1;
const DRAFT_KEY = "tis-form-draft";

/** What the TIS shell keeps itself; the step sections hold their own field values. */
type TisData = {
  privacyAgreed: boolean;
  lesseeId: { name: string; preview: string } | null;
  confirmed: boolean;
  email: string;
};
const initialTisData = (): TisData => ({ privacyAgreed: false, lesseeId: null, confirmed: false, email: "" });

/** -1 is the privacy page; 0..5 are the numbered steps. */
function readStepFromUrl(): number {
  const slug = new URLSearchParams(window.location.search).get("step");
  return STEPS.findIndex((s) => s.slug === slug);
}

function loadDraft(): TisData {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (raw) return { ...initialTisData(), ...JSON.parse(raw) };
  } catch {
    /* storage blocked or bad JSON: start fresh */
  }
  return initialTisData();
}

export default function TISForm() {
  const [data, setData] = useState<TisData>(loadDraft);
  const [step, setStep] = useState(readStepFromUrl);
  const [submitted, setSubmitted] = useState(false);
  const [savedNote, setSavedNote] = useState<string | null>(null);
  const mainRef = useRef<HTMLElement>(null);

  // Mirror the step into the address bar, like the RA form.
  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.set("step", step < 0 ? PRIVACY : STEPS[step].slug);
    window.history.replaceState(window.history.state, "", url);
    mainRef.current?.scrollTo({ top: 0 });
  }, [step]);

  // The fixed footer covers the bottom of main, so main reserves its height.
  const footerRef = useRef<HTMLElement>(null);
  const [footerHeight, setFooterHeight] = useState(0);
  useEffect(() => {
    const footer = footerRef.current;
    if (!footer) return;
    const observer = new ResizeObserver(() => setFooterHeight(footer.offsetHeight));
    observer.observe(footer);
    return () => observer.disconnect();
  }, [step, submitted]);

  useEffect(() => {
    if (!savedNote) return;
    const t = window.setTimeout(() => setSavedNote(null), 3000);
    return () => window.clearTimeout(t);
  }, [savedNote]);

  const saveDraft = () => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(data));
      setSavedNote("Draft saved");
    } catch {
      setSavedNote("Couldn’t save the draft on this browser");
    }
  };

  const goEdit = (target: ReviewTarget) => setStep(target === "personal" ? 1 : 3);

  const onNext = () => {
    if (step < LAST) return setStep(step + 1);
    setSubmitted(true);
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {
      /* ignore */
    }
  };

  const showChrome = step >= 0 && !submitted;
  const current = step >= 0 ? STEPS[step] : null;

  let body: ReactNode;
  if (submitted) body = <Submitted email={data.email} />;
  else if (step < 0)
    body = <PrivacyStep agreed={data.privacyAgreed} onAgreedChange={(privacyAgreed) => setData({ ...data, privacyAgreed })} onContinue={() => setStep(0)} />;
  else
    body = (
      <StepCard title={current!.title} description={current!.description}>
        {step === 0 && (
          <IdentityStep
            fileName={data.lesseeId?.name ?? null}
            preview={data.lesseeId?.preview ?? null}
            onFile={(name, preview) => setData({ ...data, lesseeId: { name, preview: preview ?? "" } })}
            onRemove={() => setData({ ...data, lesseeId: null })}
          />
        )}
        {step === 1 && <PersonalDataStep />}
        {step === 2 && <LeaseInfoStep />}
        {step === 3 && <HouseholdStep />}
        {step === 4 && <ReviewStep confirmed={data.confirmed} onConfirmedChange={(confirmed) => setData({ ...data, confirmed })} onEdit={goEdit} />}
      </StepCard>
    );

  return (
    <StepHeaderStyleContext.Provider value="system">
      <div className="flex h-[100dvh] w-full flex-col overflow-hidden bg-gray-50 font-sans" style={{ "--footer-h": footerHeight + "px" } as CSSProperties}>
        <header className="flex justify-center border-0 border-b border-solid border-gray-200 bg-white">
          <div className="flex h-[72px] w-full max-w-[1152px] items-center px-4 md:px-0">
            <Logo />
          </div>
        </header>

        {showChrome && (
          <div className="flex flex-shrink-0 justify-center bg-white px-4 py-5">
            <div className="flex w-full max-w-[768px] flex-col gap-3">
              <p className="m-0 text-sm leading-5 text-gray-900">
                {step + 1}/{STEPS.length} steps
              </p>
              <div role="progressbar" aria-label="Tenant Information Sheet progress" aria-valuemin={1} aria-valuemax={STEPS.length} aria-valuenow={step + 1} className="flex gap-1.5">
                {STEPS.map((s, i) => (
                  <span key={s.slug} className={`h-1.5 flex-1 rounded-full transition-colors ${i <= step ? "bg-[#0a4dd7]" : "bg-gray-100"}`} />
                ))}
              </div>
            </div>
          </div>
        )}

        <main
          ref={mainRef}
          className="flex min-h-0 flex-1 justify-center overflow-y-auto pb-[var(--footer-h)] [scrollbar-color:#cbd5e1_transparent] [scrollbar-width:thin]"
        >
          <div className="form-lg flex w-full max-w-[1024px] flex-col gap-6 px-4 pt-3 md:px-0">
            {body}
            <SiteFooter />
          </div>
        </main>

        {showChrome && (
          <footer ref={footerRef} className="fixed bottom-0 left-0 right-0 z-40 flex justify-center border-0 border-t border-solid border-gray-200 bg-white">
            <div className="flex w-full max-w-[1152px] items-center justify-between gap-3 px-4 py-3 md:px-0">
              <Button variant="secondary" size="sm" className="w-24" onClick={() => setStep(step - 1)}>
                Previous
              </Button>
              <div className="flex items-center gap-2 md:gap-4">
                {savedNote && (
                  <span role="status" className="hidden text-sm text-success-600 sm:inline">
                    {savedNote}
                  </span>
                )}
                <Button variant="tertiary" size="sm" className="!font-medium !text-gray-600 hover:!text-gray-900" onClick={saveDraft}>
                  Save as draft
                </Button>
                <Button variant="primary" size="sm" className={step === LAST ? "w-32" : "w-24"} onClick={onNext}>
                  {step === LAST && <img src={sendIconUrl} alt="" width={16} height={16} className="block size-4" />}
                  {step === LAST ? "Submit" : "Next"}
                </Button>
              </div>
            </div>
          </footer>
        )}
      </div>
    </StepHeaderStyleContext.Provider>
  );
}

/** The privacy note and help line under every TIS page (same as the CRF form). */
function SiteFooter() {
  return (
    <div className="mt-auto flex flex-col pb-6">
      <div className="flex items-center justify-center gap-6 border-0 border-t border-solid border-gray-100 py-1 text-center text-xs leading-[18px] text-[#9e9e9e]">
        <img src={privacyLockUrl} alt="" width={17} height={32} className="block h-8 w-[17px] shrink-0" />
        <p className="m-0">
          Your privacy matters. Learn how we collect and protect your data in our{" "}
          <a href="?step=privacy-policy" className="font-medium text-brand-500 no-underline hover:underline">
            Privacy Policy
          </a>
          .
        </p>
      </div>
      <p className="m-0 border-0 border-t border-solid border-gray-200 py-4 text-center text-xs leading-[18px] text-[#85888e] md:text-right">
        Need help? Contact us at{" "}
        <a href="mailto:crfsupport@dmcihomes.com" className="font-medium text-[#0a4dd7] no-underline hover:underline">
          crfsupport@dmcihomes.com
        </a>
      </p>
    </div>
  );
}

function Submitted({ email }: { email: string }) {
  return (
    <section className="mt-6 flex flex-col items-center gap-4 rounded-[20px] bg-white px-6 py-12 text-center">
      <img src={checkCircle} alt="" width={48} height={48} className="block size-12" />
      <h1 className="m-0 text-2xl font-bold leading-8 text-brand-500">TIS Submitted</h1>
      <p className="m-0 max-w-[560px] text-base leading-6 text-gray-700">
        Thank you. Your Tenant Information Sheet has been sent to your seller{email ? <> and a copy goes to <strong>{email}</strong></> : null}.
      </p>
      <p className="m-0 max-w-[560px] text-base leading-6 text-gray-700">
        Next, complete your Reservation Agreement. We have filled it in from your TIS.
      </p>
      {/* The RA form depends on the TIS: it opens with the TIS answers in "Lessee information". */}
      <a
        href="/ra-form"
        className="inline-flex h-10 items-center justify-center rounded-lg bg-brand-600 px-4 text-sm font-semibold text-white no-underline hover:bg-brand-700"
      >
        Continue to Reservation Agreement
      </a>
    </section>
  );
}
