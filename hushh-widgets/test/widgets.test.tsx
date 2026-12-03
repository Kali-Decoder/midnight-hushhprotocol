import {act, cleanup, fireEvent, render, screen, waitFor} from "@testing-library/react";
import {afterEach, describe, expect, it, vi} from "vitest";
import {
  AmountPicker,
  CheckoutButton,
  HushhTheme,
  NameBadge,
  PassportCard,
  PayMeCard,
  ProofProgress,
  RecipientInput,
  SendModal,
  SendPanel,
  TipButton,
  formatAmount,
  normalizeName,
} from "../src";

afterEach(cleanup);

const themed = (ui: React.ReactNode) => render(<HushhTheme>{ui}</HushhTheme>);

describe("HushhTheme", () => {
  it("injects the stylesheet once and sets theme attributes", () => {
    themed(<span>a</span>);
    themed(<span>b</span>);
    expect(document.querySelectorAll("#hushh-kit-styles")).toHaveLength(1);
    render(
      <HushhTheme mode="dark" radius="sharp" accent="#ff0000">
        x
      </HushhTheme>,
    );
    const root = document.querySelector('[data-hk-mode="dark"]') as HTMLElement;
    expect(root.dataset.hkRadius).toBe("sharp");
    expect(root.style.getPropertyValue("--hk-accent")).toBe("#ff0000");
  });

  it("nested themes inherit from the parent", () => {
    render(
      <HushhTheme mode="dark" symbol="tDUST">
        <HushhTheme radius="round">
          <TipButton to="a" />
        </HushhTheme>
      </HushhTheme>,
    );
    const inner = document.querySelector('[data-hk-radius="round"]') as HTMLElement;
    expect(inner.dataset.hkMode).toBe("dark");
    expect(screen.getByRole("radio", {name: /10 tDUST/})).toBeTruthy();
  });
});

describe("format", () => {
  it("normalizes names", () => {
    expect(normalizeName(" @Alice.night ")).toBe("alice");
    expect(formatAmount(1234.5)).toBe("1,234.5");
  });
});

describe("AmountPicker", () => {
  it("segmented: selects presets, Max and a custom amount; respects the limit", () => {
    const onChange = vi.fn();
    themed(<AmountPicker amounts={[5, 10, 500]} value={5} onChange={onChange} max={100} limit={100} allowCustom />);
    expect(screen.getByRole("radio", {name: "5 NIGHT"}).getAttribute("aria-checked")).toBe("true");
    expect((screen.getByRole("radio", {name: "500 NIGHT"}) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByRole("radio", {name: "Max"}));
    expect(onChange).toHaveBeenLastCalledWith(100);
    fireEvent.click(screen.getByRole("radio", {name: "Custom"}));
    const input = screen.getByLabelText("Custom amount");
    fireEvent.change(input, {target: {value: "42"}});
    fireEvent.keyDown(input, {key: "Enter"});
    expect(onChange).toHaveBeenLastCalledWith(42);
  });

  it("chips variant keeps the compact look", () => {
    const onChange = vi.fn();
    themed(<AmountPicker variant="chips" amounts={[5, 10]} value={10} onChange={onChange} />);
    expect(screen.getByRole("radio", {name: "10 NIGHT"}).className).toBe("hk-chip");
    fireEvent.click(screen.getByRole("radio", {name: "5"}));
    expect(onChange).toHaveBeenCalledWith(5);
  });
});

describe("TipButton", () => {
  it("calls onTip with the amount and shows sent, then errors", async () => {
    const onTip = vi.fn().mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error("nope"));
    themed(<TipButton to="@nikkudotdev" amounts={[5, 10, 25]} onTip={onTip} />);
    expect(screen.getByText("@nikkudotdev")).toBeTruthy();
    fireEvent.click(screen.getByRole("radio", {name: "25 NIGHT"}));
    fireEvent.click(screen.getByRole("button", {name: "Tip 25 NIGHT privately"}));
    expect(onTip).toHaveBeenCalledWith(25, "nikkudotdev");
    await screen.findByText("Tip sealed");
    fireEvent.click(screen.getByRole("button", {name: "Send another"}));
    expect(screen.getByRole("button", {name: /privately/})).toBeTruthy();
  });

  it("shows the error message when onTip rejects", async () => {
    themed(<TipButton to="a" onTip={() => Promise.reject(new Error("Wallet locked"))} />);
    fireEvent.click(screen.getByRole("button", {name: /privately/}));
    expect((await screen.findByRole("alert")).textContent).toBe("Wallet locked");
  });
});

