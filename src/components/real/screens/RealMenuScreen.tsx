"use client";

import { useState, type ReactNode } from "react";
import { BurgerIcon, FastfoodMenuIcon, MenuIcon } from "@/components/icons/kiosk-icons";
import { ChevronRightIcon } from "@/components/icons/ui-icons";
import { KIOSK_COPY } from "@/components/practice/kiosk/copy";
import { Spacer } from "@/components/practice/kiosk/parts";
import { useReal, type MenuCategory } from "@/components/real/RealContext";
import { REAL_PRIMARY_CLASS, RealBottomBar } from "@/components/real/parts";
import {
  CAFE_MENU_CATEGORIES,
  cafeMenusIn,
  type CafeBadge,
  type CafeCategoryId,
} from "@/features/cafe/catalog";
import {
  BURGER_BOARDS,
  FASTFOOD_CATEGORIES,
  fastfoodMenusIn,
  getBurger,
  type FastfoodCategoryId,
} from "@/features/fastfood/catalog";
import { cartCount, cartTotal, formatWon, itemName } from "@/features/order/order";
import { realDrinkName } from "@/features/real/labels";

/** 메뉴판 한 칸 */
type BoardCard = {
  /** 행동 기록에 쓰는 id. 예: "menu:lemonade" */
  id: string;
  /** 카드에 보이는 이름 (디카페인은 "아메리카노"처럼 짧게) */
  name: string;
  /** 읽어 주는 이름 (디카페인은 "디카페인 아메리카노") */
  fullName: string;
  price: number;
  icon: (size: number) => ReactNode;
  badge?: CafeBadge;
  pick: () => void;
};

/** 카드 왼쪽 위 표시 (CN01 NEW, CD01 디카페인, CB01 ICE 전용) */
const BADGE: Record<CafeBadge, { label: string; className: string }> = {
  new: { label: "NEW", className: "bg-orange text-text" },
  decaf: { label: "디카페인", className: "bg-text text-white-pure" },
  iceOnly: { label: "ICE 전용", className: "bg-mint-light text-text" },
};

/**
 * 메뉴판. 장바구니가 차 있으면 "메뉴를 더 담아(골라) 보세요"와 결제 버튼.
 * 분류를 누르면 그 분류가 파랗게 바뀌고 카드 목록만 바뀐다. 메뉴는 메뉴 데이터에서 가져온다.
 * - 카페 (RCM02·RCM06, CN01·CN05, CD01, CB01·CB05): 위쪽 가로 분류
 * - 패스트푸드 (RBM02·RBM06, FC01~FC05): 왼쪽 세로 분류. 버거는 세트/단품을 고르고,
 *   치킨·사이드·음료·디저트는 메뉴별 옵션 페이지(FO04~FO13)에서 옵션·수량을 골라 담는다
 */
