import { describe, expect, it } from "vitest";
import {
  EMPTY_ORDER,
  orderReducer,
  type OrderAction,
  type OrderState,
} from "@/features/order/order";
import { screenCode } from "@/features/real/screen-codes";

const empty: Pick<OrderState, "cart" | "draft"> = { cart: [], draft: null };
const burger = (side: "fries" | null) => ({
  ...EMPTY_ORDER,
  draft: {
    type: "burger" as const,
    menuId: "bulgogi" as const,
    set: true,
    side,
    drink: null,
    quantity: 1,
  },
});

describe("AI 연결 화면 코드", () => {
  it("공통 화면은 백엔드 목록의 코드로 바꾼다", () => {
    expect(screenCode("cafe", "dine", empty)).toBe("SELECT_ORDER_TYPE");
    expect(screenCode("cafe", "menu", empty)).toBe("SELECT_MENU");
    expect(screenCode("cafe", "freeOptions", empty)).toBe("SELECT_OPTION");
    expect(screenCode("cafe", "cart", empty)).toBe("CART");
    expect(screenCode("cafe", "membership", empty)).toBe("MEMBERSHIP");
    expect(screenCode("cafe", "paymentMethod", empty)).toBe("SELECT_PAYMENT");
  });

  it("결제 진행은 결제 수단별 코드를 쓴다 (단계 코드 PAYMENT는 쓰지 않는다)", () => {
    expect(screenCode("cafe", "payCard", empty)).toBe("PAY_CARD");
    expect(screenCode("cafe", "payMobile", empty)).toBe("PAY_MOBILE");
    expect(screenCode("fastfood", "payGiftCard", empty)).toBe("PAY_BARCODE");
  });

  it("패스트푸드는 사이드/음료·주문 확인을 나눈다", () => {
    expect(screenCode("fastfood", "setChoice", empty)).toBe("SELECT_MEAL_TYPE");
    expect(screenCode("fastfood", "setCompose", burger(null))).toBe("SELECT_SIDE");
    expect(screenCode("fastfood", "setCompose", burger("fries"))).toBe("SELECT_DRINK");
    expect(screenCode("fastfood", "burgerConfirm", empty)).toBe("SELECT_QUANTITY");
    expect(screenCode("fastfood", "orderReview", empty)).toBe("ORDER_REVIEW");
  });
});

const draftOf = (actions: OrderAction[]) =>
  actions.reduce(orderReducer, { ...EMPTY_ORDER, sizeMenu: "real" as const });

describe("분류 탭·메뉴별 화면 코드", () => {
  it("메뉴판은 보고 있는 분류 탭 코드를 보낸다 (패스트푸드는 담은 뒤 추가 메뉴 코드)", () => {
    const filled = draftOf([
      { type: "selectMenu", menuId: "americano" },
      { type: "setTemperature", value: "ice" },
      { type: "addDraftToCart" },
    ]);
    expect(screenCode("cafe", "menu", empty, "new")).toBe("CAFE_MENU_NEW");
    expect(screenCode("cafe", "menu", filled, "drink")).toBe("CAFE_MENU_DRINK");
    expect(screenCode("cafe", "menu", empty, "coffee")).toBe("CAFE_MENU_COFFEE");
    expect(screenCode("fastfood", "menu", empty, "recommend")).toBe("FASTFOOD_MENU_RECOMMENDED");
    expect(screenCode("fastfood", "menu", empty, "dessert")).toBe("FASTFOOD_MENU_DESSERT");
    expect(screenCode("fastfood", "menu", filled, "dessert")).toBe("SELECT_EXTRA_MENU");
    expect(screenCode("fastfood", "menu", empty)).toBe("SELECT_MENU");
  });

  it("카페 옵션 화면은 분류별, ICE만 되는 음료와 커피 아닌 음료 무료 옵션을 나눈다", () => {
    const latte = draftOf([{ type: "selectMenu", menuId: "blackSesameLatte" }]);
    const lemonade = draftOf([{ type: "selectMenu", menuId: "lemonade" }]);
    const decaf = draftOf([{ type: "selectMenu", menuId: "decafLatte" }]);
    expect(screenCode("cafe", "options", latte)).toBe("CAFE_OPTION_NEW");
    expect(screenCode("cafe", "options", lemonade)).toBe("CAFE_OPTION_ICE_ONLY");
    expect(screenCode("cafe", "paidOptions", decaf)).toBe("CAFE_PAID_OPTION_DECAF");
    expect(screenCode("cafe", "paidOptions", lemonade)).toBe("CAFE_PAID_OPTION_DRINK");
    expect(screenCode("cafe", "freeOptions", latte)).toBe("CAFE_FREE_OPTION_NONCOFFEE");
    expect(screenCode("cafe", "freeOptions", decaf)).toBe("CAFE_FREE_OPTION_COFFEE");
  });

  it("패스트푸드 단품 옵션 화면은 메뉴별 코드를 보낸다", () => {
    const at = (menuId: "wing2" | "drumstick" | "cider" | "orangeJuice" | "sundae") =>
      screenCode("fastfood", "simpleOptions", draftOf([{ type: "selectSimple", menuId }]));
    expect(at("wing2")).toBe("FASTFOOD_OPTION_FIRE_WING");
    expect(at("drumstick")).toBe("FASTFOOD_OPTION_CHICKEN_LEG");
    expect(at("cider")).toBe("FASTFOOD_OPTION_DRINK");
    expect(at("orangeJuice")).toBe("FASTFOOD_OPTION_ORANGE_JUICE");
    expect(at("sundae")).toBe("FASTFOOD_OPTION_DESSERT");
  });
});
