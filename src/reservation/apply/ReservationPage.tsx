import { useEffect, useState } from "react";
import RAFormV4 from "../../RAFormV4";
import { StepCard } from "./ApplyLayout";
import IdentityStep from "./IdentityStep";
import SelfieStep from "./SelfieStep";
import ReservationPrivacyStep from "./ReservationPrivacyStep";
import LeasingPropertyStep from "./LeasingPropertyStep";
import { TIS_LESSEE } from "./tisLessee";

/**
 * The RA form: the reservation flow from MyDMCI ("Reservation Agreement"
 * button in the TIS confirmation email), served at /ra-form. It depends on
 * the TIS (/tis-form on the tis-old branch): the lessee submits the TIS
 * first, and step 2 ("Lessee information") starts from those TIS answers.
 *
 * The sales app's RA form v4 in the current system's layout (layout="system"):
 * plain DMCI logo, top "n/8 steps" bar, centred step titles, 8 steps (no
 * Additional documents). Steps 3, 4 and Data Privacy use MyDMCI's own designs.
 * There is no payment page here, so Submit ends on the form's Submitted state.
 * Figma: DMCI-SID-Portal "Customer Portal (Client)" RA frames (164005:156862 …).
 */
export default function ReservationPage() {
  // Kept here so the selfie step can show the ID uploaded in step 3.
  const [idFile, setIdFile] = useState<{ name: string; preview: string | null } | null>(null);
  const [selfie, setSelfie] = useState<string | null>(null);
  return (
    <RAFormV4
      layout="system"
      renderPropertyStep={() => <LeasingPropertyStep />}
      lesseePrefill={TIS_LESSEE}
      lesseePrefillNote={
        <>
          <span className="font-semibold">Filled in from your Tenant Information Sheet (TIS).</span> Check your details and update
          anything that has changed.
        </>
      }
      renderIdentityStep={(onReadyChange) => (
        <ReservationIdentityStep file={idFile} onFile={setIdFile} onReadyChange={onReadyChange} />
      )}
      renderSelfieStep={() => (
        // Figma 164005:160924.
        <StepCard title="Capture Live Selfie with ID" description="Take a live selfie holding your ID. Make sure your face and ID are clear.">
          <SelfieStep idPreview={idFile?.preview ?? null} selfie={selfie} onSelfie={setSelfie} />
        </StepCard>
      )}
      renderPrivacyStep={(onReadyChange) => (
        <StepCard title="Data Privacy Policy" description="Please read the Data Privacy Policy carefully before processing next step.">
          <ReservationPrivacyStep onReadyChange={onReadyChange} />
        </StepCard>
      )}
    />
  );
}

type IdFile = { name: string; preview: string | null } | null;

/** Step 3: the TIS "Verify Your Identity" step (Figma 164005:157743), in its white card. */
function ReservationIdentityStep({
  file,
  onFile,
  onReadyChange,
}: {
  file: IdFile;
  onFile: (file: IdFile) => void;
  onReadyChange: (ready: boolean) => void;
}) {
  useEffect(() => onReadyChange(!!file), [file, onReadyChange]);
  return (
    <StepCard title="Verify Your Identity" description="Upload a clear photo of your valid government-issued ID for identity verification">
      <IdentityStep
        fileName={file?.name ?? null}
        preview={file?.preview ?? null}
        onFile={(name, preview) => onFile({ name, preview })}
        onRemove={() => onFile(null)}
      />
    </StepCard>
  );
}