export function RealMenuScreen() {
  const { setup, order, act, go, menuCategory, setMenuCategory } = useReal();
  const [hint, setHint] = useState(false);
  const copy = KIOSK_COPY[setup.service];
  const isCafe = setup.service === "cafe";
  const isEmpty = order.cart.length === 0;

  const cafeCards = (category: CafeCategoryId): BoardCard[] =>
    cafeMenusIn(category).map((menu) => ({
      id: `menu:${menu.id}`,
      name: menu.cardName ?? menu.name,
      fullName: menu.name,
      price: menu.price,
      icon: (size) => <MenuIcon menuId={menu.id} size={size} />,
      badge: menu.badge,
      pick: () => {
        act({ type: "selectMenu", menuId: menu.id }, `menu:${menu.id}`);
        go("options");
      },
    }));

  const fastfoodCards = (category: FastfoodCategoryId): BoardCard[] => {
    if (category === "recommend" || category === "burger") {
      return BURGER_BOARDS[category].map((id) => {
        const burger = getBurger(id);
        return {
          id: `menu:${id}`,
          name: burger.name,
          fullName: burger.name,
          price: burger.price,
          icon: (size) => <BurgerIcon burgerId={id} size={id === "shrimp" ? size - 6 : size} />,
          pick: () => {
            act({ type: "selectBurger", menuId: id }, `menu:${id}`);
            go("setChoice");
          },
        };
      });
    }
    return fastfoodMenusIn(category).map((menu) => ({
      id: `menu:${menu.id}`,
      name: menu.name,
      fullName: menu.name,
      price: menu.price,
      icon: (size) => <FastfoodMenuIcon menuId={menu.id} size={size - 6} />,
      pick: () => {
        act({ type: "selectSimple", menuId: menu.id }, `menu:${menu.id}`);
        go("simpleOptions");
      },
    }));
  };

  const categories = isCafe ? CAFE_MENU_CATEGORIES : FASTFOOD_CATEGORIES;
  const cards = isCafe
    ? cafeCards(menuCategory as CafeCategoryId)
    : fastfoodCards(menuCategory as FastfoodCategoryId);

  const categoryButton = (id: MenuCategory, label: string, className: string) => (
    <button
      key={id}
      type="button"
      aria-pressed={menuCategory === id}
      onClick={() => setMenuCategory(id)}
      className={`flex h-10 items-center justify-center text-16 font-bold whitespace-nowrap ${className} ${
        menuCategory === id ? "bg-primary text-white-pure" : "bg-white"
      }`}
    >
      {label}
    </button>
  );

  const summaryLabel = isCafe ? "담은 메뉴" : "주문 내역";

  return (
    <>
      <div>
        <h2 className="text-22 font-bold">
          {isEmpty ? "메뉴를 선택해 주세요" : copy.board.moreTitle}
        </h2>
        {!isEmpty && isCafe && (
          <p className="mt-0.5 text-16 text-text-sub">선택한 음료가 아래 장바구니에 담겼어요</p>
        )}
      </div>

      {isCafe ? (
        <section
          aria-label="메뉴판"
          className="flex flex-col gap-2.5 rounded-3xl bg-gray-1 p-3 short:gap-1.5 short:p-2"
        >
          <div role="group" aria-label="메뉴 분류" className="flex gap-1.5">
            {categories.map(({ id, label }) =>
              categoryButton(id, label, "min-w-0 flex-1 rounded-full"),
            )}
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {cards.map((card) => (
              <MenuCard
                key={card.id}
                card={card}
                className={isEmpty ? "h-[124px] short:h-24" : "h-28 short:h-[88px]"}
              />
            ))}
          </div>
        </section>
      ) : (
        <section aria-label="메뉴판" className="flex gap-2.5 rounded-3xl bg-gray-1 p-3 short:p-2">
          <div
            role="group"
            aria-label="메뉴 분류"
            className="flex w-[76px] flex-none flex-col gap-1.5"
          >
            {categories.map(({ id, label }) => categoryButton(id, label, "rounded-[14px] short:h-9"))}
          </div>
          <div className="grid min-w-0 flex-1 grid-cols-2 content-start gap-2">
            {cards.map((card) => (
              <MenuCard
                key={card.id}
                card={card}
                iconSize={52}
                /* 카드 폭이 좁아 긴 이름(선데아이스크림 플레인 등)은 낱말 단위로 두 줄에 나눈다 */
                nameClass="px-1.5 text-center text-16 leading-tight break-keep"
                className="h-[130px] rounded-[18px] short:h-[118px]"
              />
            ))}
          </div>
        </section>
      )}

      <div className="flex items-center justify-between gap-2.5 rounded-[20px] border-2 border-dashed border-gray-2 px-4 py-3 short:py-1.5">
        {isEmpty ? (
          <>
            <span className="text-16 text-text-sub">{summaryLabel}</span>
            <b className="text-16 text-text-sub">
              {cartCount(order.cart)}개 · {formatWon(0)}
            </b>
          </>
        ) : (
          <>
            <span className="flex flex-col text-16 leading-[1.45]">
              <span className="font-bold text-text-sub">{summaryLabel}</span>
              {order.cart.map((item, index) => (
                <span key={index}>
                  {item.type === "drink" ? realDrinkName(item) : itemName(item)} × {item.quantity}
                </span>
              ))}
            </span>
            <b className="text-17 whitespace-nowrap">{formatWon(cartTotal(order.cart))}</b>
          </>
        )}
      </div>
      {hint && (
        <p role="alert" className="text-center text-16 font-bold text-error-text">
          아직 담은 메뉴가 없어요. 먼저 메뉴를 골라 주세요.
        </p>
      )}
      <Spacer />
      <RealBottomBar>
        {isEmpty ? (
          <button type="button" onClick={() => setHint(true)} className={REAL_PRIMARY_CLASS}>
            선택한 메뉴 보기
          </button>
        ) : (
          <button
            type="button"
            onClick={() => go(isCafe ? "cart" : "orderReview")}
            className={REAL_PRIMARY_CLASS}
          >
            {copy.checkout.label}
            {copy.checkout.chevron && <ChevronRightIcon size={20} />}
          </button>
        )}
      </RealBottomBar>
    </>
  );
}

function MenuCard({
  card,
  className,
  iconSize = 52,
  nameClass = "text-17",
}: {
  card: BoardCard;
  className: string;
  iconSize?: number;
  nameClass?: string;
}) {
  const badge = card.badge && BADGE[card.badge];
  /* 디카페인은 카드 이름에 이미 "디카페인"이 들어가 있어 표시를 한 번 더 읽지 않는다 */
  const spoken = [badge && card.badge !== "decaf" ? badge.label : null, card.fullName]
    .filter(Boolean)
    .join(" ");
  return (
    <button
      type="button"
      aria-label={`${spoken} ${formatWon(card.price)}`}
      onClick={card.pick}
      className={`relative flex flex-col items-center justify-center rounded-[20px] bg-white short:[&>svg]:size-9 ${className}`}
    >
      {badge && (
        <span
          className={`absolute top-2 left-2 rounded-full px-2 py-0.5 text-[12px] leading-[1.4] font-bold ${badge.className}`}
        >
          {badge.label}
        </span>
      )}
      {card.icon(iconSize)}
      <b className={nameClass}>{card.name}</b>
      <span className="text-16 text-text-sub">{formatWon(card.price)}</span>
    </button>
  );
}
