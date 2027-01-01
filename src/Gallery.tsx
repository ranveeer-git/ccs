import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { type GalleryPhoto, previewImage } from "./content";
import { Eyebrow } from "./ui";

export function Gallery({
  photos,
  preview = false,
}: {
  photos: GalleryPhoto[];
  preview?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const swipeStart = useRef<number | undefined>(undefined);
  const [current, setCurrent] = useState<number | null>(null);
  if (!photos.length)
    return preview ? null : (
      <section className="wrap pad">
        <p>There are no photos in the gallery yet.</p>
        <a className="btn navy" href="/fleet">
          Explore Our Fleet
        </a>
      </section>
    );
  const visible = preview ? photos.slice(0, 3) : photos;
  const active = current === null ? null : photos[current];
  function move(step: number) {
    setCurrent((i) => ((i ?? 0) + step + photos.length) % photos.length);
  }
  return (
    <section className="wrap pad" aria-label="Fleet photographs">
      {!preview && (
        <p className="lead">
          See Churu Container Service trucks in the yard and on the road.
          Compare <a href="/fleet">single-axle and multi-axle trucks</a> for
          your next shipment.
        </p>
      )}
      {preview && (
        <div className="sectionhead">
          <div>
            <Eyebrow>Photo gallery</Eyebrow>
            <h2>Our trucks on the road</h2>
          </div>
          <a href="/gallery" className="btn borderbtn">
            View Full Gallery
          </a>
        </div>
      )}
      <div className="photo-grid">
        {Array.from({ length: Math.ceil(visible.length / 3) }, (_, row) => (
          <div className="photo-row" key={row}>
            {visible.slice(row * 3, row * 3 + 3).map((photo, column) => {
              const index = row * 3 + column;
              return (
                <button
                  type="button"
                  className="photo-tile"
                  key={photo.src}
                  style={{
                    flexGrow: photo.width / photo.height,
                    aspectRatio: photo.width + "/" + photo.height,
                  }}
                  aria-label={
                    "Enlarge photo " + (index + 1) + " — " + photo.caption
                  }
                  onClick={() => {
                    setCurrent(index);
                    dialog.current?.showModal();
                  }}
                >
                  <img
                    src={previewImage(photo)}
                    alt={photo.caption}
                    width={photo.width}
                    height={photo.height}
                    loading={preview || row > 0 ? "lazy" : "eager"}
                    decoding="async"
                  />
                  <span>
                    <Expand size={19} />
                  </span>
                </button>
              );
            })}
          </div>
        ))}
      </div>
      <dialog
        ref={dialog}
        className="photo-viewer"
        aria-label="Fleet photo viewer"
        onClose={() => setCurrent(null)}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") move(-1);
          if (e.key === "ArrowRight") move(1);
        }}
      >
        <button
          type="button"
          aria-label="Close photo"
          className="photo-close"
          onClick={() => dialog.current?.close()}
        >
          <X />
        </button>
        {active && (
          <figure
            onTouchStart={(e) => (swipeStart.current = e.touches[0].clientX)}
            onTouchEnd={(e) => {
              const dx =
                e.changedTouches[0].clientX - (swipeStart.current ?? 0);
              if (Math.abs(dx) > 60) move(dx < 0 ? 1 : -1);
            }}
          >
            <img key={active.src} src={active.src} alt={active.caption} />
            <figcaption aria-live="polite">
              <span>
                {(current ?? 0) + 1} / {photos.length}
              </span>
              {active.caption}
            </figcaption>
          </figure>
        )}
        {photos.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous photo"
              className="photo-prev"
              onClick={() => move(-1)}
            >
              <ChevronLeft />
            </button>
            <button
              type="button"
              aria-label="Next photo"
              className="photo-next"
              onClick={() => move(1)}
            >
              <ChevronRight />
            </button>
          </>
        )}
      </dialog>
    </section>
  );
}
