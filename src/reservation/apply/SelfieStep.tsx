import { useEffect, useRef, useState } from "react";
import selfieExample1 from "../assets/selfie-examples/selfie-example-1.png";
import selfieExample2 from "../assets/selfie-examples/selfie-example-2.png";
import selfieExample3 from "../assets/selfie-examples/selfie-example-3.png";
import selfieExample4 from "../assets/selfie-examples/selfie-example-4.png";
import selfieExample5 from "../assets/selfie-examples/selfie-example-5.png";
import cameraBrand from "../assets/icons/camera-01-brand.svg";
import cameraWhite from "../assets/icons/camera-01-white.svg";
import sampleId from "../assets/review-sample-id.png";

/**
 * Live selfie holding the ID: camera on the left, the ID uploaded in the
 * previous step on the right.
 * Figma: DMCI-SID-Portal, "Capture Live Selfie with ID" 164005:160924.
 */

const EXAMPLES = [
  { src: selfieExample1, label: "Wrong: too far from the camera" },
  { src: selfieExample2, label: "Wrong: wearing sunglasses" },
  { src: selfieExample3, label: "Wrong: face turned away" },
  { src: selfieExample4, label: "Wrong: overexposed" },
  { src: selfieExample5, label: "Correct: face and ID clear" },
];

type CameraState = "idle" | "starting" | "live" | "denied";

