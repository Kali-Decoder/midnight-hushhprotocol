import {act, cleanup, fireEvent, render, screen, waitFor} from "@testing-library/react";
import {afterEach, describe, expect, it, vi} from "vitest";
import {ClaimLink, HushhTheme, claimUrl, createLinkInspector, httpLinkInspector, parseClaimLink, shortClaimLink} from "../src";
import {destroy, init} from "../src/embed";

afterEach(() => {
  cleanup();
  act(() => destroy());
  document.body.innerHTML = "";
});

const SECRET = "AbCdEfGhIjKlMnOpQrStUvWxYz0123456789-_AbCdE"; // 43 chars
const LINK = `https://hushh.accuracy.wtf/c?p=${SECRET}`;
const themed = (ui: React.ReactNode) => render(<HushhTheme>{ui}</HushhTheme>);

describe("claim link parsing", () => {
  it("finds the secret in URLs, hashes, paths and bare strings", () => {
    expect(SECRET).toHaveLength(43);
    expect(parseClaimLink(LINK)).toBe(SECRET);
    expect(parseClaimLink(`https://x.test/claim?s=${SECRET}`)).toBe(SECRET);
    expect(parseClaimLink(`https://x.test/claim#${SECRET}`)).toBe(SECRET);
    expect(parseClaimLink(`/c/${SECRET}`)).toBe(SECRET);
    expect(parseClaimLink(`  ${SECRET} `)).toBe(SECRET);
  });

  it("rejects anything else", () => {
    expect(parseClaimLink("")).toBeNull();
    expect(parseClaimLink("hello")).toBeNull();
    expect(parseClaimLink(`https://x.test/c?p=${SECRET.slice(1)}`)).toBeNull();
    expect(parseClaimLink(SECRET.replace("A", "+"))).toBeNull();
  });

  it("shortens for display and builds share URLs", () => {
    expect(shortClaimLink(LINK)).toBe(`hushh…/c?p=${SECRET.slice(0, 14)}…`);
    expect(shortClaimLink(LINK)).not.toContain(SECRET);
    expect(claimUrl(SECRET)).toBe(LINK);
  });
});

