import { Link } from "@tanstack/react-router";
import { SERVICES } from "../lib/services";

function ChipGroup({ hidden }: { hidden?: boolean }) {
  return (
    <ul className="svc-group" aria-hidden={hidden || undefined}>
      {SERVICES.map((s) => (
        <li key={s.slug}>
          <Link
            to="/services/$slug"
            params={{ slug: s.slug }}
            className="svc-chip"
            aria-label={`${s.title}: see pricing and request this service`}
            tabIndex={hidden ? -1 : undefined}
          >
            <span
              className="svc-chip-art"
              aria-hidden="true"
              style={{
                aspectRatio: `${s.chipW} / ${s.chipH}`,
                WebkitMaskImage: `url(${s.chip})`,
                maskImage: `url(${s.chip})`,
              }}
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function ServicesMarquee() {
  return (
    <section className="svc-marquee" aria-label="Our services">
      <p className="svc-marquee-label">Tap a service to see pricing and request it</p>
      <div className="svc-viewport">
        <div className="svc-track">
          <ChipGroup />
          <ChipGroup hidden />
        </div>
      </div>
    </section>
  );
}
