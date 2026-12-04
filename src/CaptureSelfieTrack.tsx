import { useEffect, useRef, useState, type CSSProperties } from "react";
import Button from "./Button";
import BuyerDetailsStep from "./BuyerDetailsStep";
import BuyerPropertyStep from "./BuyerPropertyStep";
import IdentityVerificationStep from "./IdentityVerificationStep";
import TermsStep from "./TermsStep";
import DataPrivacyStep from "./DataPrivacyStep";
import ConsentStep from "./ConsentStep";
import ReviewStep from "./ReviewStep";
import StepHeader from "./StepHeader";
import ExamplePhotoPreview, { type ExamplePhoto } from "./ExamplePhotoPreview";
import ExampleThumb from "./ExampleThumb";
import {
  COUNTDOWN_DELAY_MS,
  COUNTDOWN_FROM,
  CaptureGuides,
  MIRROR_STYLE,
  RotateToLandscapePrompt,
  checkFaceFit,
  isCardInGuide,
  loadFaceApi,
  lockLandscape,
  releaseLandscape,
  usePhoneOrientation,
  type FaceFit,
} from "./selfieCapture";
import {
  dmciLogoUrl,
  idCardImageUrl,
  thumbnailPhoto1Url,
  thumbnailPhoto2Url,
  thumbnailPhoto3Url,
  thumbnailPhoto4Url,
  thumbnailOverexposedUrl,
  sendIconUrl,
} from "./assets/figmaAssets";

type CaptureMode = "selfie" | "upload";

type IconProps = { className?: string };

const lucideProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

function CameraIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width="24"
      height="24"
      color="currentColor"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    >
      <path
        d="M12.6974 3.5H11.303C10.5884 3.5 10.2311 3.5 9.91067 3.612C9.71499 3.68039 9.53113 3.77879 9.36568 3.90367C9.09474 4.10816 8.89655 4.40544 8.50018 5L8.50017 5.00001C8.29717 5.30453 7.99794 5.75337 7.87867 5.87871C7.58314 6.18927 7.19563 6.39666 6.77329 6.47029C6.60284 6.5 6.41985 6.5 6.05387 6.5C5.07379 6.5 4.58376 6.5 4.18307 6.61342C3.18074 6.89716 2.39734 7.68055 2.1136 8.68289C2.00018 9.08357 2.00018 9.57361 2.00018 10.5537V14.5C2.00018 17.3284 2.00018 18.7426 2.87886 19.6213C3.75754 20.5 5.17176 20.5 8.00018 20.5H16.0002C18.8286 20.5 20.2428 20.5 21.1215 19.6213C22.0002 18.7426 22.0002 17.3284 22.0002 14.5V10.5537C22.0002 9.57361 22.0002 9.08357 21.8868 8.68289C21.603 7.68055 20.8196 6.89716 19.8173 6.61342C19.4166 6.5 18.9266 6.5 17.9465 6.5C17.5805 6.5 17.3975 6.5 17.2271 6.47029C16.8047 6.39666 16.4172 6.18927 16.1217 5.87871C16.0024 5.75336 15.7032 5.30451 15.5002 5C15.1038 4.40544 14.9056 4.10816 14.6347 3.90367C14.4692 3.77879 14.2854 3.68039 14.0897 3.612C13.7693 3.5 13.412 3.5 12.6974 3.5Z"
        strokeLinejoin="round"
      />
      <path
        d="M16.0002 13C16.0002 15.2091 14.2093 17 12.0002 17C9.79104 17 8.00018 15.2091 8.00018 13C8.00018 10.7909 9.79104 9 12.0002 9C14.2093 9 16.0002 10.7909 16.0002 13Z"
        strokeLinejoin="round"
      />
      <path d="M19.1252 9.5H19.0002M19.2502 9.5C19.2502 9.63807 19.1383 9.75 19.0002 9.75C18.8621 9.75 18.7502 9.63807 18.7502 9.5C18.7502 9.36193 18.8621 9.25 19.0002 9.25C19.1383 9.25 19.2502 9.36193 19.2502 9.5Z" />
    </svg>
  );
}

// Camera-blocked box border: Figma's 7px dash / 7px gap in #6293f8, which a
// CSS `border-dashed` can't set. (Stroke is 2px; the outer half is clipped.)
const CAMERA_BLOCKED_BORDER = {
  backgroundImage:
    "url(\"data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg'%3e%3crect width='100%25' height='100%25' fill='none' rx='12' ry='12' stroke='%236293F8' stroke-width='2' stroke-dasharray='7%2c7'/%3e%3c/svg%3e\")",
} as const;

function UploadIcon({ className }: IconProps) {
  return (
    <svg className={className} {...lucideProps}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" x2="12" y1="3" y2="15" />
    </svg>
  );
}

function TrashIcon({ className }: IconProps) {
  return (
    <svg className={className} {...lucideProps}>
      <path d="M3 6h18" />
      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
      <line x1="10" x2="10" y1="11" y2="17" />
      <line x1="14" x2="14" y1="11" y2="17" />
    </svg>
  );
}

function ExpandIcon({ className }: IconProps) {
  return (
    <svg className={className} {...lucideProps}>
      <path d="M8 3H5a2 2 0 0 0-2 2v3" />
      <path d="M21 8V5a2 2 0 0 0-2-2h-3" />
      <path d="M3 16v3a2 2 0 0 0 2 2h3" />
      <path d="M16 21h3a2 2 0 0 0 2-2v-3" />
    </svg>
  );
}

