function initInteractiveGrid(gridId, itemClass) {
  const grid = document.getElementById(gridId);
  if (!grid) return;
  const items = Array.from(grid.querySelectorAll(itemClass));
  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in");
        obs.unobserve(entry.target);
      });
    },
    { threshold: 0.2 }
  );

  items.forEach((item, index) => {
    item.style.transitionDelay = `${index * 50}ms`;
    observer.observe(item);

    item.addEventListener("toggle", () => {
      if (!item.open) return;
      items.forEach((other) => {
        if (other !== item) other.open = false;
      });
    });
  });
}

initInteractiveGrid("benefitGrid", ".benefit-card");
initInteractiveGrid("challengeGrid", ".challenge-card");
initInteractiveGrid("approachGrid", ".approach-node");
