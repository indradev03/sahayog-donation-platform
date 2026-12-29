"use client";

import { useEffect, useState, useMemo } from "react";
import { useLanguage } from "@/app/contexts/LanguageContext";
import "@/app/contexts/translations/legalSupport";
import Button from "@/app/components/ui/button";

export default function LegalSupportPage() {
  const { t } = useLanguage();
  const [activeSection, setActiveSection] = useState<string>("");
  const [expandedSection, setExpandedSection] = useState<string>("");

  useEffect(() => {
    // Handle initial hash on page load
    const handleHash = () => {
      const hash = window.location.hash.replace("#", "");
      if (hash) {
        // Determine if it's a main section or subsection
        const mainSection = hash.split("-")[0];
        setActiveSection(mainSection);
        setExpandedSection(mainSection);

        setTimeout(() => {
          const element = document.getElementById(hash);
          if (element) {
            const offset = 100;
            const elementPosition = element.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - offset;
            window.scrollTo({
              top: offsetPosition,
              behavior: "smooth",
            });
          }
        }, 100);
      }
    };

    handleHash();
    window.addEventListener("hashchange", handleHash);
    return () => window.removeEventListener("hashchange", handleHash);
  }, []);

  const handleSectionClick = (sectionId: string) => {
    if (expandedSection === sectionId) {
      setExpandedSection("");
    } else {
      setExpandedSection(sectionId);
    }
    setActiveSection(sectionId);
    const element = document.getElementById(sectionId);
    if (element) {
      const offset = 100;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - offset;
      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });
    }
  };

  const handleSubsectionClick = (subsectionId: string) => {
    const element = document.getElementById(subsectionId);
    if (element) {
      const offset = 100;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - offset;
      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });
    }
  };

  const navItems = useMemo(() => [
    {
      id: "privacy",
      label: t("legal.privacyPolicy"),
      subsections: [
        { id: "privacy-collect", label: t("legal.privacyCollect") },
        { id: "privacy-use", label: t("legal.privacyUse") },
        { id: "privacy-share", label: t("legal.privacyShare") },
        { id: "privacy-security", label: t("legal.privacySecurity") },
        { id: "privacy-rights", label: t("legal.privacyRights") },
      ],
    },
    {
      id: "terms",
      label: t("legal.termsOfService"),
      subsections: [
        { id: "terms-agreement", label: t("legal.termsAgreement") },
        { id: "terms-service", label: t("legal.termsService") },
        { id: "terms-accounts", label: t("legal.termsAccounts") },
        { id: "terms-use", label: t("legal.termsUse") },
        { id: "terms-prohibited", label: t("legal.termsProhibited") },
        { id: "terms-disclaimers", label: t("legal.termsDisclaimers") },
        { id: "terms-termination", label: t("legal.termsTermination") },
      ],
    },
    {
      id: "contact",
      label: t("legal.contactSupport"),
      subsections: [
        { id: "contact-info", label: t("legal.contactInfo") },
        { id: "contact-form", label: t("legal.contactForm") },
      ],
    },
  ], [t]);

  return (
    <>
      <style>{`
        .ls-root {
          --ls-body: #4A4238;
          --ls-title: #0f172a;
          --ls-strong: #2A2318;
          --ls-text: #64748b;
          --ls-faint: #94a3b8;
          --ls-label: #334155;
          --ls-border: #D9D3C8;
          --ls-field-bg: #FFF;
          --ls-field-text: #1e293b;
          --ls-highlight-bg: #EAF5EF;
          --ls-highlight-text: #2D6A4F;

          font-family: Arial, Helvetica, sans-serif;
          font-weight: 300;
          line-height: 1.7;
          background: var(--color-page);
          color: var(--ls-body);
          -webkit-font-smoothing: antialiased;
        }
        .dark .ls-root {
          --ls-body: #c9d0cd;
          --ls-title: #eceff0;
          --ls-strong: #eceff0;
          --ls-text: #aab3b0;
          --ls-faint: #97a19d;
          --ls-label: #c9d0cd;
          --ls-border: #2a3431;
          --ls-field-bg: #171d1b;
          --ls-field-text: #dfe4e2;
          --ls-highlight-bg: rgba(82, 183, 136, 0.12);
          --ls-highlight-text: #8fd3b0;
        }

        /* HERO */
        .ls-hero {
          background: #0F2417;
          padding: 100px 24px 88px;
          position: relative;
          overflow: hidden;
        }
        .ls-hero::after {
          content: '';
          position: absolute;
          bottom: 0; left: 0; right: 0;
          height: 1px;
          background: linear-gradient(90deg, transparent, #52B788 40%, transparent);
          opacity: .4;
        }
        .ls-hero-inner { max-width: 760px; margin: 0; }
        .ls-hero-tag {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: .12em;
          background: linear-gradient(to right, #059669, #22c55e);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          text-transform: uppercase;
          margin-bottom: 32px;
        }
        .ls-hero-tag span {
          display: inline-block;
          width: 20px; height: 1px;
          background: linear-gradient(to right, #059669, #22c55e);
        }
        .ls-hero h1 {
          font-family: Arial, Helvetica, sans-serif;
          font-size: clamp(32px, 5vw, 56px);
          color: #ffffff;
          line-height: 1.08;
          letter-spacing: -.02em;
          margin-bottom: 28px;
          font-weight: 700;
        }
        .ls-hero h1 em {
          font-style: italic;
          color: #ffffff;
        }
        .ls-hero-meta {
          display: flex;
          align-items: center;
          gap: 24px;
          font-size: 13px;
          color: rgba(254, 249, 195, 0.8);
          font-weight: 400;
        }
        .ls-hero-meta .ls-dot {
          width: 3px; height: 3px;
          background: rgba(254, 249, 195, 0.8);
          border-radius: 50%;
        }

        /* LAYOUT */
        .ls-wrap {
          max-width: 1100px;
          margin: 0 auto;
          padding: 72px 24px 96px;
          display: grid;
          grid-template-columns: 200px 1fr;
          gap: 0 64px;
          align-items: start;
        }

        /* HERO LAYOUT */
        .ls-hero-container {
          max-width: 1100px;
          margin: 0 auto;
          padding: 0 24px;
          display: flex;
          justify-content: flex-start;
        }

        /* SIDEBAR */
        .ls-sidebar {
          position: sticky;
          top: 40px;
        }
        .ls-sidebar-label {
          font-size: 11px;
          font-weight: 600;
          letter-spacing: .12em;
          text-transform: uppercase;
          color: var(--ls-faint);
          margin-bottom: 16px;
        }
        .ls-sidebar nav {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .ls-sidebar nav button {
          font-size: 14px;
          font-weight: 400;
          color: var(--ls-text);
          text-decoration: none;
          padding: 8px 12px 8px 0;
          border-right: 2px solid transparent;
          transition: color .15s, border-color .15s;
          line-height: 1.4;
          background: none;
          cursor: pointer;
          text-align: left;
          width: 100%;
        }
        .ls-sidebar nav button:hover,
        .ls-sidebar nav button.active {
          color: var(--ls-title);
          border-right-color: #16a34a;
        }
        .ls-subnav {
          display: flex;
          flex-direction: column;
          gap: 1px;
          margin-top: 4px;
          padding-left: 8px;
          max-height: 0;
          overflow: hidden;
          transition: max-height 0.3s ease;
        }
        .ls-subnav.expanded {
          max-height: 500px;
        }
        .ls-subnav button {
          font-size: 13px;
          font-weight: 400;
          color: var(--ls-faint);
          padding: 6px 12px 6px 0;
          border-right: 2px solid transparent;
          transition: color .15s, border-color .15s;
        }
        .ls-subnav button:hover {
          color: var(--ls-title);
          border-right-color: #16a34a;
        }

        /* CONTENT */
        .ls-content { min-width: 0; }

        /* SECTION HEADER */
        .ls-section-header {
          margin-bottom: 28px;
        }
        .ls-section-title {
          font-family: Arial, Helvetica, sans-serif;
          font-size: 28px;
          color: var(--ls-title);
          line-height: 1.15;
          letter-spacing: -.015em;
          font-weight: 600;
        }

        /* SUB */
        .ls-sub { margin-bottom: 28px; }
        .ls-sub:last-child { margin-bottom: 0; }
        .ls-sub-title {
          font-size: 15px;
          font-weight: 600;
          color: var(--ls-title);
          margin-bottom: 8px;
          letter-spacing: 0;
        }
        .ls-sub p {
          font-size: 14px;
          color: var(--ls-text);
          line-height: 1.6;
          max-width: 65ch;
        }

        /* LIST */
        .ls-list {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 14px;
          padding: 0;
          margin: 0;
        }
        .ls-list li {
          display: flex;
          gap: 14px;
          align-items: flex-start;
          font-size: 14px;
          color: var(--ls-text);
          line-height: 1.6;
          max-width: 65ch;
        }
        .ls-list li::before {
          content: '';
          flex-shrink: 0;
          width: 6px; height: 6px;
          border-radius: 50%;
          background: #16a34a;
          margin-top: 7px;
        }

        /* HIGHLIGHT */
        .ls-highlight {
          background: var(--ls-highlight-bg);
          border-left: 3px solid #52B788;
          border-radius: 0 8px 8px 0;
          padding: 16px 20px;
          font-size: 14px;
          color: var(--ls-highlight-text);
          font-weight: 500;
          margin-top: 24px;
          max-width: 65ch;
        }

        /* INTRO BLOCK */
        .ls-intro {
          background: #0F2417;
          border-radius: 12px;
          padding: 32px 36px;
          margin-bottom: 56px;
        }
        .ls-intro p {
          color: #A8C4B0;
          font-size: 15px;
          line-height: 1.75;
          max-width: 62ch;
        }
        .ls-intro p + p {
          margin-top: 14px;
          color: #7A9A85;
          font-size: 14px;
        }

        /* CONTACT */
        .ls-contact {
          background: #1A3A24;
          border-radius: 12px;
          padding: 36px;
          display: flex;
          gap: 32px;
          align-items: flex-start;
        }
        .ls-contact h3 {
          font-family: Arial, Helvetica, sans-serif;
          font-size: 22px;
          color: #F8F4EE;
          margin-bottom: 10px;
          font-weight: 600;
        }
        .ls-contact p {
          font-size: 14px;
          color: #7A9A85;
          line-height: 1.65;
          margin-bottom: 16px;
          max-width: 50ch;
        }
        .ls-contact-email {
          display: inline;
          font-size: 14px;
          font-weight: 500;
          color: #52B788;
          text-decoration: none;
          border-bottom: 1px solid rgba(82,183,136,.3);
          padding-bottom: 2px;
          transition: border-color .15s;
        }
        .ls-contact-email:hover { border-color: #52B788; }

        /* FORM */
        .ls-form {
          max-width: 500px;
          margin-top: 32px;
        }
        .ls-form-group {
          margin-bottom: 20px;
        }
        .ls-form-label {
          display: block;
          font-size: 14px;
          font-weight: 600;
          color: var(--ls-label);
          margin-bottom: 8px;
        }
        .ls-form-input,
        .ls-form-textarea {
          width: 100%;
          padding: 12px 16px;
          border: 1px solid var(--ls-border);
          border-radius: 8px;
          font-size: 14px;
          font-family: Arial, Helvetica, sans-serif;
          background: var(--ls-field-bg);
          color: var(--ls-field-text);
          transition: border-color .15s;
        }
        .ls-form-input:focus,
        .ls-form-textarea:focus {
          outline: none;
          border-color: #16a34a;
        }
        .ls-form-textarea {
          min-height: 120px;
          resize: vertical;
        }
        .ls-form-submit {
          width: 100%;
        }

        /* MOBILE */
        @media (max-width: 720px) {
          .ls-wrap {
            grid-template-columns: 1fr;
            gap: 40px 0;
            padding: 48px 20px 72px;
          }
          .ls-sidebar { display: none; }
          .ls-hero { padding: 80px 20px 64px; }
          .ls-hero-container {
            justify-content: center;
            padding: 0 20px;
          }
          .ls-hero-inner {
            margin: 0 auto;
            text-align: center;
          }
          .ls-intro { padding: 24px 22px; }
          .ls-contact-grid {
            grid-template-columns: 1fr;
          }
          .ls-form-grid {
            grid-template-columns: 1fr;
          }
          .ls-contact-info {
            padding: 24px;
          }
          .ls-form {
            padding: 24px;
          }
        }
      `}</style>

      <div className="ls-root">
        {/* HERO */}
        <div className="ls-hero">
          <div className="ls-hero-container">
            <div className="ls-hero-inner">
              <div className="ls-hero-tag">
                <span />
                {t("legal.heroTag")}
              </div>
              <h1>
                {t("legal.heroTitle")}<br />
                <em>{t("legal.heroTitleHighlight")}</em>
              </h1>
              <div className="ls-hero-meta">
                <span>{t("legal.heroMetaSahayog")}</span>
                <span className="ls-dot" />
                <span>{t("legal.heroMetaEffective")}</span>
                <span className="ls-dot" />
                <span>{t("legal.heroMetaNepal")}</span>
              </div>
            </div>
          </div>
        </div>

        {/* PAGE */}
        <div className="ls-wrap">
          {/* SIDEBAR */}
          <aside className="ls-sidebar">
            <div className="ls-sidebar-label">{t("legal.quickNavigation")}</div>
            <nav>
              {navItems.map((item) => (
                <div key={item.id}>
                  <button
                    onClick={() => handleSectionClick(item.id)}
                    className={activeSection === item.id ? "active" : ""}
                  >
                    {item.label}
                  </button>
                  {item.subsections && (
                    <div className={`ls-subnav ${expandedSection === item.id ? "expanded" : ""}`}>
                      {item.subsections.map((sub) => (
                        <button
                          key={sub.id}
                          onClick={() => handleSubsectionClick(sub.id)}
                        >
                          {sub.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </nav>
          </aside>

          {/* CONTENT */}
          <main className="ls-content">
            {/* PRIVACY POLICY SECTION */}
            <section id="privacy" className="mb-20 pb-20 border-b" style={{ borderColor: "var(--ls-border)" }}>
              <div className="ls-section-header">
                <h2 className="ls-section-title">{t("legal.privacyPolicy")}</h2>
              </div>

              <div className="ls-intro">
                <p>
                  {t("legal.privacyIntro")}
                </p>
                <p>
                  {t("legal.privacyIntroWarning")}
                </p>
              </div>

              <div className="ls-sub" id="privacy-collect">
                <div className="ls-sub-title">{t("legal.privacyCollect")}</div>
                <p>
                  {t("legal.privacyCollectText")}
                </p>
              </div>

              <div className="ls-sub" id="privacy-use">
                <div className="ls-sub-title">{t("legal.privacyUse")}</div>
                <ul className="ls-list">
                  <li>{t("legal.privacyUseList1")}</li>
                  <li>{t("legal.privacyUseList2")}</li>
                  <li>{t("legal.privacyUseList3")}</li>
                  <li>{t("legal.privacyUseList4")}</li>
                  <li>{t("legal.privacyUseList5")}</li>
                </ul>
              </div>

              <div className="ls-sub" id="privacy-share">
                <div className="ls-sub-title">{t("legal.privacyShare")}</div>
                <p>
                  {t("legal.privacyShareText")}
                </p>
              </div>

              <div className="ls-highlight">
                {t("legal.privacyHighlight")}
              </div>

              <div className="ls-sub" id="privacy-security">
                <div className="ls-sub-title">{t("legal.privacySecurity")}</div>
                <p>
                  {t("legal.privacySecurityText")}
                </p>
              </div>

              <div className="ls-sub" id="privacy-rights">
                <div className="ls-sub-title">{t("legal.privacyRights")}</div>
                <p>
                  {t("legal.privacyRightsText")}{" "}
                  <strong style={{ color: "var(--ls-strong)", fontWeight: 500 }}>{t("legal.privacyEmail")}</strong>.
                </p>
              </div>
            </section>

            {/* TERMS OF SERVICE SECTION */}
            <section id="terms" className="mb-20 pb-20 border-b" style={{ borderColor: "var(--ls-border)" }}>
              <div className="ls-section-header">
                <h2 className="ls-section-title">{t("legal.termsOfService")}</h2>
              </div>

              <div className="ls-intro">
                <p>
                  {t("legal.termsIntro")}
                </p>
                <p>
                  {t("legal.termsLastUpdated")}
                </p>
              </div>

              <div className="ls-sub" id="terms-agreement">
                <div className="ls-sub-title">{t("legal.termsAgreement")}</div>
                <p>
                  {t("legal.termsAgreementText")}
                </p>
              </div>

              <div className="ls-sub" id="terms-service">
                <div className="ls-sub-title">{t("legal.termsService")}</div>
                <p>
                  {t("legal.termsServiceText")}
                </p>
              </div>

              <div className="ls-sub" id="terms-accounts">
                <div className="ls-sub-title">{t("legal.termsAccounts")}</div>
                <p>
                  {t("legal.termsAccountsText")}
                </p>
              </div>

              <div className="ls-sub" id="terms-use">
                <div className="ls-sub-title">{t("legal.termsUse")}</div>
                <ul className="ls-list">
                  <li>{t("legal.termsUseList1")}</li>
                  <li>{t("legal.termsUseList2")}</li>
                  <li>{t("legal.termsUseList3")}</li>
                  <li>{t("legal.termsUseList4")}</li>
                  <li>{t("legal.termsUseList5")}</li>
                </ul>
              </div>

              <div className="ls-sub" id="terms-prohibited">
                <div className="ls-sub-title">{t("legal.termsProhibited")}</div>
                <ul className="ls-list">
                  <li>{t("legal.termsProhibitedList1")}</li>
                  <li>{t("legal.termsProhibitedList2")}</li>
                  <li>{t("legal.termsProhibitedList3")}</li>
                  <li>{t("legal.termsProhibitedList4")}</li>
                  <li>{t("legal.termsProhibitedList5")}</li>
                  <li>{t("legal.termsProhibitedList6")}</li>
                  <li>{t("legal.termsProhibitedList7")}</li>
                  <li>{t("legal.termsProhibitedList8")}</li>
                </ul>
              </div>

              <div className="ls-sub" id="terms-disclaimers">
                <div className="ls-sub-title">{t("legal.termsDisclaimers")}</div>
                <p>
                  {t("legal.termsDisclaimersText")}
                </p>
              </div>

              <div className="ls-sub" id="terms-termination">
                <div className="ls-sub-title">{t("legal.termsTermination")}</div>
                <p>
                  {t("legal.termsTerminationText")}
                </p>
              </div>
            </section>

            {/* CONTACT SUPPORT SECTION */}
            <section id="contact">
              <div className="ls-section-header">
                <h2 className="ls-section-title">{t("legal.contactSupport")}</h2>
              </div>

              <div className="ls-contact" id="contact-info">
                <div>
                  <h3>{t("legal.contactNeedHelp")}</h3>
                  <p>
                    {t("legal.contactNeedHelpText")}
                  </p>
                  <a className="ls-contact-email" href="mailto:support@sahayog.com">
                    {t("legal.contactEmail")}
                  </a>
                </div>
              </div>

              <form className="ls-form" id="contact-form">
                <div className="ls-form-group">
                  <label className="ls-form-label">{t("legal.formName")}</label>
                  <input type="text" className="ls-form-input" placeholder={t("legal.formNamePlaceholder")} />
                </div>
                <div className="ls-form-group">
                  <label className="ls-form-label">{t("legal.formEmail")}</label>
                  <input type="email" className="ls-form-input" placeholder={t("legal.formEmailPlaceholder")} />
                </div>
                <div className="ls-form-group">
                  <label className="ls-form-label">{t("legal.formSubject")}</label>
                  <select className="ls-form-input">
                    <option value="">{t("legal.formSubjectSelect")}</option>
                    <option value="general">{t("legal.formSubjectGeneral")}</option>
                    <option value="technical">{t("legal.formSubjectTechnical")}</option>
                    <option value="donation">{t("legal.formSubjectDonation")}</option>
                    <option value="verification">{t("legal.formSubjectVerification")}</option>
                    <option value="other">{t("legal.formSubjectOther")}</option>
                  </select>
                </div>
                <div className="ls-form-group">
                  <label className="ls-form-label">{t("legal.formMessage")}</label>
                  <textarea className="ls-form-textarea" placeholder={t("legal.formMessagePlaceholder")} />
                </div>
                <Button type="submit" variant="green" className="ls-form-submit">{t("legal.formSubmit")}</Button>
              </form>
            </section>
          </main>
        </div>
      </div>
    </>
  );
}