function ChevronDownIcon({ className }: IconProps) {
  return (
    <svg className={className} {...lucideProps}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function CloseIcon({ className }: IconProps) {
  return (
    <svg className={className} {...lucideProps}>
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

function RotateCcwIcon({ className }: IconProps) {
  return (
    <svg className={className} {...lucideProps}>
      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
    </svg>
  );
}

function CircleCheckIcon({ className }: IconProps) {
  return (
    <svg className={className} {...lucideProps}>
      <circle cx="12" cy="12" r="10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

function CircleAlertIcon({ className }: IconProps) {
  return (
    <svg className={className} {...lucideProps}>
      <circle cx="12" cy="12" r="10" />
      <line x1="12" x2="12" y1="8" y2="12" />
      <line x1="12" x2="12.01" y1="16" y2="16" />
    </svg>
  );
}

interface ThumbnailAttempt {
  id: string;
  photo: string;
  label: string;
  status: "rejected" | "accepted";
}

// Rejected examples first, the good one last.
const THUMBNAIL_ATTEMPTS: ThumbnailAttempt[] = [
  { id: "attempt-1", photo: thumbnailPhoto1Url, label: "Too far", status: "rejected" },
  { id: "attempt-2", photo: thumbnailPhoto2Url, label: "Sunglasses on", status: "rejected" },
  { id: "attempt-3", photo: thumbnailPhoto3Url, label: "Face turned", status: "rejected" },
  { id: "attempt-5", photo: thumbnailOverexposedUrl, label: "Overexposed", status: "rejected" },
  { id: "attempt-4", photo: thumbnailPhoto4Url, label: "Good example", status: "accepted" },
];
const PREVIEW_EXAMPLES: ExamplePhoto[] = THUMBNAIL_ATTEMPTS.map(({ photo, label, status }) => ({
  photo,
  label,
  accepted: status === "accepted",
}));

const TOTAL_STEPS = 8;
const BUYER_PROPERTY_STEP = 1;
const BUYER_DETAILS_STEP = 2;
const IDENTITY_STEP = 3;
const SELFIE_STEP = 4;
const TERMS_STEP = 5;
const PRIVACY_STEP = 6;
const CONSENT_STEP = 7;
const REVIEW_STEP = 8;
// Steps that have a screen in this prototype; the rest can't be opened yet.
const STEPS_WITH_CONTENT = [BUYER_PROPERTY_STEP, BUYER_DETAILS_STEP, IDENTITY_STEP, SELFIE_STEP, TERMS_STEP, PRIVACY_STEP, CONSENT_STEP, REVIEW_STEP];
// URL slug per step (index = step - 1), shown as /ra-form?step=<slug> so the
// address bar tracks the current step and a refresh reopens it.
const STEP_SLUGS = [
  "buyer-property",
  "representative-details",
  "identity-verification",
  "live-selfie",
  "terms-and-conditions",
  "data-privacy",
  "consent-and-acceptance",
  "review-and-submit",
];
// Step names (index = step - 1), read out by the top progress bar.
const STEP_NAMES = [
  "Buyer & Property",
  "Representative Details",
  "Identity Verification",
  "Live Selfie",
  "Terms & Conditions",
  "Data Privacy",
  "Consent & Acceptance",
  "Review & Submit",
];

function readStepFromUrl(): number {
  if (typeof window === "undefined") return BUYER_PROPERTY_STEP;
  const slug = new URLSearchParams(window.location.search).get("step");
  const step = slug ? STEP_SLUGS.indexOf(slug) + 1 : 0;
  return STEPS_WITH_CONTENT.includes(step) ? step : BUYER_PROPERTY_STEP;
}

export default function CaptureSelfieTrack() {
  // Phones: the live camera only runs full screen in landscape (an upright
  // 16:9 frame is too small to fit face + ID), so they start on Upload.
  // Upright, or after closing the full-screen view, a rotate / open-camera
  // prompt replaces the camera.
  const { isPhone, isPortrait } = usePhoneOrientation();
  const [captureMode, setCaptureMode] = useState<CaptureMode>(isPhone ? "upload" : "selfie");
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  // False on browsers with no camera API: retrying can't help there.
  const cameraSupported = typeof navigator !== "undefined" && !!navigator.mediaDevices?.getUserMedia;
  const [retryToken, setRetryToken] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);
  // "Check your photo" example open in the preview, by index.
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);
  const [faceFit, setFaceFit] = useState<FaceFit>("none");
  const faceDetected = faceFit === "ok";
  const [idHeld, setIdHeld] = useState(false);
  const [currentStep, setCurrentStep] = useState(readStepFromUrl);
  // Mirror the step into the URL. replaceState keeps the router's history
  // depth, so browser Back still leaves the form rather than stepping through it.
  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.set("step", STEP_SLUGS[currentStep - 1]);
    window.history.replaceState(window.history.state, "", url);
  }, [currentStep]);
  // Next / Submit never wait on a step (no required upload or ticked boxes):
  // every step can be passed freely. Submitted only locks Submit once sent.
  const [submitted, setSubmitted] = useState(false);
  const onSelfieStep = currentStep === SELFIE_STEP;

  const [rotateFailed, setRotateFailed] = useState(false);
  const phoneCameraBlocked = isPhone && (isPortrait || !isExpanded);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const detectionCanvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  // The footer is fixed over the page, so main reserves exactly its height
  // (+ the same gap as above the card) instead of a guessed pb-24. That keeps
  // the gap above and below each step card equal at any width.
  const footerRef = useRef<HTMLElement>(null);
  const [footerHeight, setFooterHeight] = useState(0);
  useEffect(() => {
    const footer = footerRef.current;
    if (!footer) return;
    const observer = new ResizeObserver(() => setFooterHeight(footer.offsetHeight));
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  const stopStream = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  };

  useEffect(() => {
    if (!onSelfieStep || captureMode !== "selfie" || capturedImage || phoneCameraBlocked) {
      stopStream();
      return;
    }

    let cancelled = false;
    setCameraError(null);

    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(
        "This browser can't access the camera. Try uploading a photo instead.",
      );
      return;
    }

    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: "user" }, audio: false })
      .then((stream) => {
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCameraError(
            "Camera access was blocked. Allow camera permission in your browser, then try again.",
          );
        }
      });

    return () => {
      cancelled = true;
      stopStream();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onSelfieStep, captureMode, capturedImage, retryToken, phoneCameraBlocked]);

  useEffect(() => {
    if (
      !onSelfieStep ||
      captureMode !== "selfie" ||
      capturedImage ||
      cameraError ||
      phoneCameraBlocked
    ) {
      setFaceFit("none");
      setIdHeld(false);
      return;
    }

    let cancelled = false;
    setFaceFit("none");
    setIdHeld(false);

    let intervalId: number | undefined;

    loadFaceApi()
      .then(() => {
        if (cancelled) return;
        intervalId = window.setInterval(async () => {
          const video = videoRef.current;
          if (!video || video.readyState < 2) return;

          try {
            const faceapi = window.faceapi;
            // All faces, so the small photo printed on the ID can't stand
            // in for the person's own face.
            const results = await faceapi.detectAllFaces(
              video,
              new faceapi.TinyFaceDetectorOptions({
                inputSize: 224,
                scoreThreshold: 0.5,
              }),
            );
            if (!cancelled) {
              setFaceFit(
                checkFaceFit(
                  video,
                  (results ?? []).map((d: { box: { x: number; y: number; width: number; height: number } }) => d.box),
                ),
              );
            }
          } catch {
            // transient decode/timing errors are fine to ignore
          }

          if (!cancelled) {
            setIdHeld(isCardInGuide(video, detectionCanvasRef.current));
          }
        }, 500);
      })
      .catch(() => {
        // If the CDN can't be reached, fall back to leaving both flags false
      });

    return () => {
      cancelled = true;
      if (intervalId) window.clearInterval(intervalId);
    };
  }, [onSelfieStep, captureMode, capturedImage, cameraError, retryToken, phoneCameraBlocked]);

  useEffect(() => {
    if (videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [isExpanded]);

  // Phones: turning sideways opens the full-screen camera, turning upright
  // closes it. (Closing with ✕ while sideways stays closed: isExpanded isn't a
  // dependency, so this only re-runs on a real change.)
  useEffect(() => {
    if (!isPhone || !onSelfieStep || captureMode !== "selfie" || capturedImage) return;
    setIsExpanded(!isPortrait);
  }, [isPhone, isPortrait, onSelfieStep, captureMode, capturedImage]);

  // Hand rotation back once the full-screen view closes (in case "Rotate
  // screen" locked it to landscape).
  useEffect(() => {
    if (!isExpanded) releaseLandscape();
  }, [isExpanded]);

  const openPhoneCamera = async () => {
    if (isPortrait) setRotateFailed(!(await lockLandscape()));
    else setIsExpanded(true);
  };

  useEffect(() => {
    if (!isExpanded) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsExpanded(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isExpanded]);

  const handleModeChange = (mode: CaptureMode) => {
    setCaptureMode(mode);
    setCapturedImage(null);
    setCameraError(null);
    setIsExpanded(false);
    // Phones: "Take Selfie" goes straight to the sideways camera, same as "Rotate screen".
    if (mode === "selfie" && isPhone) openPhoneCamera();
  };

  useEffect(() => {
    const canCapture =
      onSelfieStep &&
      captureMode === "selfie" &&
      !capturedImage &&
      !cameraError &&
      !phoneCameraBlocked;
    if (!canCapture) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.code === "Space" && !event.repeat) {
        event.preventDefault();
        handleCaptureRef.current();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onSelfieStep, captureMode, capturedImage, cameraError, phoneCameraBlocked]);

  const handleCapture = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.videoWidth === 0) return;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    // Stay in full screen (if open) so the user can review and confirm the shot
    setCapturedImage(canvas.toDataURL("image/png"));
  };
  const handleCaptureRef = useRef(handleCapture);
  handleCaptureRef.current = handleCapture;

  // Auto capture: once the face and ID are both in frame, count 3-2-1 and
  // take the photo. Detection runs every 500ms and can miss a single frame,
  // so a lost match only cancels the countdown after a short grace period.
  // Only in the full-screen view: the small desktop preview is a plain camera
  // with no guides to show the countdown on, so there the shutter is manual.
  const readyToCapture =
    onSelfieStep &&
    captureMode === "selfie" &&
    isExpanded &&
    !capturedImage &&
    !cameraError &&
    !phoneCameraBlocked &&
    faceDetected &&
    idHeld;
  const readyRef = useRef(readyToCapture);
  readyRef.current = readyToCapture;
  const [countdown, setCountdown] = useState<number | null>(null);

  useEffect(() => {
    if (readyToCapture) {
      // Give the person a moment to settle: the face and ID must stay in
      // place for COUNTDOWN_DELAY_MS before 3-2-1 begins.
      const t = window.setTimeout(() => setCountdown((c) => c ?? COUNTDOWN_FROM), COUNTDOWN_DELAY_MS);
      return () => window.clearTimeout(t);
    }
    const t = window.setTimeout(() => setCountdown(null), 700);
    return () => window.clearTimeout(t);
  }, [readyToCapture]);

  useEffect(() => {
    if (countdown === null) return;
    const t = window.setTimeout(() => {
      if (countdown > 1) {
        setCountdown(countdown - 1);
        return;
      }
      setCountdown(null);
      // Only shoot if the face and ID are still in frame at the last moment.
      if (readyRef.current) handleCaptureRef.current();
    }, 1000);
    return () => window.clearTimeout(t);
  }, [countdown]);

  const handleRetake = () => {
    setCapturedImage(null);
  };

  const handleDelete = () => {
    setCapturedImage(null);
    setIsExpanded(false);
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setCapturedImage(reader.result as string);
    reader.readAsDataURL(file);
  };

  const showLiveVideoCompact =
    captureMode === "selfie" && !capturedImage && !cameraError && !isExpanded && !isPhone;
  const showPhonePrompt =
    isPhone && captureMode === "selfie" && !capturedImage && !isExpanded;
  const showLiveVideoExpanded =
    captureMode === "selfie" && !capturedImage && !cameraError && isExpanded;
  const scrollRef = useRef<HTMLDivElement>(null);
  const goToStep = (step: number) => {
    if (!STEPS_WITH_CONTENT.includes(step)) return;
    setIsExpanded(false);
    setCurrentStep(step);
    // Each step opens at its top (on phones the page scrolls, so Next is
    // pressed from the bottom of the previous step).
    scrollRef.current?.scrollTo({ top: 0 });
  };
  const stepPosition = STEPS_WITH_CONTENT.indexOf(currentStep);
  const previousStep = STEPS_WITH_CONTENT[stepPosition - 1];
  const nextStep = STEPS_WITH_CONTENT[stepPosition + 1];
  const handlePrevious = () => goToStep(previousStep);
  const handleNext = () =>
    currentStep === REVIEW_STEP ? setSubmitted(true) : nextStep !== undefined && goToStep(nextStep);
  const nextLabel =
    currentStep === REVIEW_STEP ? (
      <>
        <img src={sendIconUrl} alt="" width={16} height={16} />
        {submitted ? "Submitted" : "Submit"}
      </>
    ) : (
      "Next"
    );

  return (
    <div
      className="flex flex-col h-[100dvh] w-full font-sans overflow-hidden bg-gray-50"
      style={{ "--footer-h": footerHeight + "px" } as CSSProperties}
    >
      <header className="bg-white border-b border-gray-200 flex justify-center">
        <div className="w-full max-w-[1280px] h-[72px] px-4 md:px-0 flex items-center justify-between">
          <div className="flex items-center">
            <img
              className="h-8 w-auto"
              src={dmciLogoUrl}
              alt="DMCI Homes Sales"
            />
          </div>
        </div>
      </header>

      {/* Top progress bar (Figma "Progress bar container"): step count over
          one thin segment per step, filled up to the current step. */}
      <div className="bg-white flex justify-center px-4 md:px-0 py-3 md:py-5">
        <div
          role="progressbar"
          aria-label={`Step ${currentStep} of ${TOTAL_STEPS}: ${STEP_NAMES[currentStep - 1]}`}
          aria-valuemin={1}
          aria-valuemax={TOTAL_STEPS}
          aria-valuenow={currentStep}
          className="w-full max-w-[768px] flex flex-col gap-2 md:gap-3"
        >
          <p className="m-0 text-sm leading-5 text-gray-900">
            {currentStep}/{TOTAL_STEPS} steps
          </p>
          <div className="flex gap-1.5">
            {STEP_NAMES.map((name, idx) => (
              <div
                key={name}
                className={`flex-1 h-1.5 rounded-full transition-colors duration-300 ${
                  idx < currentStep ? "bg-brand-400" : "bg-gray-100"
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Everything below the header and progress bar scrolls as one page,
          full width, so the scrollbar sits at the window's edge and the header
          and progress bar stay put. Steps grow with their content (no scrolling
          inside the card); the bottom padding keeps the last fields clear of
          the fixed footer. */}
      <div ref={scrollRef} className="flex-1 min-h-0 overflow-y-auto flex justify-center items-start md:px-4 md:pt-6 pb-[var(--footer-h)] md:pb-[calc(var(--footer-h)+1.5rem)]">
        <main className="w-full md:w-[1024px] flex justify-center items-start">
          <div className="w-full flex flex-col">
          {currentStep === BUYER_PROPERTY_STEP ? (
            <BuyerPropertyStep />
          ) : currentStep === BUYER_DETAILS_STEP ? (
            <BuyerDetailsStep />
          ) : currentStep === IDENTITY_STEP ? (
            <IdentityVerificationStep />
          ) : currentStep === TERMS_STEP ? (
            <TermsStep />
          ) : currentStep === PRIVACY_STEP ? (
            <DataPrivacyStep />
          ) : currentStep === CONSENT_STEP ? (
            <ConsentStep />
          ) : currentStep === REVIEW_STEP ? (
            <ReviewStep onEdit={goToStep} />
          ) : (
            <section className="w-full md:max-h-full bg-white rounded-none md:rounded-[16px] overflow-hidden flex flex-col border border-[#e4e8f0]">
              <StepHeader
                title="Capture Live Selfie with ID"
                className="px-4 md:px-8 pt-6 pb-6 flex-shrink-0"
              >
                Take a live selfie holding your ID. Make sure your face and ID
                are clear.
              </StepHeader>

              {/* Only the card body scrolls; the title stays put. */}
              <div className="md:flex-1 md:min-h-0 md:overflow-y-auto">
              <div className="px-4 md:px-8 pb-6 flex flex-col gap-6 md:gap-10 min-h-0">
                {/* Example selfies (Figma): rejected ones first, the good one last.
                    Each opens the full-size preview; its label is the tooltip. */}
                <ul aria-label="Example selfies" className="m-0 p-0 list-none grid grid-cols-5 gap-2 md:gap-4">
                  {THUMBNAIL_ATTEMPTS.map((attempt, index) => (
                    <li key={attempt.id}>
                      <ExampleThumb
                        photo={attempt.photo}
                        label={attempt.label}
                        ok={attempt.status === "accepted"}
                        onClick={() => setPreviewIndex(index)}
                        inset="selfie"
                      />
                    </li>
                  ))}
                </ul>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10 min-h-0">
                  <div className="flex flex-col gap-4">
                    <div className="md:flex gap-0 p-1 bg-gray-100 rounded-[12px] w-full md:w-fit hidden">
                      <button
                        type="button"
                        role="tab"
                        aria-selected={captureMode === "selfie"}
                        className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-4 md:px-3.5 py-3 md:py-1.5 rounded-lg border-none ${captureMode === "selfie" ? "bg-white text-[#052b78] shadow-[0_1px_2px_-1px_rgba(10,12.67,18,0.1),0_1px_3px_rgba(10,12.67,18,0.1)]" : "bg-transparent text-gray-700 hover:bg-blue-50"} text-sm font-semibold leading-5 cursor-pointer transition-all duration-200`}
                        onClick={() => handleModeChange("selfie")}
                      >
                        <CameraIcon className="h-5 w-5 flex-shrink-0" />
                        <span>Take Selfie</span>
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={captureMode === "upload"}
                        className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-4 md:px-3.5 py-3 md:py-1.5 rounded-lg border-none ${captureMode === "upload" ? "bg-white text-[#052b78] shadow-[0_1px_2px_-1px_rgba(10,12.67,18,0.1),0_1px_3px_rgba(10,12.67,18,0.1)]" : "bg-transparent text-gray-700 hover:bg-blue-50"} text-sm font-semibold leading-5 cursor-pointer transition-all duration-200`}
                        onClick={() => handleModeChange("upload")}
                      >
                        <UploadIcon className="h-5 w-5 flex-shrink-0" />
                        <span>Upload Photo</span>
                      </button>
                    </div>

                    {/* Phones: Upload Photo first (the default), Take Selfie on the right. */}
                    <div className="md:hidden flex gap-0 p-1 bg-gray-100 rounded-[12px] w-full">
                      <button
                        type="button"
                        onClick={() => handleModeChange("upload")}
                        className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border-none ${captureMode === "upload" ? "bg-white text-[#052b78] shadow-[0_1px_2px_-1px_rgba(10,12.67,18,0.1),0_1px_3px_rgba(10,12.67,18,0.1)]" : "bg-transparent text-gray-700 hover:bg-blue-50"} text-sm font-semibold leading-5 cursor-pointer transition-all duration-200`}
                      >
                        <UploadIcon className="h-5 w-5 flex-shrink-0" />
                        <span>Upload Photo</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleModeChange("selfie")}
                        className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border-none ${captureMode === "selfie" ? "bg-white text-[#052b78] shadow-[0_1px_2px_-1px_rgba(10,12.67,18,0.1),0_1px_3px_rgba(10,12.67,18,0.1)]" : "bg-transparent text-gray-700 hover:bg-blue-50"} text-sm font-semibold leading-5 cursor-pointer transition-all duration-200`}
                      >
                        <CameraIcon className="h-5 w-5 flex-shrink-0" />
                        <span>Take Selfie</span>
                      </button>
                    </div>

                    {showPhonePrompt ? (
                      <RotateToLandscapePrompt
                        cameraClosed={!isPortrait}
                        rotateFailed={rotateFailed}
                        onRotate={openPhoneCamera}
                      />
                    ) : (
                    <div
                      className={
                        "relative rounded-xl w-full aspect-video md:aspect-video overflow-hidden transition-[border-color,outline-color,box-shadow] duration-500 " +
                        (captureMode === "upload"
                          ? "border-2 border-dashed border-primary-400"
                          : cameraError && !capturedImage
                            ? "bg-[#f0f5ff]"
                            : "bg-black") // Plain camera: no frame, glow or guides.
                      }
                      style={{
                        // Figma "Camera Access Required": light-blue 7px-dash border.
                        ...(captureMode === "selfie" && cameraError && !capturedImage ? CAMERA_BLOCKED_BORDER : {}),
                        minHeight: "200px",
                      }}
                    >
                      {capturedImage ? (
                        <>
                          <img
                            className="w-full h-full object-cover block"
                            src={capturedImage}
                            alt="Captured selfie holding ID"
                          />
                          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-black/55 to-transparent" />
                        </>
                      ) : showLiveVideoCompact ? (
                        <>
                          <video
                            ref={videoRef}
                            className="w-full h-full object-cover block bg-black"
                            style={MIRROR_STYLE}
                            autoPlay
                            playsInline
                            muted
                          />
                          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-black/55 to-transparent" />
                        </>
                      ) : showLiveVideoExpanded ? (
                        <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gray-100 text-center text-xs text-gray-600">
                          <ExpandIcon className="h-5 w-5" />
                          Viewing full screen
                        </div>
                      ) : captureMode === "selfie" && cameraError ? (
                        // Figma "Camera Access Required". Browsers without a camera API can't be
                        // retried, so that case offers Upload Photo instead.
                        <div className="flex h-full w-full flex-col items-center justify-center gap-4 md:gap-8 p-4 md:px-6 text-center">
                          <div className="flex flex-col items-center gap-3 md:gap-5">
                            <span className="flex h-10 w-10 md:h-12 md:w-12 items-center justify-center rounded-full bg-white text-brand-600">
                              <CameraIcon className="h-5 w-5 md:h-6 md:w-6" />
                            </span>
                            <div className="flex max-w-[320px] flex-col gap-1.5">
                              <p className="m-0 text-base font-semibold leading-6 text-brand-500">
                                Camera Access Required
                              </p>
                              <p className="m-0 text-xs md:text-sm leading-[18px] md:leading-5 text-gray-700">
                                {cameraSupported
                                  ? "To verify your identity, we need access to your camera to take a live selfie."
                                  : cameraError}
                              </p>
                            </div>
                          </div>
                          {cameraSupported ? (
                            <Button variant="primary" size="md" onClick={() => setRetryToken((n) => n + 1)}>
                              <CameraIcon className="h-5 w-5" />
                              Allow Camera Access
                            </Button>
                          ) : (
                            <Button variant="primary" size="md" onClick={() => handleModeChange("upload")}>
                              <UploadIcon className="h-5 w-5" />
                              Upload Photo Instead
                            </Button>
                          )}
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={handleUploadClick}
                          className="flex h-full w-full cursor-pointer flex-col items-center justify-center gap-2 md:gap-4 border-none p-4 md:p-8 text-center transition-all duration-300 hover:bg-gray-100/80"
                          style={{
                            background:
                              "linear-gradient(135deg, #f0f4ff 0%, #f5f9ff 100%)",
                          }}
                        >
                          <div className="flex h-12 md:h-16 w-12 md:w-16 items-center justify-center rounded-full bg-brand-400/15 transition-all duration-300 group-hover:bg-brand-400/25">
                            <UploadIcon className="h-6 md:h-8 w-6 md:w-8 text-brand-400" />
                          </div>
                          <div className="flex flex-col gap-0.5 md:gap-1">
                            <p className="text-sm md:text-sm font-semibold text-gray-900">
                              Upload your selfie
                            </p>
                            <span className="text-[11px] md:text-xs text-gray-600 leading-4">
                              Click to upload a photo holding your ID
                            </span>
                          </div>
                          <div className="hidden md:block text-xs font-medium text-brand-400">
                            or drag and drop
                          </div>
                        </button>
                      )}

                      {capturedImage ? (
                        <button
                          type="button"
                          onClick={handleRetake}
                          className="group absolute bottom-[22px] left-1/2 flex h-9 -translate-x-1/2 cursor-pointer items-center gap-1.5 rounded-full border border-white/25 bg-black/40 px-4 text-xs font-semibold text-white shadow-[0_4px_16px_rgba(0,0,0,0.25)] backdrop-blur-md transition-all duration-200 hover:bg-black/60 hover:border-white/40 active:scale-95"
                        >
                          <RotateCcwIcon className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-rotate-180" />
                          Retake
                        </button>
                      ) : showLiveVideoCompact ? (
                        <button
                          type="button"
                          aria-label="Capture selfie (Ctrl + Space)"
                          title="Capture selfie (Ctrl + Space)"
                          onClick={handleCapture}
                          className="group absolute bottom-3 left-1/2 flex h-11 w-11 -translate-x-1/2 cursor-pointer items-center justify-center rounded-full border-2 border-white/90 bg-transparent p-[3px] shadow-[0_6px_20px_rgba(0,0,0,0.35)] transition-transform duration-200 hover:scale-105 active:scale-95"
                        >
                          <span className="h-full w-full rounded-full bg-white transition-transform duration-150 group-active:scale-90" />
                        </button>
                      ) : null}

                      {(capturedImage || showLiveVideoCompact) && (
                        <button
                          type="button"
                          aria-label={
                            isExpanded
                              ? "Collapse preview"
                              : "Expand preview to full screen"
                          }
                          onClick={() => setIsExpanded((v) => !v)}
                          className="group absolute bottom-[22px] right-3 flex h-9 cursor-pointer items-center rounded-full border border-white/25 bg-black/35 px-2.5 text-white shadow-[0_4px_16px_rgba(0,0,0,0.25)] backdrop-blur-md transition-all duration-300 ease-out hover:bg-black/55 hover:border-white/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-95"
                        >
                          <ExpandIcon className="h-4 w-4 shrink-0 transition-transform duration-300 ease-out group-hover:scale-110" />
                          <span className="max-w-0 overflow-hidden whitespace-nowrap text-xs font-semibold opacity-0 transition-all duration-300 ease-out group-hover:ml-1.5 group-hover:max-w-[80px] group-hover:opacity-100 group-focus-visible:ml-1.5 group-focus-visible:max-w-[80px] group-focus-visible:opacity-100">
                            Full screen
                          </span>
                        </button>
                      )}
                    </div>
                    )}

                    <div
                      className={`hidden min-h-8 items-center justify-between gap-2 mt-1 ${
                        capturedImage || showLiveVideoCompact || showLiveVideoExpanded ? "md:flex" : ""
                      }`}
                    >
                      {capturedImage && (
                        <button
                          type="button"
                          aria-label="Delete captured photo"
                          title="Delete photo"
                          onClick={handleDelete}
                          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-error-500/40 bg-white text-error-500 transition-all duration-150 hover:bg-error-600 hover:text-white active:scale-90"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </button>
                      )}
                      {showLiveVideoCompact || showLiveVideoExpanded ? (
                        <div className="flex flex-wrap items-center justify-between gap-2 w-full">
                          {showLiveVideoCompact && (
                            <div className="flex items-center gap-2">
                              <span
                                className={
                                  "inline-flex items-center gap-1.5 rounded-full border px-2 py-1 text-xs transition-colors duration-300 " +
                                  (faceDetected
                                    ? "border-success-500/40 bg-success-25"
                                    : "border-warning-500/40 bg-warning-100")
                                }
                              >
                                <span className="font-medium text-gray-700">
                                  Face:
                                </span>
                                <span
                                  className={
                                    "flex items-center gap-1 font-semibold " +
                                    (faceDetected
                                      ? "text-success-500"
                                      : "text-warning-800")
                                  }
                                >
                                  {faceDetected ? (
                                    <CircleCheckIcon className="h-3.5 w-3.5 text-success-500" />
                                  ) : (
                                    <CircleAlertIcon className="h-3.5 w-3.5 animate-pulse text-warning-500" />
                                  )}
                                  {faceDetected ? "Detected" : "Not Detected"}
                                </span>
                              </span>
                              <span
                                className={
                                  "inline-flex items-center gap-1.5 rounded-full border px-2 py-1 text-xs transition-colors duration-300 " +
                                  (idHeld
                                    ? "border-success-500/40 bg-success-25"
                                    : "border-warning-500/40 bg-warning-100")
                                }
                              >
                                <span className="font-medium text-gray-700">
                                  ID:
                                </span>
                                <span
                                  className={
                                    "flex items-center gap-1 font-semibold " +
                                    (idHeld
                                      ? "text-success-500"
                                      : "text-warning-800")
                                  }
                                >
                                  {idHeld ? (
                                    <CircleCheckIcon className="h-3.5 w-3.5 text-success-500" />
                                  ) : (
                                    <CircleAlertIcon className="h-3.5 w-3.5 animate-pulse text-warning-500" />
                                  )}
                                  {idHeld ? "Held" : "Not Held"}
                                </span>
                              </span>
                            </div>
                          )}
                          <span className="flex items-center gap-1.5 text-[12px] font-medium text-gray-400">
                            <span className="flex items-center gap-0.5">
                              <kbd className="rounded border border-gray-200 bg-gray-50 px-2 py-1 font-mono text-[11px] font-semibold leading-none text-gray-500">
                                Ctrl
                              </kbd>
                              <span className="text-gray-300">+</span>
                              <kbd className="rounded border border-gray-200 bg-gray-50 px-2 py-1 font-mono text-[11px] font-semibold leading-none text-gray-500">
                                Space
                              </kbd>
                            </span>
                            <span className="text-gray-400">to capture</span>
                          </span>
                        </div>
                      ) : (
                        <span />
                      )}
                    </div>

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <canvas ref={canvasRef} className="hidden" />
                    <canvas ref={detectionCanvasRef} className="hidden" />


                    {/* Figma "Notice Container". */}
                    <div className="flex-shrink-0 rounded-md border-l-[3px] border-[#f79009] bg-[#fef0c7] px-4 py-2 text-sm leading-5 text-[#93370d]">
                      <p className="m-0 font-semibold">Important:</p>
                      <ul className="m-0 mt-1 list-disc pl-5">
                        <li>Ensure the face on your ID matches your live selfie.</li>
                        <li>Ensure the ID belongs to you and that you are the person holding it in the selfie.</li>
                      </ul>
                    </div>
                  </div>

                  {/* Offset by the desktop tab bar (40px) + column gap (12px) so the card lines up with the camera frame */}
                  <div className="hidden md:flex flex-col md:pt-[52px]">
                    {/* Figma: gray panel, title row, the ID, caption row. */}
                    <div className="bg-[#f0f0f1] rounded-[12px] flex flex-col">
                      <p className="m-0 px-5 py-[15px] text-sm leading-5 font-semibold text-gray-900">
                        Your Uploaded Government Issued ID
                      </p>
                      <div className="px-5 md:px-[34px]">
                        <img
                          className="block w-full h-auto rounded-lg"
                          src={idCardImageUrl}
                          alt="Uploaded government issued ID"
                        />
                      </div>
                      <p className="m-0 px-5 py-4 text-xs leading-[18px] text-gray-700">
                        Uploaded earlier and used to verify your identity.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              </div>
            </section>
          )}
          {/* Phones: actions sit at the end of the step (scroll down to reach
              them); desktop uses the fixed footer instead. */}
          <div className="md:hidden flex flex-col gap-3 border-x border-b border-[#e4e8f0] bg-white px-4 pb-6 pt-2">
            <Button variant="tertiary" size="md" className="w-full">
              Save as draft
            </Button>
            <Button variant="secondary" size="md" className="w-full" disabled={previousStep === undefined} onClick={handlePrevious}>
              Previous
            </Button>
            <Button variant="primary" size="md" className="w-full" disabled={submitted} onClick={handleNext}>
              {nextLabel}
            </Button>
          </div>
          </div>
        </main>
      </div>

      <footer ref={footerRef} className="fixed bottom-0 left-0 right-0 z-40 border-t border-gray-200 bg-white shadow-[-2px_-2px_8px_rgba(10,13,18,0.08)] hidden md:flex items-center justify-center p-0 flex-wrap gap-0 flex-shrink-0 h-auto">
        <div className="w-full max-w-[1280px] flex flex-col md:flex-row md:items-center md:justify-between py-3 md:py-3 gap-2 md:gap-3 px-4 md:px-0">
          <Button
            variant="secondary"
            size="sm"
            className="w-full md:w-24"
            disabled={previousStep === undefined}
            onClick={handlePrevious}
          >
            Previous
          </Button>
          <div className="flex flex-wrap items-center gap-2 md:gap-4 w-full md:w-auto">
            <Button
              variant="tertiary"
              size="sm"
              className="flex-1 md:flex-none"
            >
              Save as draft
            </Button>
            <Button
              variant="primary"
              size="sm"
              className={`flex-1 md:flex-none ${currentStep === REVIEW_STEP ? "md:w-32" : "md:w-24"}`}
              disabled={submitted}
              onClick={handleNext}
            >
              {nextLabel}
            </Button>
          </div>
        </div>
      </footer>

      {isExpanded && (
        <div
          className="fixed inset-0 z-50 bg-black"
          role="dialog"
          aria-modal="true"
          aria-label="Full screen selfie camera"
        >
          {capturedImage ? (
            <img
              className="absolute inset-0 h-full w-full object-contain"
              src={capturedImage}
              alt="Captured selfie holding ID"
            />
          ) : showLiveVideoExpanded ? (
            <>
              <video
                ref={videoRef}
                className="absolute inset-0 h-full w-full object-contain"
                style={MIRROR_STYLE}
                autoPlay
                playsInline
                muted
              />
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="relative aspect-video w-[min(100vw,calc(100dvh*16/9))]">
                  <CaptureGuides faceFit={faceFit} idOk={idHeld} countdown={countdown} large />
                </div>
              </div>
            </>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-sm text-white/70">
              No live preview
            </div>
          )}

          {/* Scrims keep the controls readable over bright video */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-linear-to-b from-black/50 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-linear-to-t from-black/70 to-transparent" />

          {/* Top bar: detection status, collapse, close */}
          <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-4 md:p-5">
            <div className="flex flex-wrap items-center gap-2">
              {showLiveVideoExpanded && (
                <>
                  <span className="border border-white/20 bg-black/40 text-white backdrop-blur-md inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold">
                    <span
                      className={
                        "h-2 w-2 rounded-full " +
                        (faceDetected ? "bg-emerald-400" : "bg-amber-400")
                      }
                    />
                    Face {faceDetected ? "detected" : "not detected"}
                  </span>
                  <span className="border border-white/20 bg-black/40 text-white backdrop-blur-md inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold">
                    <span
                      className={
                        "h-2 w-2 rounded-full " +
                        (idHeld ? "bg-emerald-400" : "bg-amber-400")
                      }
                    />
                    ID {idHeld ? "held" : "not held"}
                  </span>
                </>
              )}
            </div>

            <button
              type="button"
              aria-label="Exit full screen"
              title="Exit full screen"
              onClick={() => setIsExpanded(false)}
              className="absolute left-1/2 top-3 flex h-8 w-12 -translate-x-1/2 cursor-pointer items-center justify-center rounded-full text-white/90 transition-all duration-200 hover:bg-white/15 hover:text-white active:scale-90"
            >
              <ChevronDownIcon className="h-6 w-6" />
            </button>

            <button
              type="button"
              aria-label="Close full screen (Esc)"
              title="Close (Esc)"
              onClick={() => setIsExpanded(false)}
              className="border border-white/20 bg-black/40 text-white backdrop-blur-md flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full transition-all duration-200 hover:rotate-90 hover:bg-black/60 active:scale-90"
            >
              <CloseIcon className="h-5 w-5" />
            </button>
          </div>

          {/* Bottom controls */}
          <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-4 p-6 md:pb-8">
            {capturedImage ? (
              <>
                <p className="m-0 text-sm font-medium text-white/90">
                  Is your face and ID clearly visible?
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleRetake}
                    className="border border-white/20 bg-black/40 text-white backdrop-blur-md group flex h-11 cursor-pointer items-center gap-2 rounded-full px-5 text-sm font-semibold transition-all duration-200 hover:bg-black/60 active:scale-95"
                  >
                    <RotateCcwIcon className="h-4 w-4 transition-transform duration-300 group-hover:-rotate-180" />
                    Retake
                  </button>
                  <button
                    type="button"
                    onClick={handleDelete}
                    className="flex h-11 cursor-pointer items-center gap-2 rounded-full bg-error-600/90 px-5 text-sm font-semibold text-white backdrop-blur-md transition-all duration-200 hover:bg-error-600 active:scale-95"
                  >
                    <TrashIcon className="h-4 w-4" />
                    Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsExpanded(false)}
                    className="flex h-11 cursor-pointer items-center gap-2 rounded-full bg-emerald-600 px-5 text-sm font-semibold text-white shadow-[0_6px_20px_rgba(5,150,105,0.4)] transition-all duration-200 hover:bg-emerald-700 active:scale-95"
                  >
                    <CircleCheckIcon className="h-4 w-4" />
                    Use this photo
                  </button>
                </div>
              </>
            ) : showLiveVideoExpanded && !isPhone ? (
              <>
                <button
                  type="button"
                  aria-label="Capture selfie (Ctrl + Space)"
                  title="Capture selfie (Ctrl + Space)"
                  onClick={handleCapture}
                  className="group flex h-20 w-20 cursor-pointer items-center justify-center rounded-full border-4 border-white/90 bg-transparent p-1.5 shadow-[0_8px_30px_rgba(0,0,0,0.45)] transition-transform duration-200 hover:scale-105 active:scale-95"
                >
                  <span className="h-full w-full rounded-full bg-white transition-transform duration-150 group-active:scale-90" />
                </button>
                <span className="flex flex-wrap items-center justify-center gap-1 text-xs font-medium text-white/75">
                  Hold your ID beside your face &middot;
                  <kbd className="ml-1 rounded border border-white/30 bg-white/10 px-1.5 py-0.5 font-sans text-[10px] font-semibold leading-none">
                    Ctrl
                  </kbd>
                  +
                  <kbd className="rounded border border-white/30 bg-white/10 px-1.5 py-0.5 font-sans text-[10px] font-semibold leading-none">
                    Space
                  </kbd>
                  to capture
                </span>
              </>
            ) : null}
          </div>

          {/* Landscape phone: shutter on the right edge, like a camera app (clear of the face oval). */}
          {showLiveVideoExpanded && isPhone && (
            <button
              type="button"
              aria-label="Capture selfie"
              onClick={handleCapture}
              className="group absolute right-4 top-1/2 flex h-16 w-16 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-4 border-white/90 bg-transparent p-1 shadow-[0_8px_30px_rgba(0,0,0,0.45)] transition-transform duration-200 active:scale-95"
            >
              <span className="h-full w-full rounded-full bg-white transition-transform duration-150 group-active:scale-90" />
            </button>
          )}
        </div>
      )}

      {previewIndex !== null && (
        <ExamplePhotoPreview
          examples={PREVIEW_EXAMPLES}
          index={previewIndex}
          onIndexChange={setPreviewIndex}
          onClose={() => setPreviewIndex(null)}
        />
      )}
    </div>
  );
}
