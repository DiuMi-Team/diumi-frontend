import { getCafeMenu, type CafeCategoryId } from "@/features/cafe/catalog";
import type { FastfoodCategoryId, FastfoodMenuId } from "@/features/fastfood/catalog";
import type { OrderState } from "@/features/order/order";
import type { PracticeService } from "@/features/practice/types";
import type { RealScreen } from "@/features/real/flow";

/**
 * AI 음성 연결(API 8)에 보내는 화면 코드. 백엔드가 이 코드로 화면에 맞는 안내 규칙을 고른다.
 * 백엔드가 정한 목록만 받는다(대문자, 목록 밖이면 400). 단계 코드(PAYMENT 등)를 그대로 보내면 안 된다.
 *
 * 공통: MISSION_BRIEFING, SELECT_ORDER_TYPE, SELECT_OPTION, CART, MEMBERSHIP, ORDER_REVIEW,
 *       SELECT_PAYMENT, PAY_CARD, PAY_MOBILE, PAY_BARCODE, ORDER_COMPLETE, COMMON
 * 패스트푸드 버거: SELECT_MEAL_TYPE, SELECT_SIDE, SELECT_DRINK, SELECT_QUANTITY
 * 메뉴판은 분류 탭별(CAFE_MENU_*, FASTFOOD_MENU_*), 옵션 화면은 분류·메뉴별(CAFE_*OPTION_*, FASTFOOD_OPTION_*).
 * 카페는 메뉴를 담은 뒤 다시 온 메뉴판(CN05·CB05)도 탭 코드, 패스트푸드는 SELECT_EXTRA_MENU (연동 코드표).
 */
export type ScreenCode = string;

const CAFE_TAB: Record<CafeCategoryId, string> = {
  coffee: "COFFEE",
  new: "NEW",
  decaf: "DECAF",
  drink: "DRINK",
};

const FASTFOOD_MENU_SCREEN: Record<FastfoodCategoryId, string> = {
  recommend: "FASTFOOD_MENU_RECOMMENDED",
  burger: "FASTFOOD_MENU_BURGER",
  chicken: "FASTFOOD_MENU_CHICKEN",
  side: "FASTFOOD_MENU_SIDE",
  drink: "FASTFOOD_MENU_DRINK",
  dessert: "FASTFOOD_MENU_DESSERT",
};

/** 패스트푸드 단품 옵션 화면 (FO04~FO13). 실서버에서 모두 받는 것을 확인함 */
const FASTFOOD_OPTION_SCREEN: Record<FastfoodMenuId, string> = {
  wing2: "FASTFOOD_OPTION_FIRE_WING",
  tender2: "FASTFOOD_OPTION_CHICKEN_FILLET",
  drumstick: "FASTFOOD_OPTION_CHICKEN_LEG",
  boneless: "FASTFOOD_OPTION_BONELESS_CHICKEN",
  fries: "FASTFOOD_OPTION_FRIES",
  seasonedFries: "FASTFOOD_OPTION_SEASONED_FRIES",
  cheeseStick: "FASTFOOD_OPTION_CHEESE_STICKS",
  coleslaw: "FASTFOOD_OPTION_COLESLAW",
  cola: "FASTFOOD_OPTION_DRINK",
  zeroCola: "FASTFOOD_OPTION_DRINK",
  cider: "FASTFOOD_OPTION_DRINK",
  orangeJuice: "FASTFOOD_OPTION_ORANGE_JUICE",
  softCone: "FASTFOOD_OPTION_DESSERT",
  sundae: "FASTFOOD_OPTION_DESSERT",
  cookieSundae: "FASTFOOD_OPTION_DESSERT",
  chocoSundae: "FASTFOOD_OPTION_DESSERT",
};

/** 지금 고르는 카페 음료. 없으면 null */
function cafeDraftMenu(order: Pick<OrderState, "draft">) {
  return order.draft?.type === "drink" ? getCafeMenu(order.draft.menuId) : null;
}

export function screenCode(
  service: PracticeService,
  screen: RealScreen,
  order: Pick<OrderState, "cart" | "draft">,
  /** 메뉴판에서 지금 보고 있는 분류 탭 */
  menuCategory?: CafeCategoryId | FastfoodCategoryId,
): ScreenCode {
  const drink = cafeDraftMenu(order);
  switch (screen) {
    case "intro":
      return "MISSION_BRIEFING";
    case "dine":
      return "SELECT_ORDER_TYPE";
    case "menu":
      // 패스트푸드는 담은 뒤 다시 온 메뉴판이 "추가 메뉴" 화면(SELECT_EXTRA_MENU)이다. 카페는 탭 코드 그대로
      if (service === "fastfood" && order.cart.length > 0) return "SELECT_EXTRA_MENU";
      if (!menuCategory) return "SELECT_MENU";
      return service === "cafe"
        ? `CAFE_MENU_${CAFE_TAB[menuCategory as CafeCategoryId]}`
        : FASTFOOD_MENU_SCREEN[menuCategory as FastfoodCategoryId];
    case "options":
      if (!drink) return "SELECT_OPTION";
      // ICE만 고를 수 있는 음료(레몬에이드)는 따로 안내한다
      return drink.tempOptions.length === 1 && drink.tempOptions[0] === "ice"
        ? "CAFE_OPTION_ICE_ONLY"
        : `CAFE_OPTION_${CAFE_TAB[drink.category]}`;
    case "paidOptions":
      return drink ? `CAFE_PAID_OPTION_${CAFE_TAB[drink.category]}` : "SELECT_OPTION";
    case "freeOptions":
      // 커피 농도를 고르는 음료는 커피 무료 옵션, 단맛을 고르는 음료는 커피 아닌 음료 무료 옵션
      if (!drink) return "SELECT_OPTION";
      return drink.freeOptions.includes("strength")
        ? "CAFE_FREE_OPTION_COFFEE"
        : "CAFE_FREE_OPTION_NONCOFFEE";
    case "simpleOptions":
      return order.draft?.type === "simple"
        ? FASTFOOD_OPTION_SCREEN[order.draft.menuId]
        : "SELECT_OPTION";
    case "setChoice":
      return "SELECT_MEAL_TYPE";
    case "setCompose":
      // 사이드·음료를 한 화면에서 고른다. 사이드를 골랐으면 음료 안내로 넘긴다
      return order.draft?.type === "burger" && order.draft.side ? "SELECT_DRINK" : "SELECT_SIDE";
    case "burgerConfirm":
      return "SELECT_QUANTITY";
    case "cart":
      return "CART";
    case "membership":
      return "MEMBERSHIP";
    case "orderReview":
      return "ORDER_REVIEW";
    case "paymentMethod":
      return "SELECT_PAYMENT";
    case "payCard":
      return "PAY_CARD";
    case "payMobile":
      return "PAY_MOBILE";
    case "payGiftCard":
      return "PAY_BARCODE";
    case "done":
    case "result":
      return "ORDER_COMPLETE";
  }
}
