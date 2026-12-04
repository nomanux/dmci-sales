import type { ReactNode } from "react";

/**
 * Shared heading for every CaptureSelfieTrack step, as in Figma ("Form
 * heading" + "Form description"): centred brand-blue title with a grey
 * description underneath (description may include links), capped at 768px.
 * `className` sets the wrapper's padding so the header lines up with the
 * step's own content gutter.
 */
export default function StepHeader({
  title,
  children,
  className = "",
}: {
  title: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div className={"flex flex-col items-center gap-2 md:gap-3 text-center " + className}>
      <h1 className="m-0 text-lg md:text-2xl leading-7 md:leading-8 font-bold text-brand-500">
        {title}
      </h1>
      {children && (
        <p className="m-0 max-w-[768px] text-sm md:text-base leading-5 md:leading-6 text-gray-700">
          {children}
        </p>
      )}
    </div>
  );
}
