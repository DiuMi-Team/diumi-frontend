import {
  FREE_OPTIONS,
  getCafeMenu,
  PAID_OPTIONS,
  SIZE_LABEL,
  TEMPERATURE_LABEL,
  type CafeCategoryId,
  type CafeMenuId,
  type CupSize,
  type FreeOptionKey,
  type PaidOptionId,
  type Temperature,
} from "@/features/cafe/catalog";
import {
  getBurger,
  FASTFOOD_MENUS,
  getFastfoodMenu,
  getSetDrink,
  getSide,
  type BurgerId,
  type FastfoodCategoryId,
  type FastfoodMenuId,
  type SetDrinkId,
  type SideId,
} from "@/features/fastfood/catalog";
import type {
  CartItem,
  DineOption,
  DraftItem,
  OrderAction,
  OrderState,
  PaymentMethod,
} from "@/features/order/order";
import type { PracticeService } from "@/features/practice/types";
import type { RealScreen } from "@/features/real/flow";
import { PAYMENT_LABEL } from "@/features/real/labels";

/**
 * 화면 동작 → 백엔드 행동(action_type·target_code·action_data).
 * 백엔드는 단계마다 정해진 행동과 비교해 맞다·틀리다(is_valid)를 판정한다.
 * 코드는 대문자 그대로 보낸다. 표에 없는 메뉴·옵션(콜드브루, 매운버거, Extra 사이즈 등)은
 * 같은 규칙으로 만든 코드를 보내고, 백엔드는 미션과 다른 선택으로 판정한다.
 */

export type BackendActionType = "SELECT" | "OPTION" | "QUANTITY" | "NEXT" | "PAY" | "BACK" | "HOME";

export type BackendAction = {
  actionType: BackendActionType;
  targetCode?: string;
  actionData?: Record<string, unknown>;
};

const DINE: Record<DineOption, string> = { dineIn: "ORDER_EAT_IN", takeout: "ORDER_TAKE_OUT" };
const CAFE_MENU: Record<CafeMenuId, string> = {
  americano: "MENU_AMERICANO",
  latte: "MENU_CAFE_LATTE",
  mocha: "MENU_CAFE_MOCHA",
  coldbrew: "MENU_COLD_BREW",
  blackSesameLatte: "MENU_BLACK_SESAME_LATTE",
  vanillaColdbrew: "MENU_VANILLA_COLD_BREW",
  strawberryLatte: "MENU_STRAWBERRY_LATTE",
  matchaCreamLatte: "MENU_MATCHA_CREAM_LATTE",
  decafAmericano: "MENU_DECAF_AMERICANO",
  decafLatte: "MENU_DECAF_LATTE",
  decafColdbrew: "MENU_DECAF_COLD_BREW",
  decafMocha: "MENU_DECAF_MOCHA",
  lemonade: "MENU_LEMONADE",
  greenTeaLatte: "MENU_GREEN_TEA_LATTE",
  chocoLatte: "MENU_CHOCO_LATTE",
  yujaTea: "MENU_YUJA_TEA",
};
const TEMPERATURE: Record<Temperature, string> = { hot: "TEMP_HOT", ice: "TEMP_ICE" };
const SIZE: Record<CupSize, string> = {
  regular: "SIZE_REGULAR",
  large: "SIZE_LARGE",
  extra: "SIZE_EXTRA",
};
const BURGER: Record<BurgerId, string> = {
  bulgogi: "MENU_BULGOGI_BURGER",
  chicken: "MENU_CHICKEN_BURGER",
  cheese: "MENU_CHEESE_BURGER",
  spicy: "MENU_SPICY_BURGER",
  shrimp: "MENU_SHRIMP_BURGER",
};
/** 패스트푸드 단품 메뉴 (치킨·사이드·음료·디저트) */
const SIMPLE_MENU: Record<FastfoodMenuId, string> = {
  wing2: "MENU_WING",
  tender2: "MENU_FILLET",
  drumstick: "MENU_DRUMSTICK",
  boneless: "MENU_BONELESS",
  fries: "MENU_FRIES",
  seasonedFries: "MENU_SEASONED_FRIES",
  cheeseStick: "MENU_CHEESE_STICK",
  coleslaw: "MENU_COLESLAW",
  cola: "MENU_COLA",
  zeroCola: "MENU_ZERO_COLA",
  cider: "MENU_CIDER",
  orangeJuice: "MENU_ORANGE_JUICE",
  softCone: "MENU_SOFT_CONE",
  sundae: "MENU_SUNDAE_PLAIN",
  cookieSundae: "MENU_TORNADO_CHOCO_COOKIE",
  chocoSundae: "MENU_SUNDAE_HERSHEY_CHOCO",
};
const SIDE: Record<SideId, string> = {
  fries: "SIDE_FRIES",
  salad: "SIDE_SALAD",
  nuggets: "SIDE_NUGGETS",
};
const DRINK: Record<SetDrinkId, string> = {
  cola: "DRINK_COLA",
  zero: "DRINK_ZERO_COLA",
  orange: "DRINK_ORANGE",
};
/** 장바구니 items의 category */
const CAFE_CATEGORY: Record<CafeCategoryId, string> = {
  coffee: "COFFEE",
  new: "NEW",
  decaf: "DECAF",
  drink: "DRINK",
};
const FASTFOOD_CATEGORY: Record<FastfoodCategoryId, string> = {
  recommend: "CATEGORY_RECOMMENDED",
  burger: "BURGER",
  chicken: "CHICKEN",
  side: "SIDE",
  drink: "DRINK",
  dessert: "DESSERT",
};
/** 카페 유료 옵션. 누를 때 보내지 않고 장바구니 items의 paid_options에 {코드: 개수}로 담는다 */
const PAID_OPTION: Record<PaidOptionId, string> = {
  blackSesame: "TOPPING_BLACK_SESAME",
  shot: "SHOT_ADD",
  decafShot: "SHOT_DECAF_ADD",
  vanilla: "SYRUP_VANILLA",
  hazelnut: "SYRUP_HAZELNUT",
  whip: "WHIPPED_CREAM",
  lemon: "LEMON_SLICE_ADD",
  honey: "HONEY_ADD",
  sparkling: "SPARKLING_STRONG",
};
/** 카페 무료 옵션. 묶음마다 items의 필드 하나(ice_amount 등)에 고른 코드를 담는다 */
const FREE_OPTION: Record<FreeOptionKey, { field: string; codes: Record<string, string> }> = {
  ice: { field: "iceAmount", codes: { less: "ICE_LESS", normal: "ICE_NORMAL", more: "ICE_MORE" } },
  strength: { field: "strength", codes: { light: "STRENGTH_LIGHT", normal: "STRENGTH_NORMAL" } },
  sweetness: { field: "sweetness", codes: { less: "SWEET_LESS", normal: "SWEET_NORMAL" } },
  straw: { field: "straw", codes: { none: "STRAW_NO", take: "STRAW_YES" } },
};
/**
 * 고르지 않은 무료 옵션의 기본값. 빨대는 커피·디카페인이 받기, 신메뉴·음료가 받지 않기다
 * (카페 연동 코드표·디자인 CN04·CB04).
 */
