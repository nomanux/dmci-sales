import { useEffect, useState } from "react";
import BuyerDetailsStep from "@/BuyerDetailsStep";
import { StepHeaderStyleContext } from "@/StepHeaderV3";
import { navigate } from "../router";
import { loadInvite } from "../invite";
import ApplyLayout, { StepCard, StepFooter, TIS_STEPS } from "./ApplyLayout";
import IdentityStep from "./IdentityStep";
import LeaseTermsStep from "./LeaseTermsStep";
import HouseholdStep from "./HouseholdStep";
import ReviewStep from "./ReviewStep";
import { existingProfile, loadDraft, saveDraft, sendMail, todayIso, type TisDraft } from "./tisData";

/**
 * /mydmci/apply/:code/form/:step: the client's Tenant Information Sheet, 5 steps.
 *   1 Verify Your Identity        Figma 163747:145914
 *   2 Personal data and contact   Figma 163745:109411 (reuses the sales app's /ra-form1 BuyerDetailsStep, without its left stepper)
 *   3 Lessee Information          Figma 163745:113304
 *   4 Household and vehicles      Figma 163745:117097
 *   5 Review & Submit             Figma 163747:135723
 * Submit sends the "TIS Form Submission Success" email (Figma 163904:136111)
 * to the mail preview and opens the submitted screen.
 */

const STEP_COPY: Record<number, { title?: string; description?: string }> = {
  1: { title: "Verify Your Identity", description: "Upload a clear photo of your valid government-issued ID for identity verification" },
  // Step 2's reused BuyerDetailsStep shows its own heading.
  2: {},
  3: { title: "Lessee Information", description: "Your seller set these details. Review them before you continue." },
  4: { title: "Household and vehicles", description: "List everyone who will live in the unit." },
  5: { title: "Review & Submit", description: "Review the details below to ensure they are correct and up to date before submission." },
};

const newRegistrationNo = () => `CRN-${Math.floor(100000 + Math.random() * 900000)}`;

export default function TisFormPage({ code, step }: { code: string; step: number }) {
  const invite = loadInvite(code);
  const [draft, setDraft] = useState<TisDraft>(() => loadDraft(code));
  const [savedNote, setSavedNote] = useState<string | null>(null);

  // The privacy agreement comes first.
  useEffect(() => {
    if (!draft.agreedPrivacy) navigate(`apply/${code}/privacy`, { replace: true });
  }, [draft.agreedPrivacy, code]);

  useEffect(() => {
    window.scrollTo(0, 0);
    setSavedNote(null);
  }, [step]);

  const patch = (change: Partial<TisDraft>) => setDraft((d) => ({ ...d, ...change }));
  const persist = (change: Partial<TisDraft> = {}) => {
    const next = { ...draft, ...change, step: Math.max(draft.step, step) };
    setDraft(next);
    return saveDraft(code, next);
  };
  const go = (n: number) => navigate(`apply/${code}/form/${n}`);

  function saveAsDraft() {
    const ok = persist({ savedAt: new Date().toISOString() });
    setSavedNote(ok ? "Draft saved" : "Could not save the draft in this browser");
  }

  function next() {
    if (step < TIS_STEPS) {
      persist();
      go(step + 1);
      return;
    }
    const registrationNo = draft.registrationNo ?? newRegistrationNo();
    persist({ submittedOn: todayIso(), registrationNo });
    sendMail({ kind: "tis-submitted", code, sentOn: todayIso() });
    navigate(`apply/${code}/submitted`);
  }

  const copy = STEP_COPY[step];
  // Next is never blocked: every step can be skipped.
  const nextDisabled = false;

  return (
    <ApplyLayout step={step}>
      <StepCard title={copy.title} description={copy.description}>
        {step === 1 && (
          <IdentityStep
            fileName={draft.idFileName}
            preview={draft.idPreview}
            onFile={(name, preview) => patch({ idFileName: name, idPreview: preview })}
            onRemove={() => patch({ idFileName: null, idPreview: null })}
          />
        )}
        {step === 2 && (
          <div className="min-w-0">
            {/* Lessee mode: lease wording, co-lessees, no buyer-only parts (reason, awareness, representative, PEP). */}
            {/* "system": the plain centred title the other TIS steps use, without the sales "2/9" ring. */}
            <StepHeaderStyleContext.Provider value="system">
              {/* An existing customer who signed in starts from their account details. */}
              <BuyerDetailsStep variant="lessee" prefill={draft.existing ? existingProfile(invite.email).details : undefined} />
            </StepHeaderStyleContext.Provider>
          </div>
        )}
        {step === 3 && <LeaseTermsStep invite={invite} />}
        {step === 4 && <HouseholdStep draft={draft} patch={patch} />}
        {step === 5 && <ReviewStep draft={draft} onEdit={go} confirmed={draft.confirmed} onConfirm={(v) => patch({ confirmed: v })} />}

        <StepFooter
          onPrevious={step > 1 ? () => go(step - 1) : () => navigate(`apply/${code}/privacy`)}
          onSaveDraft={saveAsDraft}
          onNext={next}
          nextDisabled={nextDisabled}
          submit={step === TIS_STEPS}
          savedNote={savedNote}
        />
      </StepCard>
    </ApplyLayout>
  );
}
