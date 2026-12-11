/**
 * Scroll-ын гэрлийн шугамын геометр — цэвэр функцууд, DOM-гүй.
 *
 * Санаа: шугам доороос дэлгэцэнд орж ирэхэд зүүнээс баруун тийш зурагдана,
 * дээш гарах тусам налуу нь багасна (−3° → −0.5°, баруун тал нь өндөр).
 */

/** Шугам бүрэн зурагдах хүртэлх замын урт — дэлгэцийн өндрийн хувиар */
const DRAW_SPAN = 0.42;
/** Зурж эхлэх цэг: шугам дэлгэцийн доод ирмэгээс арай дээр гармагц */
const DRAW_START = 1.02;
const MAX_TILT = 2.4;
const MIN_TILT = 0.5;
/** Босоо шугам дэлгэцийн энэ өндөрт хүрэхэд бүрэн зурагдсан байна */
export const VERTICAL_LINE_RATIO = 0.62;

export function clamp01(value: number): number {
  if (value < 0) return 0;
  if (value > 1) return 1;
  return value;
}

export interface BeamState {
  /** Градус — сөрөг утга баруун талыг өргөнө */
  rotate: number;
  /** 0–1: зурагдсан хэсгийн хувь */
  progress: number;
}

/**
 * Нэг хэвтээ цацрагийн төлөв.
 * `still` (хөдөлгөөн багасгах) эсвэл хуудасны төгсгөлд шугам бүтэн, налуугүй.
 */
export function beamState(
  top: number,
  scrollY: number,
  viewportHeight: number,
  still: boolean,
): BeamState {
  if (still) return { rotate: -1, progress: 1 };
  const relative = (top - scrollY) / viewportHeight;
  return {
    rotate: -(MIN_TILT + MAX_TILT * clamp01(relative)),
    progress: clamp01((DRAW_START - relative) / DRAW_SPAN),
  };
}

/** Босоо шугамын зурагдсан хувь — доош гүйлгэх тусам уртасна */
export function verticalProgress(
  top: number,
  height: number,
  scrollY: number,
  viewportHeight: number,
  still: boolean,
): number {
  if (still || height <= 0) return 1;
  return clamp01((scrollY + viewportHeight * VERTICAL_LINE_RATIO - top) / height);
}

/** Зүүн захаас шугам хүртэлх зай — өргөн дэлгэцэнд контентын ирмэгтэй ойртоно */
export function gutter(viewportWidth: number): number {
  if (viewportWidth < 600) return 7;
  return Math.max(18, Math.min(30, (viewportWidth - 1376) / 2 + 22));
}