function freeOptionDefault(key: FreeOptionKey, category: CafeCategoryId): string {
  if (key === "straw") return category === "coffee" || category === "decaf" ? "take" : "none";
  return FREE_OPTIONS.find((group) => group.key === key)?.defaultId ?? "";
}

/**
 * 패스트푸드 단품 옵션 (menus.json의 묶음 id → 선택지 id → 코드).
 * 고를 때 OPTION 행동으로 보내고, 장바구니 items에는 묶음 id를 필드 이름으로 담는다(pieces, size, sauce, flavor).
 * 같은 코드(SIZE_R, PIECE_2)를 여러 메뉴가 쓰고, 서버는 items의 menu로 어느 메뉴의 옵션인지 구분한다.
 */
const SIMPLE_OPTION: Record<string, Record<string, string>> = {
  pieces: { "2": "PIECE_2", "4": "PIECE_4" },
  size: { R: "SIZE_R", L: "SIZE_L" },
  sauce: {
    sweetSour: "SAUCE_SWEET_SOUR",
    honeyMustard: "SAUCE_HONEY_MUSTARD",
    creamySeasoned: "SAUCE_CREAMY",
    soyHoney: "SAUCE_SOY_HONEY",
    seasoned: "SAUCE_YANGNYEOM",
  },
  flavor: { onion: "FLAVOR_ONION", cheese: "FLAVOR_CHEESE", chili: "FLAVOR_CHILI" },
};

function simpleOptionCode(group: string, choice: string): string {
  const code = SIMPLE_OPTION[group]?.[choice];
  if (!code) throw new Error(`코드가 없는 단품 옵션이에요: ${group}=${choice}`);
  return code;
}

const PAYMENT: Record<PaymentMethod, string> = {
  card: "PAY_CARD",
  mobilePay: "PAY_MOBILE",
  giftCard: "PAY_GIFT_CARD",
};

/**
 * 백엔드 코드 → 화면에 보여 줄 이름.
 * 백엔드 코드표에 없는 선택지(콜드브루, 샐러드 등)는 서버 결과 문장에 코드가 그대로 와서,
 * 결과 화면에서 이 이름으로 바꿔 보여 준다.
 */
