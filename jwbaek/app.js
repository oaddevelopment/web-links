"use strict";

const app = document.querySelector("#app");
const lightbox = document.querySelector("#lightbox");
const lightboxImage = lightbox.querySelector(".lightbox-image");
const placeholderImage = "assets/placeholder.svg";
const imageLoads = new WeakMap();

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function requiredString(value, field) {
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`${field}에 비어 있지 않은 문자열이 필요합니다.`);
  }
  return value;
}

function isBlank(value) {
  return value == null || (typeof value === "string" && !value.trim());
}

function applyStyle(node, property, value, field) {
  if (!isBlank(value)) {
    if (property === "text-shadow" && typeof value === "string") {
      value = value.trim().replace(/;\s*$/, "");
    }
    if (typeof value !== "string" || !CSS.supports(property, value)) {
      throw new Error(`${field} 값이 올바르지 않습니다.`);
    }
    node.style.setProperty(property, value);
  }
}

function coloredText(tag, className, text, color, field) {
  const node = element(tag, className, text);
  applyStyle(node, "color", color, field);
  return node;
}

function safeUrl(value, field, image = false) {
  const url = new URL(requiredString(value, field), document.baseURI);
  const protocols = image ? ["http:", "https:"] : ["http:", "https:", "mailto:", "tel:"];
  if (!protocols.includes(url.protocol)) throw new Error(`${field}에 허용되지 않는 URL입니다.`);
  return url.href;
}

