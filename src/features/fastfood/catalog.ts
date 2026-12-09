import menusData from "./menus.json";

/** 패스트푸드 키오스크 메뉴판. 연습모드와 실전모드가 함께 쓴다. */

export type BurgerId = "bulgogi" | "cheese" | "chicken" | "spicy" | "shrimp";

export type Burger = {
  id: BurgerId;
  name: string;
  /** 단품 가격 */
  price: number;
  /** 세트(버거 + 감자튀김 + 콜라) 가격 */
  setPrice: number;
};

/** 세트는 단품보다 2,400원 비싸다 (불고기버거 4,800원 → 세트 7,200원) */
const SET_EXTRA_PRICE = 2400;

export const BURGERS: readonly Burger[] = [
  { id: "bulgogi", name: "불고기버거", price: 4800, setPrice: 4800 + SET_EXTRA_PRICE },
  { id: "cheese", name: "치즈버거", price: 5300, setPrice: 5300 + SET_EXTRA_PRICE },
  { id: "chicken", name: "치킨버거", price: 5500, setPrice: 5500 + SET_EXTRA_PRICE },
  { id: "spicy", name: "매운버거", price: 5800, setPrice: 5800 + SET_EXTRA_PRICE },
  { id: "shrimp", name: "새우버거", price: 4800, setPrice: 4800 + SET_EXTRA_PRICE },
];

/** 연습 키오스크가 쓰는 버거 (처음 네 가지) */
export const PRACTICE_BURGERS: readonly Burger[] = BURGERS.slice(0, 4);

export const BURGER_CATEGORIES = ["추천", "버거", "사이드", "음료", "디저트"] as const;
/** 메뉴판이 처음 열릴 때 선택된 분류 */
export const DEFAULT_BURGER_CATEGORY = "버거";

/*
 * 실전 키오스크 메뉴판 (RBM02, FC01~FC05).
 * 왼쪽 세로 분류를 누르면 오른쪽 카드 목록이 바뀐다. 추천·버거는 버거(세트/단품을 고른다),
 * 치킨·사이드·음료·디저트는 단품 메뉴(menus.json)다.
 */

export type FastfoodCategoryId = "recommend" | "burger" | "chicken" | "side" | "drink" | "dessert";

export const FASTFOOD_CATEGORIES: readonly { id: FastfoodCategoryId; label: string }[] = [
  { id: "recommend", label: "추천" },
  { id: "burger", label: "버거" },
  { id: "chicken", label: "치킨" },
  { id: "side", label: "사이드" },
  { id: "drink", label: "음료" },
  { id: "dessert", label: "디저트" },
];

export const DEFAULT_FASTFOOD_CATEGORY: FastfoodCategoryId = "recommend";

/** 추천·버거 분류에 보이는 버거 (순서대로) */
export const BURGER_BOARDS: Record<"recommend" | "burger", readonly BurgerId[]> = {
  recommend: ["bulgogi", "cheese", "chicken", "spicy"],
  burger: ["bulgogi", "shrimp", "chicken", "cheese"],
};

export type FastfoodMenuId =
  | "wing2"
  | "tender2"
  | "drumstick"
  | "boneless"
  | "fries"
  | "seasonedFries"
  | "cheeseStick"
  | "coleslaw"
  | "cola"
  | "zeroCola"
  | "cider"
  | "orangeJuice"
  | "softCone"
  | "sundae"
  | "cookieSundae"
  | "chocoSundae";

/**
 * 옵션 타일 그림. menu: 메뉴 그림 그대로, sauce*: 소스 컵, shaker*: 양념 통.
 * 없으면 글자만 (순살치킨 소스처럼 3열로 놓는 타일)
 */
export type MenuOptionIcon =
  | "menu"
  | "sauceOrange"
  | "sauceCream"
  | "shakerMint"
  | "shakerOrange"
  | "shakerDark";

export type MenuOptionChoice = {
  id: string;
  /** 타일·요약에 쓰는 이름. 예: "2조각", "R", "스위트앤사워" */
  name: string;
  /** 메뉴 기본 가격에 더하는 금액 */
  price: number;
  /** 타일 이름 아래 글자. 없으면 이 선택의 전체 금액 (예: "5,700원"). 예: "기본", "+200원" */
  note?: string;
  icon?: MenuOptionIcon;
};

/** 옵션 묶음 (FO04~FO13). 필수 묶음은 첫 번째 선택지가 미리 골라져 있다 */
export type MenuOptionGroup = {
  id: string;
  title: string;
  required: boolean;
  choices: readonly MenuOptionChoice[];
};

