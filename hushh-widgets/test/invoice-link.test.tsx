import {createHash} from "node:crypto";
import {act, cleanup, fireEvent, render, screen, waitFor} from "@testing-library/react";
import {afterEach, describe, expect, it, vi} from "vitest";
import {HushhTheme, InvoiceLink, invoiceUrl, isValidReference, refFromString} from "../src";
import {destroy, init} from "../src/embed";

afterEach(() => {
  cleanup();
  act(() => destroy());
  document.body.innerHTML = "";
});

const themed = (ui: React.ReactNode) => render(<HushhTheme>{ui}</HushhTheme>);

/** The roadmap's definition, computed independently with Node's crypto. */
const expectedRef = (id: string) =>
  createHash("sha256").update(`hushh:ref:v1${id}`).digest().subarray(0, 16).toString("base64url");

describe("invoice helpers", () => {
  it("refFromString = first 16 bytes of sha256('hushh:ref:v1' || id), base64url", async () => {
    const ref = await refFromString("order_1042");
    expect(ref).toBe(expectedRef("order_1042"));
    expect(ref).toHaveLength(22);
    expect(await refFromString("order_1043")).not.toBe(ref);
  });

  it("builds the app's pay-link URL with amount and ref", () => {
    expect(invoiceUrl("@NikkuDotDev.night", 250, "abc")).toBe("https://hushh.accuracy.wtf/@nikkudotdev?amount=250&ref=abc");
    expect(invoiceUrl("a", 0.1 + 0.2, "r", "http://localhost:3000/")).toBe("http://localhost:3000/@a?amount=0.3&ref=r");
  });

  it("validates references", () => {
    expect(isValidReference("order_1042")).toBe(true);
    expect(isValidReference("inv:2026-12.03")).toBe(true);
    expect(isValidReference("")).toBe(false);
    expect(isValidReference("has space")).toBe(false);
    expect(isValidReference("x".repeat(65))).toBe(false);
  });
});

describe("InvoiceLink", () => {
  it("creates a link + QR, reports the invoice, and copies", async () => {
    const onCreate = vi.fn();
    const onCopy = vi.fn();
    themed(<InvoiceLink to="nikkudotdev" defaultAmount={250} defaultReference="order_1042" onCreate={onCreate} onCopy={onCopy} />);

    fireEvent.click(screen.getByRole("button", {name: /Create payment link/}));
    const qr = await screen.findByRole("img", {name: "QR code for invoice order_1042"});
    const link = `https://hushh.accuracy.wtf/@nikkudotdev?amount=250&ref=${expectedRef("order_1042")}`;
    expect(onCreate).toHaveBeenCalledWith({to: "nikkudotdev", amount: 250, reference: "order_1042", ref: expectedRef("order_1042"), link});
    await waitFor(() => expect(qr.innerHTML).toContain("<svg"));
    expect(screen.getByTitle(link)).toBeTruthy();

    fireEvent.click(screen.getByRole("button", {name: /Copy link/}));
    await screen.findByText("Copied");
    expect(onCopy).toHaveBeenCalledWith(link);
  });

  it("keeps the button off until amount and reference are valid", () => {
    themed(<InvoiceLink to="a" />);
    const btn = () => screen.getByRole("button", {name: /Create payment link/}) as HTMLButtonElement;
    expect(btn().disabled).toBe(true);
    fireEvent.change(screen.getByLabelText("Amount"), {target: {value: "12"}});
    fireEvent.change(screen.getByLabelText("Reference"), {target: {value: "bad ref"}});
    expect(btn().disabled).toBe(true);
    expect(screen.getByRole("alert").textContent).toMatch(/letters, numbers/);
    fireEvent.change(screen.getByLabelText("Reference"), {target: {value: "good_ref"}});
    expect(btn().disabled).toBe(false);
    fireEvent.change(screen.getByLabelText("Amount"), {target: {value: "0"}});
    expect(btn().disabled).toBe(true);
  });

  it("editing after creating clears the old link", async () => {
    themed(<InvoiceLink to="a" defaultAmount={5} defaultReference="r1" />);
    fireEvent.click(screen.getByRole("button", {name: /Create payment link/}));
    await screen.findByRole("button", {name: /Copy link/});
    fireEvent.change(screen.getByLabelText("Amount"), {target: {value: "6"}});
    expect(screen.queryByRole("button", {name: /Copy link/})).toBeNull();
    expect(screen.getByRole("button", {name: /Create payment link/})).toBeTruthy();
  });

  it("uses createLink when given, and shows its errors", async () => {
    const createLink = vi.fn().mockResolvedValueOnce("https://shop.test/i/1042").mockRejectedValueOnce(new Error("Server said no"));
    themed(<InvoiceLink to="a" defaultAmount={5} defaultReference="r1" createLink={createLink} />);
    fireEvent.click(screen.getByRole("button", {name: /Create payment link/}));
    await screen.findByTitle("https://shop.test/i/1042");
    expect(createLink).toHaveBeenCalledWith({to: "a", amount: 5, reference: "r1", ref: expectedRef("r1")});

    fireEvent.click(screen.getByRole("button", {name: "New payment link"}));
    fireEvent.click(screen.getByRole("button", {name: /Create payment link/}));
    expect((await screen.findByRole("alert")).textContent).toBe("Server said no");
  });

  it("script tag: fires hushh:invoice with the invoice", async () => {
    document.body.innerHTML = `<div data-widget="InvoiceLink" data-to="shop" data-amount="9" data-reference="o_9"></div>`;
    const heard = vi.fn();
    document.addEventListener("hushh:invoice", heard);
    await act(async () => void init());
    await act(async () => (await screen.findByRole("button", {name: /Create payment link/})).click());
    await waitFor(() => expect(heard).toHaveBeenCalled());
    expect((heard.mock.calls[0]![0] as CustomEvent).detail.data).toMatchObject({to: "shop", amount: 9, reference: "o_9", ref: expectedRef("o_9")});
    document.removeEventListener("hushh:invoice", heard);
  });
});
