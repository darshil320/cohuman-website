import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const send = vi.fn();

vi.mock("resend", () => ({
  Resend: vi.fn(function Resend() {
    return { emails: { send } };
  }),
}));

const { recordLead } = await import("./store");

const enquiry = {
  name: "Test Visitor",
  email: "visitor@example.com",
  phone: "9999999999",
  interest: "ARQ",
  message: "<b>bold</b> & <script>x</script>",
};

describe("recordLead email", () => {
  beforeEach(() => {
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("RESEND_FROM_EMAIL", "Cohuman <leads@cohuman.in>");
    send.mockReset();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("fails the submission when Resend rejects the send", async () => {
    // Resend reports an API failure in the result, it does not throw.
    send.mockResolvedValue({ data: null, error: { name: "validation_error", message: "domain not verified" } });
    await expect(recordLead("product_enquiry", enquiry)).rejects.toThrow(/domain not verified/);
  });

  it("succeeds when Resend accepts the send", async () => {
    send.mockResolvedValue({ data: { id: "email_123" }, error: null });
    await expect(recordLead("product_enquiry", enquiry)).resolves.toBeUndefined();
  });

  it("sets reply-to to the visitor so a reply reaches them", async () => {
    send.mockResolvedValue({ data: { id: "email_123" }, error: null });
    await recordLead("product_enquiry", enquiry);
    expect(send.mock.calls[0][0].replyTo).toBe("visitor@example.com");
  });

  it("escapes what the visitor typed before it goes into the email", async () => {
    send.mockResolvedValue({ data: { id: "email_123" }, error: null });
    await recordLead("product_enquiry", enquiry);
    const html: string = send.mock.calls[0][0].html;
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;b&gt;bold&lt;/b&gt; &amp; &lt;script&gt;");
  });

  it("sends nothing and still succeeds when Resend is not configured", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    await expect(recordLead("product_enquiry", enquiry)).resolves.toBeUndefined();
    expect(send).not.toHaveBeenCalled();
  });
});
