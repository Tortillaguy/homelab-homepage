// GitHub Pages demo only: links point at a private homelab, so show a note instead of following them.
(() => {
  let t;
  const toast = (msg) => {
    let el = document.getElementById("demo-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "demo-toast";
      el.style.cssText = "position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:9999;" +
        "padding:10px 16px;border:1px solid #58bef8;background:rgba(20,24,80,.92);color:#d3daf4;" +
        "font:13px 'Share Tech Mono',monospace;box-shadow:0 0 18px rgba(88,190,248,.45);transition:opacity .3s";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.style.opacity = "1";
    clearTimeout(t);
    t = setTimeout(() => (el.style.opacity = "0"), 2200);
  };
  addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("a[href]");
    if (!a) return;
    e.preventDefault();
    e.stopPropagation();
    const name = a.closest("li.service")?.dataset.name || a.textContent.trim().replace(/\s*▸$/, "");
    toast(`Demo: ${name || "this link"} lives on my homelab`);
  }, true);

  // keep the frozen clock ticking
  const fmt = new Intl.DateTimeFormat(undefined, { dateStyle: "long", timeStyle: "short" });
  const tick = () => {
    const el = document.querySelector(".information-widget-datetime span");
    if (el) el.textContent = fmt.format(new Date());
  };
  addEventListener("DOMContentLoaded", tick);
  setInterval(tick, 15000);
})();
