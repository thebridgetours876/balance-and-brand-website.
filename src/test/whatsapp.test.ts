import { describe, expect, it } from "vitest";
import { whatsappLink } from "@/lib/validation";

describe("Official WhatsApp contact", () => {
  it("normalizes the official customer number to the requested wa.me URL", () => {
    expect(whatsappLink("+1 (876) 788-8236")).toBe("https://wa.me/18767888236");
    expect(whatsappLink("18767888236")).toBe("https://wa.me/18767888236");
  });

  it("URL-encodes prefilled messages without changing the official destination", () => {
    expect(whatsappLink("+1 (876) 788-8236", "Hello Balance & Brand? I'd like a consultation."))
      .toBe("https://wa.me/18767888236?text=Hello%20Balance%20%26%20Brand%3F%20I'd%20like%20a%20consultation.");
  });
});