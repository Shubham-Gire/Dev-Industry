import { COMPANY } from "../data/devaaData";
import { PageHeader } from "../components/PageHeader";

export function PrivacyPage() {
  return (
    <div className="subpage">
      <PageHeader
        eyebrow="LEGAL"
        title="Privacy Policy"
        subtitle={`How ${COMPANY.name} (${COMPANY.brand}) handles business enquiry information.`}
        currentPage="Privacy Policy"
      />

      <section className="section section-pearl">
        <div className="container legal-content">
          <h2>Enquiry Information</h2>
          <p>
            This website does not store your form submissions on third-party databases or tracking
            servers. When you prepare an enquiry on our Contact page, your browser opens your own
            email client or WhatsApp app directly so you stay in full control of what you send.
          </p>

          <h2>Direct Communication</h2>
          <p>
            Information you choose to send to <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>{" "}
            or our listed phone numbers is used solely to respond to product, quotation, sample, or
            dispatch requests.
          </p>

          <h2>Contact</h2>
          <p>
            {COMPANY.name} ({COMPANY.brand}) — {COMPANY.address}. Hours: {COMPANY.hours}.
          </p>
        </div>
      </section>
    </div>
  );
}
