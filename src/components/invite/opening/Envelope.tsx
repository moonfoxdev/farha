import "./envelope.css";
import type { ThemeConfig } from "@/themes/types";

type Props = {
  theme: ThemeConfig;
  initials: string;
  cardTitle: string;
  skipLabel: string;
  openingLabel: string;
};

/**
 * The opening overlay. Server-rendered, zero JavaScript: a hidden checkbox makes
 * "Tap to skip" (and a tap anywhere on the overlay) work before hydration.
 * The invite itself is rendered underneath, so it is complete when this fades.
 */
export function Envelope({ theme, initials, cardTitle, skipLabel, openingLabel }: Props) {
  const { Pattern, Divider } = theme.decor;
  const linerId = `liner-${theme.id}`;
  return (
    <div className="invite-opening">
      <input id="opening-skip" type="checkbox" className="opening-skip-input" aria-label={skipLabel} />
      <label htmlFor="opening-skip" className="opening-overlay" data-testid="opening" aria-label={openingLabel}>
        <div className="env-stage" aria-hidden="true">
          <div className="env">
            <div className="env-back" />

            <div className="env-card">
              <Divider />
              <div className="env-card-title">{cardTitle}</div>
            </div>

            <svg className="env-pocket" viewBox="0 0 300 200" preserveAspectRatio="none">
              <polygon points="0,0 152,112 0,200" fill="var(--env-paper)" />
              <polygon points="300,0 148,112 300,200" fill="var(--env-paper)" />
              <polygon points="0,200 150,92 300,200" fill="var(--env-paper-shade)" />
              <polyline points="0,200 150,92 300,200" fill="none" stroke="var(--env-paper-edge)" strokeWidth="0.8" />
            </svg>

            <div className="env-flap">
              <svg className="env-flap-face" viewBox="0 0 300 116" preserveAspectRatio="none">
                <polygon points="0,0 300,0 150,116" fill="var(--env-paper)" />
                <polyline points="0,0 150,116 300,0" fill="none" stroke="var(--env-paper-edge)" strokeWidth="0.8" />
              </svg>
              <svg className="env-flap-face env-flap-back" viewBox="0 0 300 116" preserveAspectRatio="none">
                <defs>
                  <Pattern id={linerId} color="var(--env-liner-ink)" />
                </defs>
                <polygon points="0,116 300,116 150,0" fill="var(--env-liner)" />
                <polygon points="0,116 300,116 150,0" fill={`url(#${linerId})`} opacity="0.55" />
              </svg>
            </div>

            <div className="env-seal">
              <div className="env-seal-half env-seal-half--a">
                <div className="env-seal-disc">
                  <span className="env-seal-text">{initials}</span>
                </div>
              </div>
              <div className="env-seal-half env-seal-half--b">
                <div className="env-seal-disc">
                  <span className="env-seal-text">{initials}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <span className="opening-skip-btn" data-testid="skip">
          {skipLabel}
        </span>
      </label>
    </div>
  );
}