describe("RecipientInput", () => {
  it("debounces, resolves and reports the recipient", async () => {
    const resolve = vi.fn(async (q: string) => (q === "midnight_skills" ? {name: q, hasPassport: true, verified: ["x" as const]} : null));
    const onResolved = vi.fn();
    themed(<RecipientInput resolve={resolve} onResolved={onResolved} debounceMs={10} />);
    fireEvent.change(screen.getByLabelText("To"), {target: {value: "@midnight_skills"}});
    await screen.findByText("Ready");
    expect(resolve).toHaveBeenCalledWith("midnight_skills", "username");
    expect(screen.getByText("X linked")).toBeTruthy();
    expect(onResolved).toHaveBeenLastCalledWith(expect.objectContaining({name: "midnight_skills"}));
  });

  it("shows the no-passport state and switches kind", async () => {
    themed(<RecipientInput resolve={async () => null} debounceMs={10} />);
    fireEvent.click(screen.getByRole("tab", {name: /Email/}));
    expect(screen.getByLabelText("To").getAttribute("placeholder")).toBe("name@example.com");
    fireEvent.change(screen.getByLabelText("To"), {target: {value: "x@y.z"}});
    await screen.findByText("No passport yet");
  });

  it("ignores stale lookups", async () => {
    let release!: (v: null) => void;
    const slow = new Promise<null>((r) => (release = r));
    const resolve = vi.fn((q: string) => (q === "first" ? slow : Promise.resolve({name: q, hasPassport: true})));
    themed(<RecipientInput resolve={resolve} debounceMs={0} />);
    const input = screen.getByLabelText("To");
    fireEvent.change(input, {target: {value: "first"}});
    await waitFor(() => expect(resolve).toHaveBeenCalledWith("first", "username"));
    fireEvent.change(input, {target: {value: "second"}});
    await screen.findByText("Ready");
    await act(async () => release(null));
    expect(screen.queryByText("No passport yet")).toBeNull();
  });
});

describe("SendPanel / SendModal", () => {
  it("runs proving with progress and shows the tx id", async () => {
    let report!: (u: {progress: number; step: number}) => void;
    let finish!: (v: {txId: string}) => void;
    const onSend = vi.fn((_a: number, r: typeof report) => {
      report = r;
      return new Promise<{txId: string}>((res) => (finish = res));
    });
    themed(<SendPanel to="@bob" balance={60} amounts={[10, 50, 100]} defaultAmount={50} onSend={onSend} />);
    expect((screen.getByRole("radio", {name: "100 NIGHT"}) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByRole("button", {name: /Send privately/}));
    expect(onSend).toHaveBeenCalledWith(50, expect.any(Function));
    act(() => report({progress: 64, step: 1}));
    expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("64");
    await act(async () => finish({txId: "abc123"}));
    expect(screen.getByText("tx abc123")).toBeTruthy();
  });

  it("modal closes on Escape but not while proving", async () => {
    const onClose = vi.fn();
    let finish!: () => void;
    themed(
      <SendModal open onClose={onClose} to="bob" onSend={() => new Promise<void>((r) => (finish = r))} />,
    );
    expect(screen.getByRole("dialog")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", {name: /Send privately/}));
    fireEvent.keyDown(document, {key: "Escape"});
    expect(onClose).not.toHaveBeenCalled();
    await act(async () => finish());
    fireEvent.keyDown(document, {key: "Escape"});
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe("display widgets", () => {
  it("PayMeCard renders a QR and copies the link", async () => {
    const onCopy = vi.fn();
    themed(<PayMeCard name="nikkudotdev" amount={50} link="https://x.test/pay" onCopy={onCopy} />);
    await waitFor(() => expect(screen.getByRole("img").innerHTML).toContain("<svg"));
    fireEvent.click(screen.getByRole("button", {name: /Copy link/}));
    await screen.findByText("Copied");
    expect(onCopy).toHaveBeenCalledWith("https://x.test/pay");
  });

  it("CheckoutButton pays once", async () => {
    const onPay = vi.fn().mockResolvedValue(undefined);
    themed(<CheckoutButton item="Pro plan" amount={50} invoiceId="1042" onPay={onPay} />);
    expect(screen.getByText(/invoice #1042/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", {name: /Pay with hushh/}));
    expect(onPay).toHaveBeenCalledWith({amount: 50, invoiceId: "1042"});
    expect(((await screen.findByRole("button", {name: /Paid/})) as HTMLButtonElement).disabled).toBe(true);
  });

  it("PassportCard and NameBadge show identity", () => {
    themed(
      <>
        <PassportCard name="nikkudotdev" unlocked xHandle="@itsnikku876" />
        <NameBadge name="@alice" />
        <ProofProgress progress={140} />
      </>,
    );
    expect(screen.getByText("Unlocked")).toBeTruthy();
    expect(screen.getByText("@itsnikku876")).toBeTruthy();
    expect(screen.getAllByText("Not linked")).toHaveLength(1);
    expect(screen.getByLabelText("alice.night, verified")).toBeTruthy();
    expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("100");
  });
});
