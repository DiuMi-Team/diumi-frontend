import menusData from "./menus.json";

/**
 * 카페 키오스크 메뉴판. 연습모드와 실전모드가 함께 쓴다.
 * 메뉴는 menus.json에 데이터로 둔다(분류·이름·가격·그림·표시·온도·옵션). 내용 검증은 catalog.test.ts가 한다.
 * 연습모드는 커피 분류만 쓴다.
 */

export type CafeMenuId =
  /* 커피 (연습·실전) */
  | "americano"
  | "latte"
  | "coldbrew"
  | "mocha"
  /* 신메뉴 */
  | "blackSesameLatte"
  | "vanillaColdbrew"
  | "strawberryLatte"
  | "matchaCreamLatte"
  /* 디카페인 */
  | "decafAmericano"
  | "decafLatte"
  | "decafColdbrew"
  | "decafMocha"
  /* 음료 */
  | "lemonade"
  | "greenTeaLatte"
  | "chocoLatte"
  | "yujaTea";
export type Temperature = "hot" | "ice";
export type CupSize = "regular" | "large" | "extra";

export type CafeCategoryId = "new" | "coffee" | "decaf" | "drink";
/** 메뉴 카드 왼쪽 위 표시. NEW, 디카페인, ICE 전용 */
export type CafeBadge = "new" | "decaf" | "iceOnly";
/** 메뉴 그림 이름. 디카페인은 같은 커피 그림을 쓴다 */
export type CafeMenuIcon =
  | "americano"
  | "latte"
  | "coldbrew"
  | "mocha"
  | "blackSesameLatte"
  | "vanillaColdbrew"
  | "strawberryLatte"
  | "matchaCreamLatte"
  | "lemonade"
  | "greenTeaLatte"
  | "chocoLatte"
  | "yujaTea";

export type CafeMenu = {
  id: CafeMenuId;
  category: CafeCategoryId;
  /** 장바구니·옵션 제목에 쓰는 전체 이름. 예: "디카페인 아메리카노" */
  name: string;
  /** 메뉴 카드에 쓰는 짧은 이름. 없으면 name. 예: 디카페인 카드는 "아메리카노" */
  cardName?: string;
  price: number;
  icon: CafeMenuIcon;
  badge?: CafeBadge;
  /** 고를 수 있는 온도. 하나뿐이면 미리 골라 둔다 (레몬에이드는 ICE만) */
  tempOptions: readonly Temperature[];
  /** 유료 옵션 화면에 보여 줄 옵션 (순서대로) */
  paidOptions: readonly PaidOptionId[];
  /** 무료 옵션 화면에 보여 줄 옵션 (순서대로) */
  freeOptions: readonly FreeOptionKey[];
};

/* JSON은 글자 그대로의 타입을 잃으므로 여기서 메뉴 타입으로 맞춘다 */
export const CAFE_MENUS: readonly CafeMenu[] = menusData as CafeMenu[];

export const CAFE_MENU_CATEGORIES: readonly { id: CafeCategoryId; label: string }[] = [
  { id: "new", label: "신메뉴" },
  { id: "coffee", label: "커피" },
  { id: "decaf", label: "디카페인" },
  { id: "drink", label: "음료" },
];

export const CAFE_CATEGORIES = CAFE_MENU_CATEGORIES.map((category) => category.label);
/** 실전 메뉴판이 처음 열릴 때 선택된 분류 (사용자 결정: 신메뉴부터 보여 준다) */
export const DEFAULT_CAFE_CATEGORY: CafeCategoryId = "new";
/** 연습 메뉴판은 커피 분류만 열려 있어 커피가 선택돼 있다 */
export const DEFAULT_CATEGORY = "커피";

export function cafeMenusIn(category: CafeCategoryId): readonly CafeMenu[] {
  return CAFE_MENUS.filter((menu) => menu.category === category);
}

/**
 * 사이즈 메뉴. 연습 키오스크는 Regular(기본)·Large(+500원),
 * 실전 키오스크는 Large(기본)·Extra(+700원)라 키오스크마다 고를 수 있는 사이즈와 추가 금액이 다르다.
 * 첫 번째가 기본 사이즈다.
 */
export type SizeMenuId = "practice" | "real";
export type SizeOption = { id: CupSize; extra: number };

export const SIZE_MENUS: Record<SizeMenuId, readonly SizeOption[]> = {
  practice: [
    { id: "regular", extra: 0 },
    { id: "large", extra: 500 },
  ],
  real: [
    { id: "large", extra: 0 },
    { id: "extra", extra: 700 },
  ],
};

export function getSizeOption(menu: SizeMenuId, size: CupSize): SizeOption {
  const option = SIZE_MENUS[menu].find((item) => item.id === size);
  if (!option) throw new Error(`${menu} 키오스크에는 없는 사이즈예요: ${size}`);
  return option;
}