/** 세트 없이 하나씩 담는 메뉴 (치킨·사이드·음료·디저트). 메뉴별 옵션 페이지에서 옵션·수량을 고른다 */
export type FastfoodMenu = {
  id: FastfoodMenuId;
  category: Exclude<FastfoodCategoryId, "recommend" | "burger">;
  /** 카드 폭이 좁아 짧게 쓴다 (긴 이름은 카드에서 두 줄) */
  name: string;
  /** 가장 싼 구성의 가격 */
  price: number;
  /** 그림 이름. 지금은 id와 같다 */
  icon: FastfoodMenuId;
  /** 수량 단위 (개·조각·팩) */
  unit: string;
  /** 없으면 옵션 페이지에 수량만 보여 준다 */
  options: readonly MenuOptionGroup[];
};

/* JSON은 글자 그대로의 타입을 잃으므로 여기서 메뉴 타입으로 맞춘다. 내용 검증은 catalog.test.ts가 한다 */
export const FASTFOOD_MENUS: readonly FastfoodMenu[] = menusData as FastfoodMenu[];

export function getFastfoodMenu(id: FastfoodMenuId): FastfoodMenu {
  const menu = FASTFOOD_MENUS.find((item) => item.id === id);
  if (!menu) throw new Error(`없는 메뉴예요: ${id}`);
  return menu;
}

/** 처음 고른 옵션: 필수 묶음마다 첫 번째 선택지 */
export function defaultMenuOptions(menu: FastfoodMenu): Record<string, string> {
  return Object.fromEntries(
    menu.options.filter((group) => group.required).map((group) => [group.id, group.choices[0].id]),
  );
}

/** 고른 옵션을 묶음 순서대로 [묶음, 선택지]로 돌려준다. 없는 옵션이면 오류 */
export function chosenMenuOptions(menu: FastfoodMenu, options: Readonly<Record<string, string>>) {
  return menu.options.flatMap((group) => {
    const id = options[group.id];
    if (id === undefined) return [];
    const choice = group.choices.find((item) => item.id === id);
    if (!choice) throw new Error(`${menu.name}에 없는 옵션이에요: ${group.id}=${id}`);
    return [[group, choice] as const];
  });
}

/** 옵션 가격 중 0보다 큰 게 있으면 메뉴 카드 가격 뒤에 "부터"를 붙인다 */
export function hasPricedOptions(menu: FastfoodMenu): boolean {
  return menu.options.some((group) => group.choices.some((choice) => choice.price > 0));
}

export function fastfoodMenusIn(category: FastfoodCategoryId): readonly FastfoodMenu[] {
  return FASTFOOD_MENUS.filter((menu) => menu.category === category);
}

export const FASTFOOD_CATEGORY_LABEL = Object.fromEntries(
  FASTFOOD_CATEGORIES.map(({ id, label }) => [id, label]),
) as Record<FastfoodCategoryId, string>;

/** 세트 구성 설명 */
export const SET_CONTENTS = "버거 + 감자튀김 + 콜라";
export const SINGLE_CONTENTS = "버거만";

export function getBurger(id: BurgerId): Burger {
  const burger = BURGERS.find((item) => item.id === id);
  if (!burger) throw new Error(`없는 버거예요: ${id}`);
  return burger;
}

export type SideId = "fries" | "salad" | "nuggets";
export type SetDrinkId = "cola" | "zero" | "orange";

/** 세트에서 고르는 사이드·음료. extra는 기본(감자튀김·콜라) 대신 고를 때 붙는 금액이다 */
export type SetChoice<Id extends string> = { id: Id; name: string; extra: number };

export const SIDES: readonly SetChoice<SideId>[] = [
  { id: "fries", name: "감자튀김", extra: 0 },
  { id: "salad", name: "샐러드", extra: 500 },
  { id: "nuggets", name: "치킨너겟", extra: 800 },
];

export const SET_DRINKS: readonly SetChoice<SetDrinkId>[] = [
  { id: "cola", name: "콜라", extra: 0 },
  { id: "zero", name: "제로콜라", extra: 0 },
  { id: "orange", name: "오렌지", extra: 500 },
];

/** 추가 금액이 없는 기본 구성. 화면에 "기본"으로 표시한다 */
export const DEFAULT_SIDE: SideId = "fries";
export const DEFAULT_SET_DRINK: SetDrinkId = "cola";

export function getSide(id: SideId) {
  const side = SIDES.find((item) => item.id === id);
  if (!side) throw new Error(`없는 사이드예요: ${id}`);
  return side;
}

export function getSetDrink(id: SetDrinkId) {
  const drink = SET_DRINKS.find((item) => item.id === id);
  if (!drink) throw new Error(`없는 음료예요: ${id}`);
  return drink;
}
