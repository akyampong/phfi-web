/**
 * Placeholders the shape of what's coming, so the account never shows an empty page while
 * it loads: soft grey blocks where the picture, name, tabs and cards will be.
 */
const block = "animate-pulse rounded-squircle-xs bg-ink/[0.06] motion-reduce:animate-none";

/** The picture, name and tabs. */
export function HeaderSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading your account">
      <div className="flex items-center gap-5 md:gap-7">
        <span className="size-16 shrink-0 animate-pulse rounded-full bg-ink/[0.06] motion-reduce:animate-none sm:size-[88px]" />
        <div className="flex flex-col gap-3">
          <span className={`${block} h-8 w-56 md:h-9 md:w-72`} />
          <span className={`${block} h-4 w-40`} />
        </div>
      </div>
      <div className="mt-9 flex gap-7 md:mt-11 md:gap-9">
        {[20, 14, 28, 16].map((w, i) => (
          <span key={i} className={`${block} h-5`} style={{ width: `${w * 4}px` }} />
        ))}
      </div>
    </div>
  );
}

/** The next gathering card. */
export function GatheringSkeleton() {
  return <span className={`${block} block h-[28rem] rounded-squircle-md md:h-[22rem] lg:h-[24rem]`} />;
}

/** A heading and a row of three cards. */
export function CardsSkeleton({ count = 3, heading = true }: { count?: number; heading?: boolean }) {
  return (
    <div>
      {heading && <span className={`${block} mb-7 block h-7 w-52`} />}
      <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8">
        {Array.from({ length: count }, (_, i) => (
          <div key={i} className={i > 0 ? "hidden sm:block" : ""}>
            <span className={`${block} block aspect-video rounded-squircle-sm`} />
            <span className={`${block} mt-4 block h-5 w-4/5`} />
            <span className={`${block} mt-2.5 block h-3.5 w-2/5`} />
          </div>
        ))}
      </div>
    </div>
  );
}

/** A heading and a few lines, for lists. */
export function ListSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="flex flex-col gap-8">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex flex-col gap-3">
          <span className={`${block} h-3.5 w-32`} />
          <span className={`${block} h-4 w-full max-w-[40rem]`} />
          <span className={`${block} h-4 w-3/4 max-w-[30rem]`} />
        </div>
      ))}
    </div>
  );
}