function applyBackground(node, background, field) {
  if (isBlank(background) || background.hide === true) return;
  if (typeof background !== "object" || Array.isArray(background)) throw new Error(`${field} 설정이 올바르지 않습니다.`);
  const { type, value } = background;
  if (isBlank(type)) return;
  if (type === "color") {
    if (isBlank(value)) return;
    if (!CSS.supports("color", value)) throw new Error(`${field}.value가 올바른 색상이 아닙니다.`);
    node.style.backgroundColor = value;
  } else if (type === "gradient") {
    if (isBlank(value)) return;
    if (typeof value !== "string" || !/^(linear|radial|conic)-gradient\(/i.test(value.trim()) || !CSS.supports("background-image", value)) {
      throw new Error(`${field}.value가 올바른 그라디언트가 아닙니다.`);
    }
    node.style.backgroundImage = value;
  } else if (type === "image") {
    const url = safeUrl(isBlank(value) ? placeholderImage : value, `${field}.value`, true);
    const image = new Image();
    node.classList.add("background-loading");
    image.addEventListener("load", () => {
      node.style.backgroundImage = `url("${url.replace(/["\\]/g, "\\$&")}")`;
      node.classList.remove("background-loading");
    }, { once: true });
    image.addEventListener("error", () => {
      console.error(`${field} 이미지를 불러오지 못했습니다.`);
      node.classList.remove("background-loading");
    }, { once: true });
    node.style.backgroundSize = "cover";
    node.style.backgroundPosition = "center";
    image.src = url;
  } else if (type === "pattern") {
    const pattern = isBlank(background.pattern) ? "dots" : background.pattern;
    const color = isBlank(background.color) ? "#a7b49b" : background.color;
    const base = isBlank(background.base) ? "#f5f3ee" : background.base;
    const size = isBlank(background.size) ? 28 : background.size;
    if (!CSS.supports("color", color) || !CSS.supports("color", base) || !Number.isFinite(size) || size <= 0) {
      throw new Error(`${field}의 패턴 색상 또는 크기가 올바르지 않습니다.`);
    }
    const patterns = {
      dots: `radial-gradient(${color} 1px, transparent 1px)`,
      grid: `linear-gradient(${color} 1px, transparent 1px), linear-gradient(90deg, ${color} 1px, transparent 1px)`,
      diagonal: `repeating-linear-gradient(45deg, ${color} 0, ${color} 1px, transparent 1px, transparent ${size}px)`
    };
    if (!Object.hasOwn(patterns, pattern)) throw new Error(`${field}.pattern은 dots, grid, diagonal 중 하나여야 합니다.`);
    node.style.backgroundColor = base;
    node.style.backgroundImage = patterns[pattern];
    if (pattern !== "diagonal") node.style.backgroundSize = `${size}px ${size}px`;
  } else {
    throw new Error(`${field}.type은 color, gradient, image, pattern 중 하나여야 합니다.`);
  }
}

function makeImage(alt, className) {
  const img = element("img", className);
  img.alt = typeof alt === "string" ? alt : "";
  return img;
}

function loadImage(image, container, sources, field, fallbackIndex = 1) {
  const previous = imageLoads.get(image);
  if (previous) previous();
  const candidates = [...new Set(sources)];
  let index = 0;
  container.classList.add("is-loading");
  container.setAttribute("aria-busy", "true");
  const finish = () => {
    container.classList.remove("is-loading");
    container.removeAttribute("aria-busy");
    image.removeEventListener("load", onLoad);
    image.removeEventListener("error", onError);
    imageLoads.delete(image);
  };
  const onLoad = () => finish();
  const onError = () => {
    index += 1;
    if (index < candidates.length) {
      if (index >= fallbackIndex) console.warn(`${field} 이미지를 불러오지 못해 대체 이미지를 사용합니다.`);
      image.src = candidates[index];
    } else {
      console.error(`${field} 이미지를 불러오지 못했습니다.`);
      finish();
    }
  };
  image.addEventListener("load", onLoad);
  image.addEventListener("error", onError);
  imageLoads.set(image, finish);
  image.src = candidates[0];
}

function showImage(src, alt) {
  lightboxImage.alt = alt;
  loadImage(lightboxImage, lightbox, [src, safeUrl(placeholderImage, "기본 이미지", true)], "확대 이미지");
  lightbox.showModal();
}

function setLink(link, url, newTab, field) {
  link.href = safeUrl(url, field);
  if (newTab === true) {
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  }
}

function renderItem(item, index) {
  if (isBlank(item)) return null;
  if (typeof item !== "object" || Array.isArray(item)) throw new Error(`items[${index}] 설정이 올바르지 않습니다.`);
  if (item.hide === true || isBlank(item.type)) return null;
  const field = `items[${index}]`;

  if (item.type === "text") {
    const section = element("section", "text-item");
    applyStyle(section, "background-color", item.backgroundColor, `${field}.backgroundColor`);
    if (!isBlank(item.borderColor)) {
      applyStyle(section, "border-color", item.borderColor, `${field}.borderColor`);
      section.style.borderStyle = "solid";
      section.style.borderWidth = "1px";
    }
    if (!isBlank(item.align)) {
      if (!["left", "center", "right"].includes(item.align)) {
        throw new Error(`${field}.align은 left, center, right 중 하나여야 합니다.`);
      }
      section.style.textAlign = item.align;
    }
    if (!isBlank(item.eyebrow)) section.append(element("p", "section-eyebrow", item.eyebrow));
    if (!isBlank(item.title)) {
      const title = coloredText("h2", "section-title", item.title, item.titleColor, `${field}.titleColor`);
      applyStyle(title, "text-shadow", item.titleShadow, `${field}.titleShadow`);
      section.append(title);
    }
    if (!isBlank(item.body)) {
      const body = coloredText("p", "section-body", item.body, item.bodyColor, `${field}.bodyColor`);
      applyStyle(body, "text-shadow", item.bodyShadow, `${field}.bodyShadow`);
      section.append(body);
    }
    return section.childElementCount ? section : null;
  }

  if (item.type === "link") {
    const hasUrl = !isBlank(item.url);
    const link = element(hasUrl ? "a" : "div", "link-item");
    if (hasUrl) setLink(link, item.url, item.newTab, `${field}.url`);
    if (item.image && item.image.enabled === true && item.image.hide !== true) {
      const { useFavicon } = item.image;
      if (!isBlank(useFavicon) && typeof useFavicon !== "boolean") {
        throw new Error(`${field}.image.useFavicon은 true 또는 false여야 합니다.`);
      }
      const sources = [];
      if (useFavicon !== false && hasUrl) {
        const url = new URL(link.href);
        if (url.protocol === "http:" || url.protocol === "https:") {
          for (const extension of ["ico", "png", "jpg", "jpeg", "webp", "svg"]) {
            sources.push(new URL(`/favicon.${extension}`, url.origin).href);
          }
        }
      }
      const fallback = safeUrl(isBlank(item.image.src) ? placeholderImage : item.image.src, `${field}.image.src`, true);
      const container = element("span", "link-image");
      const image = makeImage(item.image.alt, "link-image-content");
      if (sources.length) image.referrerPolicy = "no-referrer";
      container.append(image);
      loadImage(image, container, [...sources, fallback, safeUrl(placeholderImage, "기본 이미지", true)], `${field}.image`, sources.length || 1);
      link.append(container);
    }
    const content = element("span", "link-content");
    if (!isBlank(item.title)) content.append(element("span", "link-title", item.title));
    if (!isBlank(item.description)) content.append(element("span", "link-description", item.description));
    if (content.childElementCount) link.append(content);
    else if (hasUrl) link.setAttribute("aria-label", item.url);
    if (!link.childElementCount && !hasUrl) return null;
    if (!link.childElementCount && hasUrl) link.append(element("span", "link-title", item.url));
    return link;
  }

  if (item.type === "image") {
    const image = makeImage(item.alt, "feature-image");
    const src = safeUrl(isBlank(item.src) ? placeholderImage : item.src, `${field}.src`, true);
    const figure = element("figure", "image-item");
    let container;
    if (item.action === "zoom") {
      container = element("button", "image-action");
      container.type = "button";
      container.setAttribute("aria-label", `${image.alt || "이미지"} 크게 보기`);
      container.addEventListener("click", () => showImage(image.src, image.alt));
    } else if (item.action === "link" && !isBlank(item.url)) {
      container = element("a", "image-action");
      setLink(container, item.url, item.newTab, `${field}.url`);
    } else if (item.action === "none" || isBlank(item.action) || item.action === "link") {
      container = element("div", "image-action");
    } else {
      throw new Error(`${field}.action은 zoom, link, none 중 하나여야 합니다.`);
    }
    container.append(image);
    loadImage(image, container, [src, safeUrl(placeholderImage, "기본 이미지", true)], `${field}.src`);
    figure.append(container);
    if (!isBlank(item.label)) figure.append(element("figcaption", "image-caption", item.label));
    return figure;
  }
  throw new Error(`${field}.type은 text, link, image 중 하나여야 합니다.`);
}

function render(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("페이지 설정이 올바르지 않습니다.");
  const site = isBlank(data.site) ? {} : data.site;
  const profile = isBlank(data.profile) ? {} : data.profile;
  const items = isBlank(data.items) ? [] : data.items;
  if (typeof site !== "object" || Array.isArray(site) || typeof profile !== "object" || Array.isArray(profile) || !Array.isArray(items)) {
    throw new Error("site, profile 또는 items 설정이 올바르지 않습니다.");
  }
  document.title = isBlank(site.title) ? "" : site.title;
  applyBackground(document.querySelector("#page-background"), site.background, "site.background");

  const shell = element("div", "shell");
  if (profile.hide !== true) {
    const card = element("header", "profile-card");
    applyBackground(card, profile.background, "profile.background");
    const portrait = element("button", "portrait-button");
    portrait.type = "button";
    portrait.setAttribute("aria-label", "프로필 이미지 크게 보기");
    const portraitImage = makeImage(profile.imageAlt, "portrait");
    portrait.append(portraitImage);
    const portraitSrc = safeUrl(isBlank(profile.image) ? placeholderImage : profile.image, "profile.image", true);
    loadImage(portraitImage, portrait, [portraitSrc, safeUrl(placeholderImage, "기본 이미지", true)], "profile.image");
    portrait.addEventListener("click", () => showImage(portraitImage.src, portraitImage.alt));
    card.append(portrait);
    if (!isBlank(profile.name)) card.append(coloredText("h1", "profile-name", profile.name, profile.nameColor, "profile.nameColor"));
    if (!isBlank(profile.handle)) card.append(coloredText("p", "profile-handle", profile.handle, profile.handleColor, "profile.handleColor"));
    if (!isBlank(profile.description)) card.append(coloredText("p", "profile-description", profile.description, profile.descriptionColor, "profile.descriptionColor"));
    shell.append(card);
  }
  const list = element("div", "items");
  items.forEach((item, index) => {
    const node = renderItem(item, index);
    if (node) list.append(node);
  });
  shell.append(list);
  app.replaceChildren(shell);
  app.removeAttribute("aria-busy");
}

lightbox.querySelector(".lightbox-close").addEventListener("click", () => lightbox.close());
lightbox.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    event.preventDefault();
    lightbox.close();
  }
});
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) lightbox.close();
});

fetch("data.json")
  .then((response) => {
    if (!response.ok) throw new Error(`data.json을 불러오지 못했습니다. (HTTP ${response.status})`);
    return response.json();
  })
  .then(render)
  .catch((error) => {
    console.error(error);
    app.replaceChildren(element("p", "error", `페이지를 불러오지 못했습니다: ${error.message}`));
    app.removeAttribute("aria-busy");
  });
