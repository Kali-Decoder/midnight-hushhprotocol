import {describe, expect, it, vi} from "vitest";
import {createResolver, httpResolver, issuedLabel, passportNumber, queryFor, toPassport, toRecipient} from "../src/sdk";

const rec = (o: Partial<Parameters<typeof toRecipient>[0]> = {}) => ({
  name: "nikkudotdev",
  social: "x:itsnikku876",
  emailHash: new Uint8Array(32).fill(1),
  tipPk: 0xabcdef12345678n,
  index: 5n,
  ...o,
});

describe("sdk glue", () => {
  it("builds the SDK resolve input from the tab", () => {
    expect(queryFor("@alice", "username")).toBe("@alice");
    expect(queryFor("alice", "night")).toBe("alice.night");
    expect(queryFor("alice.night", "night")).toBe("alice.night");
    expect(queryFor(" a@b.co ", "email")).toBe("a@b.co");
  });

  it("maps a record without leaking keys", () => {
    expect(toRecipient(rec())).toEqual({name: "nikkudotdev", hasPassport: true, verified: ["x", "email"], xHandle: "itsnikku876"});
    expect(toRecipient(rec({social: null, emailHash: null})).verified).toEqual([]);
    const p = toPassport(rec());
    expect(p).toMatchObject({passportId: "HP-1234-5678", issued: "#0006", emailVerified: true});
    expect(JSON.stringify(p)).not.toMatch(/tipPk|owner|boxPk/);
  });

  it("formats like the app", () => {
    expect(passportNumber(0n)).toBe("HP-0000-0000");
    expect(issuedLabel(0n)).toBe("#0001");
  });

  it("createResolver calls the reader with the right input", async () => {
    const reader = {resolve: vi.fn().mockResolvedValueOnce(rec()).mockResolvedValueOnce(null)};
    const resolve = createResolver(reader);
    expect((await resolve("itsnikku876", "username"))?.name).toBe("nikkudotdev");
    expect(reader.resolve).toHaveBeenCalledWith("@itsnikku876");
    expect(await resolve("ghost", "night")).toBeNull();
    expect(reader.resolve).toHaveBeenLastCalledWith("ghost.night");
  });

  it("httpResolver hits the endpoint and surfaces errors", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response(JSON.stringify({name: "a", hasPassport: true}), {status: 200}))
      .mockResolvedValueOnce(new Response("indexer down", {status: 502}));
    const resolve = httpResolver("/api/hushh");
    expect((await resolve("a b", "username"))?.name).toBe("a");
    expect(fetchMock).toHaveBeenCalledWith("/api/hushh/resolve?q=a%20b&kind=username");
    await expect(resolve("a", "username")).rejects.toThrow("indexer down");
    fetchMock.mockRestore();
  });
});