export const CODE_LABELS: Readonly<Record<string, string>> = Object.fromEntries([
  ...Object.entries(DINE).map(([id, code]) => [code, id === "dineIn" ? "매장 식사" : "포장"]),
  ...Object.entries(CAFE_MENU).map(([id, code]) => [code, getCafeMenu(id as CafeMenuId).name]),
  ...Object.entries(TEMPERATURE).map(([id, code]) => [code, TEMPERATURE_LABEL[id as Temperature]]),
  ...Object.entries(SIZE).map(([id, code]) => [code, SIZE_LABEL[id as CupSize]]),
  ...Object.entries(BURGER).map(([id, code]) => [code, getBurger(id as BurgerId).name]),
  ...Object.entries(SIMPLE_MENU).map(([id, code]) => [
    code,
    getFastfoodMenu(id as FastfoodMenuId).name,
  ]),
  ...Object.entries(SIDE).map(([id, code]) => [code, getSide(id as SideId).name]),
  ...Object.entries(DRINK).map(([id, code]) => [code, getSetDrink(id as SetDrinkId).name]),
  ...Object.entries(PAYMENT).map(([id, code]) => [code, PAYMENT_LABEL[id as PaymentMethod]]),
  ...PAID_OPTIONS.map((option) => [PAID_OPTION[option.id], option.name]),
  ...FREE_OPTIONS.flatMap((group) =>
    group.choices.map((choice) => [FREE_OPTION[group.key].codes[choice.id], choice.name]),
  ),
  ...FASTFOOD_MENUS.flatMap((menu) =>
    menu.options.flatMap((group) =>
      group.choices.map((choice) => [simpleOptionCode(group.id, choice.id), choice.name]),
    ),
  ),
  ["MEAL_SET", "세트"],
  ["MEAL_SINGLE", "단품"],
]);

const quantityAction = (before: number, after: number): BackendAction => ({
  actionType: "QUANTITY",
  targetCode: after > before ? "QUANTITY_PLUS" : "QUANTITY_MINUS",
  actionData: { quantity: after },
});

/** 주문 상태를 바꾸는 동작. before는 바꾸기 전 상태다. 기록하지 않는 동작은 null */
export function actionForOrder(action: OrderAction, before: OrderState): BackendAction | null {
  switch (action.type) {
    case "setDineOption":
      return { actionType: "SELECT", targetCode: DINE[action.value] };
    case "selectMenu":
      return { actionType: "SELECT", targetCode: CAFE_MENU[action.menuId] };
    case "selectBurger":
      return { actionType: "SELECT", targetCode: BURGER[action.menuId] };
    case "selectSimple":
      return { actionType: "SELECT", targetCode: SIMPLE_MENU[action.menuId] };
    case "chooseSet":
      return { actionType: "OPTION", targetCode: action.set ? "MEAL_SET" : "MEAL_SINGLE" };
    case "setSide":
      return { actionType: "OPTION", targetCode: SIDE[action.value] };
    case "setSetDrink":
      return { actionType: "OPTION", targetCode: DRINK[action.value] };
    case "setTemperature":
      return { actionType: "OPTION", targetCode: TEMPERATURE[action.value] };
    case "setSize":
      return { actionType: "OPTION", targetCode: SIZE[action.value] };
    case "setQuantity":
      return quantityAction(before.draft?.quantity ?? 1, action.value);
    case "setCartQuantity":
      return quantityAction(before.cart[action.index]?.quantity ?? 1, action.value);
    case "addDraftToCart": {
      /* 담는 메뉴를 완성된 item으로 함께 보낸다 (연동 코드표 권장) */
      const item = before.draft && draftAsCartItem(before.draft);
      return {
        actionType: "NEXT",
        targetCode: "BUTTON_ADD_TO_CART",
        ...(item && {
          actionData: { item: cartItems(item.type === "drink" ? "cafe" : "fastfood", [item])[0] },
        }),
      };
    }
    case "selectPayment":
      return { actionType: "SELECT", targetCode: PAYMENT[action.value] };
    case "completePayment":
      return before.paymentMethod
        ? { actionType: "PAY", targetCode: PAYMENT[before.paymentMethod] }
        : null;
    case "setSimpleOption":
      return { actionType: "OPTION", targetCode: simpleOptionCode(action.group, action.choice) };
    /*
     * 백엔드 코드표에 삭제 행동이 없어서 보내지 않는다(모르는 코드는 틀린 행동으로 세진다).
     * 삭제한 결과는 주문하기(BUTTON_ORDER)의 장바구니 내용(items)으로 전해진다.
     */
    case "removeCartItem":
    case "clearCart":
    /* 카페 유료·무료 옵션은 누를 때 보내지 않고 장바구니 items에 담는다 (백엔드 안내) */
    case "setPaidOption":
    case "setFreeOption":
    case "applyCoupon":
      return null;
  }
}