describe("ClaimLink", () => {
  it("checks the link, shows the amount and claims with a filling button", async () => {
    const inspect = vi.fn().mockResolvedValue({amount: 50, claimed: false});
    let report!: (u: {progress: number; step: number}) => void;
    let finish!: (v: {txId: string}) => void;
    const onClaim = vi.fn((_s: string, r: typeof report) => {
      report = r;
      return new Promise<{txId: string}>((res) => (finish = res));
    });
    themed(<ClaimLink link={LINK} inspect={inspect} onClaim={onClaim} />);

    expect(screen.getByTitle("Claim link").textContent).not.toContain(SECRET);
    await screen.findByText("Unclaimed");
    expect(inspect).toHaveBeenCalledWith(SECRET);
    expect(screen.getByText("Inside this link")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", {name: /Claim privately/}));
    expect(onClaim).toHaveBeenCalledWith(SECRET, expect.any(Function));
    act(() => report({progress: 64, step: 1}));
    const bar = screen.getByRole("progressbar");
    expect(bar.getAttribute("aria-valuenow")).toBe("64");
    expect(bar.textContent).toContain("Generating ZK proof… 64%");
    expect((bar.closest("button") as HTMLButtonElement).style.getPropertyValue("--hk-p")).toBe("64%");

    await act(async () => finish({txId: "abc123"}));
    expect(screen.getByText("Claimed privately")).toBeTruthy();
    expect(screen.getByText("tx abc123")).toBeTruthy();
  });

  it("shows already-claimed and keeps the button off", async () => {
    themed(<ClaimLink link={LINK} inspect={async () => ({amount: 25, claimed: true})} onClaim={vi.fn()} />);
    await screen.findByText("Already claimed", {selector: ".hk-badge"});
    expect((screen.getByRole("button", {name: /Already claimed/}) as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getByText(/25 NIGHT has already been claimed/)).toBeTruthy();
  });

  it("not on-chain yet: offers Check again, which re-reads", async () => {
    const inspect = vi.fn().mockResolvedValueOnce(null).mockResolvedValueOnce({amount: 5, claimed: false});
    themed(<ClaimLink link={LINK} inspect={inspect} onClaim={vi.fn()} />);
    await screen.findByText(/Not on-chain yet/);
    fireEvent.click(screen.getByRole("button", {name: "Check again"}));
    await screen.findByText("Unclaimed");
    expect(inspect).toHaveBeenCalledTimes(2);
  });

  it("flags invalid links without calling inspect", () => {
    const inspect = vi.fn();
    themed(<ClaimLink link="https://example.com/nope" inspect={inspect} />);
    expect(screen.getByRole("alert").textContent).toMatch(/isn’t a Hushh claim link/);
    expect(inspect).not.toHaveBeenCalled();
  });

  it("paste field: empty → typed link → checked", async () => {
    const inspect = vi.fn().mockResolvedValue({amount: 12, claimed: false});
    themed(<ClaimLink inspect={inspect} onClaim={vi.fn()} />);
    expect((screen.getByRole("button", {name: /Claim privately/}) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.change(screen.getByPlaceholderText("Paste a claim link"), {target: {value: LINK}});
    await screen.findByText("Unclaimed");
    expect(inspect).toHaveBeenCalledWith(SECRET);
  });

  it("surfaces inspect and claim errors", async () => {
    themed(<ClaimLink link={LINK} inspect={() => Promise.reject(new Error("down"))} />);
    expect((await screen.findByRole("alert")).textContent).toMatch(/Couldn’t check/);
    cleanup();

    themed(
      <ClaimLink
        link={LINK}
        inspect={async () => ({amount: 1, claimed: false})}
        onClaim={() => Promise.reject(new Error("Wallet rejected"))}
      />,
    );
    fireEvent.click(await screen.findByRole("button", {name: /Claim privately/}));
    expect((await screen.findByRole("alert")).textContent).toBe("Wallet rejected");
    expect(screen.getByRole("button", {name: /Try again/})).toBeTruthy();
  });
});

describe("SDK link inspectors", () => {
  it("createLinkInspector converts units and passes null through", async () => {
    const reader = {
      findLink: vi
        .fn()
        .mockResolvedValueOnce({tip: {amount: 50_000_000n, claimed: false}})
        .mockResolvedValueOnce({tip: null}),
    };
    const inspect = createLinkInspector(reader);
    expect(await inspect(SECRET)).toEqual({amount: 50, claimed: false});
    expect(reader.findLink).toHaveBeenCalledWith(SECRET);
    expect(await inspect(SECRET)).toBeNull();
  });

  it("httpLinkInspector hits /link and surfaces errors", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response(JSON.stringify({amount: 3, claimed: true}), {status: 200}))
      .mockResolvedValueOnce(new Response("Not a Hushh claim link", {status: 400}));
    const inspect = httpLinkInspector("/api/hushh");
    expect(await inspect(SECRET)).toEqual({amount: 3, claimed: true});
    expect(fetchMock).toHaveBeenCalledWith(`/api/hushh/link?p=${SECRET}`);
    await expect(inspect("x")).rejects.toThrow("Not a Hushh claim link");
    fetchMock.mockRestore();
  });
});

describe("ClaimLink script-tag embed", () => {
  it("asks the host via hushh:inspect-link and hushh:claim-link", async () => {
    document.body.innerHTML = `<div data-widget="ClaimLink" data-link="${LINK}"></div>`;
    const onInspect = vi.fn((e: Event) => (e as CustomEvent).detail.respondWith(Promise.resolve({amount: 7, claimed: false})));
    const onClaim = vi.fn((e: Event) => (e as CustomEvent).detail.respondWith(Promise.resolve({txId: "t1"})));
    document.addEventListener("hushh:inspect-link", onInspect);
    document.addEventListener("hushh:claim-link", onClaim);

    await act(async () => void init());
    await screen.findByText("Unclaimed");
    expect((onInspect.mock.calls[0]![0] as CustomEvent).detail.data).toEqual({secret: SECRET});

    await act(async () => screen.getByRole("button", {name: /Claim privately/}).click());
    await waitFor(() => expect(screen.getByText("Claimed privately")).toBeTruthy());
    expect((onClaim.mock.calls[0]![0] as CustomEvent).detail.data.secret).toBe(SECRET);

    document.removeEventListener("hushh:inspect-link", onInspect);
    document.removeEventListener("hushh:claim-link", onClaim);
  });
});