export default function SelfieStep({
  idPreview,
  selfie,
  onSelfie,
}: {
  /** The ID uploaded in the previous step; a sample card shows when there is none. */
  idPreview: string | null;
  selfie: string | null;
  onSelfie: (photo: string | null) => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const [camera, setCamera] = useState<CameraState>("idle");

  function stop() {
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
  }
  // Turn the camera off when leaving the step.
  useEffect(() => stop, []);

  async function start() {
    setCamera("starting");
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false });
      setCamera("live");
    } catch {
      setCamera("denied");
    }
  }
  // Attach the stream once the <video> is on screen.
  useEffect(() => {
    if (camera === "live" && video.current && stream.current) {
      video.current.srcObject = stream.current;
      void video.current.play().catch(() => {});
    }
  }, [camera]);

  function capture() {
    const v = video.current;
    if (!v || !v.videoWidth) return;
    const canvas = document.createElement("canvas");
    canvas.width = v.videoWidth;
    canvas.height = v.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    // Mirror like the preview, so the photo matches what the person saw.
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(v, 0, 0);
    onSelfie(canvas.toDataURL("image/jpeg", 0.9));
    stop();
    setCamera("idle");
  }

  function retake() {
    onSelfie(null);
    void start();
  }

  return (
    <div className="flex flex-col gap-10">
      <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3 md:grid-cols-5" aria-label="Selfie examples">
        {EXAMPLES.map((e) => (
          <li key={e.label}>
            <img src={e.src} alt={e.label} width={187} height={110} className="block h-auto w-full" />
          </li>
        ))}
      </ul>

      <div className="flex flex-col gap-10 md:flex-row md:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-5">
          <div className="relative flex h-[360px] w-full flex-col items-center justify-center overflow-hidden rounded-xl border border-dashed border-[#6293f8] bg-[#f0f5ff] px-6 py-4">
            {selfie ? (
              <>
                <img src={selfie} alt="Your selfie with ID" className="absolute inset-0 size-full object-cover" />
                <button
                  type="button"
                  onClick={retake}
                  className="absolute bottom-4 left-1/2 flex h-10 -translate-x-1/2 cursor-pointer items-center gap-1 rounded-lg border-2 border-solid border-white/[0.12] bg-[#06318a] px-3.5 text-sm font-semibold leading-5 text-white shadow-[0_1px_2px_rgba(10,13,18,0.05),inset_0_0_0_1px_rgba(10,13,18,0.18),inset_0_-2px_0_rgba(10,13,18,0.05)] hover:bg-[#07389d] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#0a4dd7]/25"
                >
                  <img src={cameraWhite} alt="" width={20} height={20} className="block size-5" />
                  Retake selfie
                </button>
              </>
            ) : camera === "live" ? (
              <>
                <video ref={video} muted playsInline aria-label="Camera preview" className="absolute inset-0 size-full -scale-x-100 object-cover" />
                <button
                  type="button"
                  onClick={capture}
                  className="absolute bottom-4 left-1/2 flex h-10 -translate-x-1/2 cursor-pointer items-center gap-1 rounded-lg border-2 border-solid border-white/[0.12] bg-[#06318a] px-3.5 text-sm font-semibold leading-5 text-white shadow-[0_1px_2px_rgba(10,13,18,0.05),inset_0_0_0_1px_rgba(10,13,18,0.18),inset_0_-2px_0_rgba(10,13,18,0.05)] hover:bg-[#07389d] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#0a4dd7]/25"
                >
                  <img src={cameraWhite} alt="" width={20} height={20} className="block size-5" />
                  Take selfie
                </button>
              </>
            ) : (
              <div className="flex w-[320px] max-w-full flex-col items-center gap-10">
                <div className="flex w-full flex-col items-center gap-5">
                  <span className="flex size-12 items-center justify-center rounded-full bg-white">
                    <img src={cameraBrand} alt="" width={24} height={24} className="block size-6" />
                  </span>
                  <div className="flex w-full flex-col gap-1.5 text-center">
                    <p className="m-0 text-base font-semibold leading-6 text-[#07389d]">Camera Access Required</p>
                    <p className="m-0 text-sm leading-5 text-[#111827]">
                      {camera === "denied"
                        ? "We couldn't open your camera. Allow camera access in your browser settings, then try again."
                        : "To verify your identity, we need access to your camera to take a live selfie."}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={start}
                  disabled={camera === "starting"}
                  className="flex h-10 cursor-pointer items-center gap-1 rounded-lg border-2 border-solid border-white/[0.12] bg-[#06318a] px-3.5 text-sm font-semibold leading-5 text-white shadow-[0_1px_2px_rgba(10,13,18,0.05),inset_0_0_0_1px_rgba(10,13,18,0.18),inset_0_-2px_0_rgba(10,13,18,0.05)] hover:bg-[#07389d] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#0a4dd7]/25 disabled:cursor-wait disabled:opacity-70"
                >
                  <img src={cameraWhite} alt="" width={20} height={20} className="block size-5" />
                  {camera === "denied" ? "Try Again" : "Allow Camera Access"}
                </button>
              </div>
            )}
          </div>

          <div className="rounded-md border-0 border-l-[3px] border-solid border-[#f79009] bg-[#fef0c7] px-4 py-2 text-sm leading-5 text-[#93370d]">
            <p className="m-0 mb-3.5 font-bold">Important:</p>
            <ul className="m-0 list-disc pl-[21px]">
              <li>Ensure the face on your ID matches your live selfie.</li>
              <li>Ensure the ID belongs to you and that you are the person holding it in the selfie.</li>
            </ul>
          </div>
        </div>

        <section aria-label="Your uploaded government issued ID" className="flex h-[360px] min-w-0 flex-1 flex-col items-center overflow-hidden rounded-xl bg-[#f0f0f1]">
          <p className="m-0 flex w-full flex-1 items-center px-5 text-sm font-semibold leading-5 text-[#111827]">
            Your Uploaded Government Issued ID
          </p>
          <img
            src={idPreview ?? sampleId}
            alt="Your uploaded ID"
            className="block max-h-[259px] w-[404px] max-w-[calc(100%-40px)] object-contain shadow-[0_4px_4px_rgba(0,0,0,0.25)]"
          />
          <p className="m-0 flex w-full flex-1 items-center px-5 text-xs leading-[18px] text-[#374151]">
            Uploaded earlier and used to verify your identity.
          </p>
        </section>
      </div>
    </div>
  );
}
