// 앱에서 손가락으로 넘기던 가로 목록을 PC에서는 마우스로 끌어서 넘길 수 있게 한다.
// 터치 기기는 브라우저 기본 스크롤을 그대로 쓴다.
const DRAG_THRESHOLD = 5;

const findHorizontalScroller = (target: EventTarget | null) => {
  for (
    let element = target instanceof Element ? target : null;
    element;
    element = element.parentElement
  ) {
    if (
      element.scrollWidth > element.clientWidth &&
      /auto|scroll/.test(getComputedStyle(element).overflowX)
    )
      return element as HTMLElement;
  }
  return null;
};

document.addEventListener("pointerdown", (down) => {
  if (down.pointerType !== "mouse" || down.button !== 0) return;
  const scroller = findHorizontalScroller(down.target);
  if (!scroller) return;

  const startLeft = scroller.scrollLeft;
  const listeners = new AbortController();
  const { signal } = listeners;
  let isDragging = false;

  const handleMove = (move: PointerEvent) => {
    const distance = move.clientX - down.clientX;
    if (!isDragging && Math.abs(distance) < DRAG_THRESHOLD) return;
    isDragging = true;
    // 한 장씩 넘기는 목록은 끄는 동안 자동 맞춤을 잠시 끈다.
    scroller.style.scrollSnapType = "none";
    scroller.scrollLeft = startLeft - distance;
  };

  const handleEnd = () => {
    listeners.abort();
    scroller.style.scrollSnapType = "";
    if (!isDragging) return;

    // 끌고 난 뒤 손을 뗀 자리의 항목이 눌리지 않게 한다.
    const blockClick = (click: MouseEvent) => {
      click.stopPropagation();
      click.preventDefault();
    };
    window.addEventListener("click", blockClick, { capture: true, once: true });
    setTimeout(() => window.removeEventListener("click", blockClick, true));
  };

  window.addEventListener("pointermove", handleMove, { signal });
  window.addEventListener("pointerup", handleEnd, { signal });
  window.addEventListener("pointercancel", handleEnd, { signal });
  document.addEventListener("selectstart", (e) => e.preventDefault(), {
    signal,
  });
});
