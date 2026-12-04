import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Button from "../Button";
import { StepHeaderStyleContext } from "../StepHeaderV3";
import { sendIconUrl } from "../assets/figmaAssets";
import IdentityStep from "../reservation/apply/IdentityStep";
import { Logo, StepCard } from "../reservation/apply/ApplyLayout";
import privacyLockUrl from "./assets/privacy-lock.png";
import checkCircle from "../reservation/assets/icons/check-circle-success.svg";
import PrivacyStep from "./PrivacyStep";
import PersonalInfoStep from "./PersonalInfoStep";
import AdditionalInfoStep from "./AdditionalInfoStep";
import InquiryStep from "./InquiryStep";
import AgreementStep from "./AgreementStep";
import ReviewStep, { type ReviewTarget } from "./ReviewStep";
import { initialCrfData, type CrfData } from "./data";

/**
 * The CRF (Client Registration Form) flow, served at /crf-form?step=<slug>.
 * Same shell as the RA form's "system" layout: DMCI logo header, "n/6 steps"
 * bar on top, the step in a white card, and a fixed Previous / Save as draft /
 * Next footer. The Privacy Policy page comes first, without the stepper.
 * Figma: DMCI-CRF-RA, Page 14, CRF flow (175307:197588).
 */

type StepDef = { slug: string; title: string; description: string };

const PRIVACY = "privacy-policy";
const STEPS: StepDef[] = [
  { slug: "verify-identity", title: "Verify Your Identity", description: "Upload a clear photo of your valid government-issued ID for identity verification" },
  { slug: "personal-information", title: "Your Personal Information", description: "Please enter your name and contact details as they appear on official documents." },
  { slug: "additional-information", title: "Additional Personal Information", description: "Please tell us more about yourself so we can assist you." },
  { slug: "inquiry-details", title: "Inquiry Details", description: "Tell us how you learned about DMCI Homes and what you’re interested in." },
  { slug: "registration-agreement", title: "Client Registration Agreement", description: "Enter your personal information as it appears on your official records." },
  { slug: "review-and-submit", title: "Review & Submit", description: "Review the details below to ensure they are correct and up to date before submission." },
];
const LAST = STEPS.length - 1;
const DRAFT_KEY = "crf-form-draft";

/** -1 is the privacy page; 0..5 are the numbered steps. */
function readStepFromUrl(): number {
  const slug = new URLSearchParams(window.location.search).get("step");
  return STEPS.findIndex((s) => s.slug === slug);
}

function loadDraft(): CrfData {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (raw) return { ...initialCrfData(), ...JSON.parse(raw) };
  } catch {
    /* storage blocked or bad JSON: start fresh */
  }
  return initialCrfData();
}

export default function CRFForm() {
  const [data, setData] = useState<CrfData>(loadDraft);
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

  const goEdit = (target: ReviewTarget) => setStep(target === "personal" ? 1 : target === "additional" ? 2 : 3);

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
  if (submitted) body = <Submitted email={data.personal.email} />;
  else if (step < 0)
    body = <PrivacyStep agreed={data.privacyAgreed} onAgreedChange={(privacyAgreed) => setData({ ...data, privacyAgreed })} onContinue={() => setStep(0)} />;
  else
    body = (
      <StepCard title={current!.title} description={current!.description}>
        {step === 0 && (
          <IdentityStep
            fileName={data.buyerId?.name ?? null}
            preview={data.buyerId?.preview ?? null}
            onFile={(name, preview) => setData({ ...data, buyerId: { name, preview: preview ?? "" } })}
            onRemove={() => setData({ ...data, buyerId: null })}
          />
        )}
        {step === 1 && <PersonalInfoStep data={data} onChange={setData} />}
        {step === 2 && <AdditionalInfoStep data={data} onChange={setData} />}
        {step === 3 && <InquiryStep data={data} onChange={setData} />}
        {step === 4 && <AgreementStep />}
        {step === 5 && <ReviewStep confirmed={data.confirmed} onConfirmedChange={(confirmed) => setData({ ...data, confirmed })} onEdit={goEdit} />}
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
              <div role="progressbar" aria-label="Client Registration Form progress" aria-valuemin={1} aria-valuemax={STEPS.length} aria-valuenow={step + 1} className="flex gap-1.5">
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

/** The privacy note and help line under every CRF page. */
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
      <h1 className="m-0 text-2xl font-bold leading-8 text-brand-500">CRF Submitted</h1>
      <p className="m-0 max-w-[560px] text-base leading-6 text-gray-700">
        Thank you. Your Client Registration Form has been sent to your agent{email ? <> and a copy goes to <strong>{email}</strong></> : null}.
      </p>
    </section>
  );
}
