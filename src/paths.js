const base = import.meta.env.BASE_URL.replace(/\/$/, "");

export function siteUrl(path) {
  return path.startsWith("/") ? base + path : path;
}

export function currentPath() {
  const path = location.pathname.replace(/\/+$/, "");
  return (path === base ? "/" : path.slice(base.length)) || "/";
}
