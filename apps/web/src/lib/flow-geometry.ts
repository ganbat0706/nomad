/**
 * Нүүр хуудсыг нэвт туулах нэг тасралтгүй улаан шугамын геометр.
 *
 * Зам: "New arrivals"-ийн хажуугийн зүүн захаас доошоо → Categories-ийн дор
 * баруун тийш хөндлөн → баруун захаар footer хүртэл доошоо. Scroll хийх
 * тусам `stroke-dashoffset`-оор зурагдана.
 *
 * Цэвэр функцууд — DOM-гүй тул тусад нь уншигдана.
 */

/** Шугам дэлгэцийн энэ өндөрт хүрэхэд зурагдсан байна */
export const TIP_RATIO = 0.62;

export interface FlowInput {
  /** Хуудасны бүтэн өргөн (document.documentElement.clientWidth) */
  width: number;
  /** Хуудасны бүтэн өндөр (body.scrollHeight) */
  height: number;
  /** Дэлгэцийн өндөр */
  viewportHeight: number;
  /** Шугам эхлэх y (эхний эгнээний гарчгийн дээд тал) */
  startY: number;
  /** Хөндлөн гарах y (Categories хэсгийн доод тал) */
  crossY: number;
  /** Шугам дуусах y (хөлийн том тэмдгийн дээд тал) */
  endY: number;
}

export interface FlowPath {
  /** SVG `d` атрибут */
  d: string;
  /** Замын ойролцоо урт — `keys`-ийг хэмжээнд шилжүүлэхэд хэрэглэнэ */
  length: number;
  /** [y, тухайн y дээрх замын урт] хосууд — scroll-оос урт тооцоход */
  keys: [number, number][];
}

/** Зүүн захаас шугам хүртэлх зай */
export function gutter(width: number): number {
  if (width < 600) return 7;
  return Math.max(18, Math.min(30, (width - 1376) / 2 + 22));
}

/**
 * Замыг барина. Булангууд нь дөрвөлжин биш, R радиустай нумаар эргэнэ —
 * эс бөгөөс шугам хугарсан мэт харагдана.
 */
export function buildFlowPath(input: FlowInput): FlowPath {
  const { width, viewportHeight, startY, crossY, endY } = input;
  const left = gutter(width);
  const right = width - left;
  const radius = width < 600 ? 10 : 14;
  const quarter = (Math.PI * radius) / 2;
  // Булан дээр шугам "гүйцэж ирэх" мэдрэмж төрүүлэхийн тулд түлхүүр цэгийг
  // дэлгэцийн тал орчим урагшлуулна.
  const half = Math.min(viewportHeight * 0.45, 420);

  const keys: [number, number][] = [[startY, 0]];
  let d = `M${left} ${startY}`;
  let length = 0;

  // 1. Зүүн захаар доошоо, буланд хүрэх хүртэл
  const cornerY = crossY - radius;
  length += Math.max(0, cornerY - startY);
  d += `L${left} ${cornerY}`;
  keys.push([Math.max(startY, crossY - half / 2), length]);

  // 2. Зүүн буланг тойроод баруун тийш, баруун буланг тойрох
  d += `A${radius} ${radius} 0 0 0 ${left + radius} ${crossY}`;
  d += `L${right - radius} ${crossY}`;
  d += `A${radius} ${radius} 0 0 1 ${right} ${crossY + radius}`;
  length += quarter * 2 + (right - left) - 2 * radius;
  keys.push([crossY + half / 2, length]);

  // 3. Баруун захаар хөл хүртэл доошоо
  const tailStart = crossY + radius;
  length += Math.max(0, endY - tailStart);
  d += `L${right} ${endY}`;
  keys.push([Math.max(crossY + half / 2 + 1, endY), length]);

  return { d, length, keys };
}

/** Тухайн y дээр шугам хэр урт зурагдсан байх ёстойг шугаман интерполяцаар */
export function lengthAt(keys: [number, number][], y: number, total: number): number {
  if (keys.length === 0) return 0;
  if (y <= keys[0][0]) return 0;
  for (let i = 1; i < keys.length; i += 1) {
    const [prevY, prevLength] = keys[i - 1];
    const [nextY, nextLength] = keys[i];
    if (y <= nextY) {
      if (nextY <= prevY) return nextLength;
      return prevLength + ((nextLength - prevLength) * (y - prevY)) / (nextY - prevY);
    }
  }
  return total;
}
