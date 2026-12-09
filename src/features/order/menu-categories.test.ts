import { describe, expect, it } from "vitest";
import {
  CAFE_MENU_CATEGORIES,
  CAFE_MENUS,
  cafeMenusIn,
  FREE_OPTIONS,
  getCafeMenu,
  PAID_OPTIONS,
} from "@/features/cafe/catalog";
import {
  BURGER_BOARDS,
  FASTFOOD_CATEGORIES,
  FASTFOOD_MENUS,
  fastfoodMenusIn,
  getBurger,
} from "@/features/fastfood/catalog";
import {
  EMPTY_ORDER,
  itemDetail,
  itemName,
  itemPrice,
  itemUnit,
  orderReducer,
  paidOptionsSummary,
  type OrderAction,
} from "@/features/order/order";
import { actionForOrder, cartItems, CODE_LABELS } from "@/features/real/actions";
import { realDrinkName, realOrderSummary } from "@/features/real/labels";

/* 메뉴 카테고리 추가 (CN·CD·CB·FC 화면): 메뉴 데이터와 주문 상태 */

function run(actions: OrderAction[]) {
  return actions.reduce(orderReducer, { ...EMPTY_ORDER, sizeMenu: "real" as const });
}

describe("카페 메뉴 데이터 (menus.json)", () => {
  it("분류마다 카드 4개씩, id가 겹치지 않는다", () => {
    for (const { id } of CAFE_MENU_CATEGORIES) expect(cafeMenusIn(id)).toHaveLength(4);
    expect(new Set(CAFE_MENUS.map((menu) => menu.id)).size).toBe(CAFE_MENUS.length);
  });

  it("옵션·온도는 정해진 값만 쓴다", () => {
    const paidIds = PAID_OPTIONS.map((option) => option.id);
    const freeKeys = FREE_OPTIONS.map((group) => group.key);
    for (const menu of CAFE_MENUS) {
      expect(menu.tempOptions.length).toBeGreaterThan(0);
      for (const temp of menu.tempOptions) expect(["hot", "ice"]).toContain(temp);
      for (const id of menu.paidOptions) expect(paidIds).toContain(id);
      for (const key of menu.freeOptions) expect(freeKeys).toContain(key);
    }
  });

  it("디카페인은 카드에 기본 이름, 제목에는 전체 이름이고 일반 커피보다 500원 비싸다", () => {
    const decaf = getCafeMenu("decafLatte");
    expect(decaf.cardName).toBe("카페라떼");
    expect(decaf.name).toBe("디카페인 카페라떼");
    expect(decaf.price - getCafeMenu("latte").price).toBe(500);
    expect(decaf.paidOptions[0]).toBe("decafShot");
  });

  it("커피가 아닌 음료는 커피 농도 대신 단맛을 고른다", () => {
    expect(getCafeMenu("blackSesameLatte").freeOptions).toEqual(["ice", "sweetness", "straw"]);
    expect(getCafeMenu("lemonade").freeOptions).toEqual(["ice", "sweetness", "straw"]);
    expect(getCafeMenu("americano").freeOptions).toEqual(["ice", "strength", "straw"]);
  });

  it("신메뉴 흑임자 라떼는 흑임자 토핑이 맨 위에 있다", () => {
    expect(getCafeMenu("blackSesameLatte").paidOptions).toEqual([
      "blackSesame",
      "shot",
      "vanilla",
      "whip",
    ]);
  });
});

describe("차갑게만 되는 음료", () => {
  it("레몬에이드를 고르면 ICE가 미리 골라져 있다", () => {
    const state = run([{ type: "selectMenu", menuId: "lemonade" }]);
    expect(state.draft?.type === "drink" && state.draft.temperature).toBe("ice");
  });

  it("HOT은 고를 수 없다", () => {
    expect(() =>
      run([
        { type: "selectMenu", menuId: "lemonade" },
        { type: "setTemperature", value: "hot" },
      ]),
    ).toThrow();
  });

  it("탄산 강하게는 0원이고, 레몬 슬라이스는 개수만큼 더한다", () => {
    const state = run([
      { type: "selectMenu", menuId: "lemonade" },
      { type: "setPaidOption", option: "sparkling", count: 1 },
      { type: "setPaidOption", option: "lemon", count: 2 },
      { type: "addDraftToCart" },
    ]);
    const item = state.cart[0];
    expect(itemPrice(item)).toBe(4800 + 1000);
    expect(item.type === "drink" && paidOptionsSummary(item.paidOptions)).toBe(
      "레몬 슬라이스 추가 2, 탄산 강하게 1",
    );
    expect(item.type === "drink" && realDrinkName(item)).toBe("아이스 레몬에이드 Large");
  });
});

