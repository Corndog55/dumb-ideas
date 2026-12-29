// Who is playing on this phone: name, avatar and sign-in code. Profiles belong to this site only.
import { h, api, act, av, toast, showSheet, closeSheet } from "./ui.js";
import { makeAvatar, takeAvatar } from "./avatar-link.js";

export const profile = { me: null, emojis: [], colors: [], changed: () => {} };
const meBtn = document.getElementById("me");
meBtn.addEventListener("click", () => openProfile());

export function drawMe() {
  meBtn.hidden = !profile.me;
  if (profile.me) meBtn.replaceChildren(av(profile.me, 26), h("span", {}, profile.me.name));
}

export async function loadProfile() {
  const r = await api("/api/profile");
  Object.assign(profile, { me: r.profile, emojis: r.emojis, colors: r.colors });
  // Back from the avatar maker? Save the picture they made. The page still opens if that fails.
  try {
    const photo = await takeAvatar(profile.me?.id);
    if (photo) {
      await put("/api/profile/avatar", { photo });
      toast("New avatar saved");
    }
  } catch {
    toast("Couldn't bring your new avatar over. It's saved in the avatar maker, so try again.");
  }
  drawMe();
}

async function put(path, body) {
  profile.me = (await api(path, body, "PUT")).profile;
  drawMe();
}

// The first thing a new person sees. then() runs once they have a name.
export function nameCards(title, button, then) {
  const nameIn = h("input", { type: "text", maxlength: 30, placeholder: "Your name", autocomplete: "nickname", "aria-label": "Your name" });
  const codeIn = h("input", { type: "text", class: "code", maxlength: 11, placeholder: "XXXXX-XXXXX", autocomplete: "off", "aria-label": "Sign-in code" });
  const sign = (path, body) => act(async () => {
    profile.me = (await api(path, body())).profile;
    drawMe();
    await then();
  });
  const start = sign("/api/profile", () => ({ name: nameIn.value }));
  nameIn.addEventListener("keydown", (e) => e.key === "Enter" && start());
  return [
    h("div", { class: "card stack" }, h("h2", {}, title), nameIn,
      h("button", { class: "btn primary wide", onclick: start }, button),
      h("p", { class: "muted small" }, "No password. This phone remembers you.")),
    h("details", { class: "card" }, h("summary", {}, "I already have a sign-in code"),
      h("div", { class: "stack pad" }, codeIn, h("button", { class: "btn wide", onclick: sign("/api/profile/login", () => ({ code: codeIn.value })) }, "Sign in"))),
  ];
}

// Square-crops and shrinks a picked photo in the browser, so only a small JPEG is uploaded.
async function photoToJpeg(file) {
  const img = await createImageBitmap(file).catch(() => null);
  if (!img) throw new Error("Couldn't read that picture. Try a JPEG or PNG.");
  const side = Math.min(img.width, img.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 192;
  canvas.getContext("2d").drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 192, 192);
  for (const q of [0.85, 0.7, 0.55, 0.4]) {
    const url = canvas.toDataURL("image/jpeg", q);
    if (url.length < 60_000) return url;
  }
  throw new Error("That picture is too detailed. Try another.");
}

function avatarEditor() {
  const preview = h("div", {}, av(profile.me, 88));
  const save = async (body) => {
    await put("/api/profile/avatar", body);
    preview.replaceChildren(av(profile.me, 88));
    profile.changed();
  };
  let color = profile.colors[0];
  const colors = h("div", { class: "av-colors" }, profile.colors.map((c, i) =>
    h("button", { class: `av-color${i ? "" : " on"}`, style: `background:${c}`, "aria-label": `Color ${c}`, onclick: (e) => {
      color = c;
      for (const x of colors.children) x.classList.toggle("on", x === e.currentTarget);
      for (const x of emojis.children) x.style.background = c;
    } })));
  const emojis = h("div", { class: "av-emojis" }, profile.emojis.map((e) =>
    h("button", { class: "av-emoji", style: `background:${color}`, onclick: act(() => save({ emoji: e, color })) }, e)));
  const file = h("input", { type: "file", accept: "image/*", hidden: true });
  file.addEventListener("change", act(async () => {
    if (!file.files[0]) return;
    await save({ photo: await photoToJpeg(file.files[0]) });
    file.value = "";
  }));
  return h("div", {},
    h("div", { class: "row" }, preview, h("div", { class: "grow stack" },
      h("button", { class: "btn primary wide", onclick: () => makeAvatar(profile.me.id) }, "Make a cartoon"),
      h("button", { class: "btn wide", onclick: () => file.click() }, "Use a photo")), file),
    h("p", { class: "muted small" }, "Or pick a color, then tap an emoji."),
    colors, emojis);
}

async function openProfile() {
  const nameIn = h("input", { type: "text", maxlength: 30, value: profile.me.name, "aria-label": "Your name" });
  const code = h("b", { class: "codechip" }, "…");
  showSheet(
    h("h2", {}, "Your profile"),
    h("div", { class: "row" }, h("div", { class: "grow" }, nameIn), h("button", { class: "btn", onclick: act(async () => {
      await put("/api/profile", { name: nameIn.value });
      toast("Name saved");
      profile.changed();
    }) }, "Save name")),
    h("div", { class: "pad" }, avatarEditor()),
    h("p", { class: "pad" }, "Sign-in code: ", code),
    h("p", { class: "muted small" }, "Use it to be you on another phone. Anyone who has it can sign in as you here."),
    h("div", { class: "row pad" },
      h("button", { class: "btn danger", onclick: act(async () => {
        await api("/api/profile/logout", {});
        location.hash = "#/";
        location.reload();
      }) }, "Sign out"),
      h("button", { class: "btn primary grow", onclick: closeSheet }, "Done")));
  code.textContent = (await api("/api/profile/code").catch(() => null))?.code ?? "unavailable";
}