export const TEMPERATURE_LABEL: Record<Temperature, string> = { hot: "HOT", ice: "ICE" };
export const SIZE_LABEL: Record<CupSize, string> = {
  regular: "Regular",
  large: "Large",
  extra: "Extra",
};

export function getCafeMenu(id: CafeMenuId): CafeMenu {
  const menu = CAFE_MENUS.find((item) => item.id === id);
  if (!menu) throw new Error(`없는 메뉴예요: ${id}`);
  return menu;
}

export type PaidOptionId =
  | "blackSesame"
  | "shot"
  | "decafShot"
  | "vanilla"
  | "hazelnut"
  | "whip"
  | "lemon"
  | "honey"
  | "sparkling";

export type PaidOption = {
  id: PaidOptionId;
  name: string;
  /** 장바구니 요약처럼 좁은 곳에 쓰는 이름 */
  shortName: string;
  price: number;
  /** count: − 숫자 ＋로 개수를 고른다. toggle: 넣거나 빼기만 한다 (휘핑크림, 탄산 강하게) */
  kind: "count" | "toggle";
};

/** 유료 옵션. 잔마다 붙는 가격이다. 화면·장바구니는 이 순서로 보여 준다 */
export const PAID_OPTIONS: readonly PaidOption[] = [
  { id: "blackSesame", name: "흑임자 토핑 추가", shortName: "흑임자", price: 500, kind: "count" },
  { id: "shot", name: "샷 추가", shortName: "샷", price: 500, kind: "count" },
  { id: "decafShot", name: "디카페인 샷 추가", shortName: "디카페인 샷", price: 500, kind: "count" },
  { id: "vanilla", name: "바닐라 시럽", shortName: "바닐라", price: 500, kind: "count" },
  { id: "hazelnut", name: "헤이즐넛 시럽", shortName: "헤이즐넛", price: 500, kind: "count" },
  { id: "whip", name: "휘핑크림", shortName: "휘핑", price: 500, kind: "toggle" },
  { id: "lemon", name: "레몬 슬라이스 추가", shortName: "레몬", price: 500, kind: "count" },
  { id: "honey", name: "꿀 추가", shortName: "꿀", price: 500, kind: "count" },
  { id: "sparkling", name: "탄산 강하게", shortName: "탄산 강하게", price: 0, kind: "toggle" },
];

export function getPaidOption(id: PaidOptionId): PaidOption {
  const option = PAID_OPTIONS.find((item) => item.id === id);
  if (!option) throw new Error(`없는 유료 옵션이에요: ${id}`);
  return option;
}

/** 무료 옵션 (실전 키오스크). 고르지 않으면 기본값으로 만든다 */
export type FreeOptionKey = "ice" | "strength" | "sweetness" | "straw";

export type FreeOptionChoice = {
  id: string;
  name: string;
  /** 이름 옆 작은 설명. 예: "물 추가" */
  note?: string;
  /** 장바구니에 보여 줄 짧은 설명. 기본값이면 없다 */
  summary?: string;
};

export type FreeOptionGroup = {
  key: FreeOptionKey;
  label: string;
  defaultId: string;
  choices: readonly FreeOptionChoice[];
};

export const FREE_OPTIONS: readonly FreeOptionGroup[] = [
  {
    key: "ice",
    label: "얼음 양",
    defaultId: "normal",
    choices: [
      { id: "less", name: "적게", summary: "얼음 적게" },
      { id: "normal", name: "보통" },
      { id: "more", name: "많이", summary: "얼음 많이" },
    ],
  },
  {
    key: "strength",
    label: "커피 농도",
    defaultId: "normal",
    choices: [
      { id: "light", name: "연하게", note: "물 추가", summary: "연하게" },
      { id: "normal", name: "기본" },
    ],
  },
  /* 커피가 아닌 음료는 커피 농도 대신 단맛을 고른다 */
  {
    key: "sweetness",
    label: "단맛",
    defaultId: "normal",
    choices: [
      { id: "less", name: "덜 달게", summary: "덜 달게" },
      { id: "normal", name: "기본" },
    ],
  },
  {
    key: "straw",
    label: "빨대",
    defaultId: "take",
    choices: [
      { id: "none", name: "받지 않기", summary: "빨대 없음" },
      { id: "take", name: "받기" },
    ],
  },
];

export function getFreeOptionChoice(key: FreeOptionKey, id: string): FreeOptionChoice {
  const choice = FREE_OPTIONS.find((group) => group.key === key)?.choices.find(
    (item) => item.id === id,
  );
  if (!choice) throw new Error(`없는 무료 옵션이에요: ${key}=${id}`);
  return choice;
}
