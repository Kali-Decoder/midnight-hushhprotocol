import {act, screen, waitFor} from "@testing-library/react";
import {afterEach, describe, expect, it, vi} from "vitest";
import {destroy, init} from "../src/embed";
import {emit} from "../src/embed/registry";

afterEach(() => {
  act(() => destroy());
  document.body.innerHTML = "";
});

describe("script-tag embed", () => {
  it("mounts widgets from data attributes with per-element theme", async () => {
    document.body.innerHTML = `
      <div id="a" data-widget="TipButton" data-to="nikkudotdev" data-amounts="1,2,3" data-mode="dark"></div>
      <span id="b" data-widget="NameBadge" data-name="alice"></span>`;
    await act(async () => void init());
    await waitFor(() => expect(screen.getByText("@nikkudotdev")).toBeTruthy());
    expect(document.querySelector("#a .hk-root")?.getAttribute("data-hk-mode")).toBe("dark");
    expect(screen.getByRole("radio", {name: "2 NIGHT"})).toBeTruthy();
    expect(screen.getByLabelText("alice.night, verified")).toBeTruthy();
  });

  it("does not mount the same element twice, and picks up new ones", async () => {
    document.body.innerHTML = `<div data-widget="NameBadge" data-name="one"></div>`;
    await act(async () => void init());
    const extra = document.createElement("div");
    extra.dataset.widget = "NameBadge";
    extra.dataset.name = "two";
    document.body.appendChild(extra);
    let added: HTMLElement[] = [];
    await act(async () => void (added = init()));
    expect(added).toHaveLength(1);
    await waitFor(() => expect(screen.getAllByLabelText(/\.night, verified/)).toHaveLength(2));
  });

  it("turns actions into hushh:* events the host can answer", async () => {
    document.body.innerHTML = `<div id="t" data-widget="TipButton" data-to="bob" data-amounts="5"></div>`;
    const heard = vi.fn((e: Event) => {
      const d = (e as CustomEvent).detail;
      d.respondWith(Promise.reject(new Error("host said no")));
    });
    document.addEventListener("hushh:tip", heard);
    await act(async () => void init());
    const btn = await screen.findByRole("button", {name: /privately/});
    await act(async () => btn.click());
    expect((heard.mock.calls[0]![0] as CustomEvent).detail.data).toEqual({amount: 5, to: "bob"});
    expect((await screen.findByRole("alert")).textContent).toBe("host said no");
    document.removeEventListener("hushh:tip", heard);
  });

  it("emit resolves to undefined when nobody answers", async () => {
    await expect(emit(document.body, "nothing", {})).resolves.toBeUndefined();
  });

  it("warns about unknown widgets", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    document.body.innerHTML = `<div data-widget="Nope"></div>`;
    await act(async () => void init());
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('"Nope"'));
    await waitFor(() => expect(screen.getByText(/Unknown Hushh widget/)).toBeTruthy());
    warn.mockRestore();
  });
});