/** 고르는 중인 메뉴를 장바구니 메뉴로. 온도·세트 여부를 아직 안 골랐으면 null */
function draftAsCartItem(draft: DraftItem): CartItem | null {
  if (draft.type === "drink")
    return draft.temperature ? { ...draft, temperature: draft.temperature } : null;
  if (draft.type === "burger") return draft.set === null ? null : { ...draft, set: draft.set };
  return draft;
}

/** 화면 이동 버튼. 주문 상태는 그대로이고 화면만 바뀌는 버튼을 행동으로 기록한다 */
export function actionForMove(
  service: PracticeService,
  from: RealScreen,
  to: RealScreen,
  order: Pick<OrderState, "cart">,
): BackendAction | null {
  if (from === "menu" && (to === "cart" || to === "orderReview")) {
    return { actionType: "NEXT", targetCode: "BUTTON_GO_CART" };
  }
  if (
    (from === "cart" && to === "membership") ||
    (from === "orderReview" && to === "paymentMethod")
  ) {
    return {
      actionType: "NEXT",
      targetCode: "BUTTON_ORDER",
      actionData: { items: cartItems(service, order.cart) },
    };
  }
  if (from === "membership" && to === "paymentMethod") {
    return { actionType: "NEXT", targetCode: "BUTTON_SKIP" };
  }
  if (from === "setCompose" && to === "burgerConfirm") {
    return { actionType: "NEXT", targetCode: "BUTTON_NEXT" };
  }
  if (from === "done" && to === "result") {
    return { actionType: "NEXT", targetCode: "BUTTON_DONE" };
  }
  return null;
}

/**
 * 장바구니 내용 (NEXT BUTTON_ORDER의 action_data.items).
 * 백엔드는 이 값으로 결과 화면의 '미션과 다른 점'을 계산한다.
 * 키는 camelCase로 두고, 보낼 때 snake_case(meal_type)로 바뀐다. 코드 키(SHOT_ADD)는 그대로 간다.
 * 서버는 menu로 메뉴를 찾고 그 메뉴의 옵션 필드를 미션 조건과 비교한다.
 */
export function cartItems(service: PracticeService, cart: readonly CartItem[]) {
  return cart.map((item) => {
    if (item.type === "drink") {
      const menu = getCafeMenu(item.menuId);
      /* 유료 옵션은 {코드: 개수}. 켜고 끄는 옵션은 켰을 때 1이고, 고른 게 없으면 {} */
      const paidOptions = Object.fromEntries(
        (Object.entries(item.paidOptions) as [PaidOptionId, number][])
          .filter(([, count]) => count > 0)
          .map(([id, count]) => [PAID_OPTION[id], count]),
      );
      /* 무료 옵션은 이 메뉴가 고르는 묶음만, 고르지 않았으면 기본값으로 보낸다 */
      const freeOptions = Object.fromEntries(
        menu.freeOptions.map((key) => {
          const choice = item.freeOptions[key] ?? freeOptionDefault(key, menu.category);
          return [FREE_OPTION[key].field, FREE_OPTION[key].codes[choice]];
        }),
      );
      return {
        menu: CAFE_MENU[item.menuId],
        category: CAFE_CATEGORY[menu.category],
        temperature: TEMPERATURE[item.temperature],
        size: SIZE[item.size],
        paidOptions,
        ...freeOptions,
        quantity: item.quantity,
      };
    }
    /* 단품 메뉴는 세트가 없어서 meal_type·side·drink를 빼고 옵션을 묶음별 필드로 보낸다 */
    if (item.type === "simple") {
      const options = Object.fromEntries(
        Object.entries(item.options).map(([group, choice]) => [
          group,
          simpleOptionCode(group, choice),
        ]),
      );
      return {
        menu: SIMPLE_MENU[item.menuId],
        category: FASTFOOD_CATEGORY[getFastfoodMenu(item.menuId).category],
        ...options,
        quantity: item.quantity,
      };
    }
    return {
      menu: BURGER[item.menuId],
      category: FASTFOOD_CATEGORY.burger,
      mealType: item.set ? "MEAL_SET" : "MEAL_SINGLE",
      side: item.side ? SIDE[item.side] : null,
      drink: item.drink ? DRINK[item.drink] : null,
      quantity: item.quantity,
    };
  });
}