describe("패스트푸드 분류", () => {
  it("치킨·사이드·음료·디저트는 4개씩, 버거 분류는 새우버거를 포함한다", () => {
    for (const { id } of FASTFOOD_CATEGORIES) {
      if (id === "recommend" || id === "burger") continue;
      expect(fastfoodMenusIn(id)).toHaveLength(4);
    }
    expect(BURGER_BOARDS.burger).toContain("shrimp");
    expect(getBurger("shrimp").name).toBe("새우버거");
    expect(new Set(FASTFOOD_MENUS.map((menu) => menu.id)).size).toBe(FASTFOOD_MENUS.length);
  });

  it("옵션이 없는 메뉴는 수량만 정해 장바구니에 담는다", () => {
    const state = run([
      { type: "selectSimple", menuId: "cheeseStick" },
      { type: "setQuantity", value: 2 },
      { type: "addDraftToCart" },
      { type: "setDineOption", value: "dineIn" },
    ]);
    const item = state.cart[0];
    expect(item).toEqual({ type: "simple", menuId: "cheeseStick", options: {}, quantity: 2 });
    expect(itemName(item)).toBe("치즈스틱");
    expect(itemDetail(item)).toBe("사이드");
    expect(itemPrice(item)).toBe(5800);
    expect(realOrderSummary(state)).toBe("치즈스틱 2개 · 매장");
  });

  it("필수 옵션은 첫 번째가 미리 골라져 있고, 고른 옵션 금액을 더한다 (FO05 휠레)", () => {
    const start = run([{ type: "selectSimple", menuId: "tender2" }]);
    expect(start.draft?.type === "simple" && start.draft.options).toEqual({
      pieces: "2",
      sauce: "sweetSour",
    });
    expect(itemPrice(start.draft!)).toBe(3300);

    const state = run([
      { type: "selectSimple", menuId: "tender2" },
      { type: "setSimpleOption", group: "pieces", choice: "4" },
      { type: "setSimpleOption", group: "sauce", choice: "honeyMustard" },
      { type: "addDraftToCart" },
    ]);
    const item = state.cart[0];
    expect(itemPrice(item)).toBe(5500);
    expect(itemDetail(item)).toBe("4조각 · 허니머스타드");
    expect(realOrderSummary(state)).toBe("휠레 · 4조각 · 허니머스타드");
  });

  it("순살치킨은 팩, 다리는 조각 단위이고 없는 옵션은 고를 수 없다", () => {
    const boneless = run([
      { type: "selectSimple", menuId: "boneless" },
      { type: "setSimpleOption", group: "size", choice: "L" },
      { type: "setQuantity", value: 2 },
    ]).draft!;
    expect(itemUnit(boneless)).toBe("팩");
    expect(itemPrice(boneless)).toBe(18600 * 2);
    expect(itemUnit(run([{ type: "selectSimple", menuId: "drumstick" }]).draft!)).toBe("조각");
    expect(() =>
      run([
        { type: "selectSimple", menuId: "cola" },
        { type: "setSimpleOption", group: "size", choice: "XL" },
      ]),
    ).toThrow();
  });

  it("단품 메뉴는 백엔드에 메뉴 코드와 분류로 보낸다 (세트 필드 없음)", () => {
    expect(actionForOrder({ type: "selectSimple", menuId: "cola" }, EMPTY_ORDER)).toEqual({
      actionType: "SELECT",
      targetCode: "MENU_COLA",
    });
    expect(
      cartItems("fastfood", [{ type: "simple", menuId: "softCone", options: {}, quantity: 1 }]),
    ).toEqual([
      { menu: "MENU_SOFT_CONE", category: "DESSERT", quantity: 1 },
    ]);
    expect(CODE_LABELS.MENU_SHRIMP_BURGER).toBe("새우버거");
    expect(CODE_LABELS.MENU_DECAF_AMERICANO).toBe("디카페인 아메리카노");
    expect(CODE_LABELS.SAUCE_YANGNYEOM).toBe("양념치킨");
    expect(CODE_LABELS.SHOT_ADD).toBe("샷 추가");
  });
});
