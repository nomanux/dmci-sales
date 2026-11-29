import { useEffect, useState } from "react";
import RAFormV4 from "@/RAFormV4";
import { navigate } from "../router";
import { StepCard } from "./ApplyLayout";
import IdentityStep from "./IdentityStep";
import SelfieStep from "./SelfieStep";
import ReservationPrivacyStep from "./ReservationPrivacyStep";

/**
 * /mydmci/reservation/:code: where the TIS confirmation email's
 * "Reservation Agreement" button lands.
 *
 * Uses the sales app's RA form steps in the current system's layout
 * (layout="system"): plain DMCI logo, top "n/8 steps" bar, centred step
 * titles, and no Additional documents step. Submit opens the reservation
 * payment page. Steps 3, 4 and Data Privacy use MyDMCI's own designs.
 * Figma: DMCI-SID-Portal "Customer Portal (Client)" RA frames (164005:156862 …).
 */
export default function ReservationStubPage({ code }: { code: string }) {
  // Kept here so the selfie step can show the ID uploaded in step 3.
  const [idFile, setIdFile] = useState<{ name: string; preview: string | null } | null>(null);
  const [selfie, setSelfie] = useState<string | null>(null);
  return (
    <RAFormV4
      layout="system"
      onSubmitted={() => navigate(`payment/${code}`)}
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
