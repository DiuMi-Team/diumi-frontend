"use client";

import type { ReactNode } from "react";
import { FastfoodMenuIcon, SauceCupIcon, ShakerIcon } from "@/components/icons/kiosk-icons";
import { Spacer } from "@/components/practice/kiosk/parts";
import { useReal } from "@/components/real/RealContext";
import { REAL_PRIMARY_CLASS, RealBottomBar, Stepper } from "@/components/real/parts";
import {
  getFastfoodMenu,
  hasPricedOptions,
  type FastfoodMenuId,
  type MenuOptionChoice,
  type MenuOptionGroup,
  type MenuOptionIcon,
} from "@/features/fastfood/catalog";
import { formatWon, itemPrice, simpleOptionNames } from "@/features/order/order";

/**
 * 치킨·사이드·음료·디저트 메뉴별 옵션 페이지 (FO04~FO13).
 * 메뉴 데이터의 옵션 묶음(조각 수·크기·소스·맛)만 그리고, 옵션이 없는 메뉴는 수량만 보여 준다.
 * 필수 묶음은 첫 번째 선택지가 미리 골라져 있어 바로 담을 수 있다. 이전으로는 그 분류 메뉴판으로 돌아간다.
 * 버거는 이 화면을 쓰지 않는다 (세트/단품 → 사이드·음료 → 장바구니 담기).
 */
export function RealSimpleOptionsScreen() {
  const { order, act, backToMenu } = useReal();
  const draft = order.draft;
  if (draft?.type !== "simple") return null;

  const menu = getFastfoodMenu(draft.menuId);
  const chosen = simpleOptionNames(draft);
  const quantityText = `${draft.quantity}${menu.unit}`;

  return (
    <>
      <h2 className="mt-1 text-22 font-bold short:mt-0">옵션을 골라 주세요</h2>
      <div className="flex items-center gap-3 rounded-[18px] bg-gray-1 px-3.5 py-1.5">
        <FastfoodMenuIcon menuId={menu.id} size={38} />
        <span className="flex flex-col">
          <b className="text-19">{menu.name}</b>
          <span className="text-16 text-text-sub">
            {formatWon(menu.price)}
            {hasPricedOptions(menu) && "부터"}
          </span>
        </span>
      </div>

      {menu.options.map((group) => (
        <OptionGroup
          key={group.id}
          group={group}
          menuId={menu.id}
          basePrice={menu.price}
          selectedId={draft.options[group.id]}
          onSelect={(choice) =>
            act(
              { type: "setSimpleOption", group: group.id, choice: choice.id },
              `option:${group.id}:${choice.id}`,
            )
          }
        />
      ))}

      <div className="flex h-[58px] items-center justify-between rounded-2xl bg-gray-1 pr-3 pl-[18px] text-17 font-bold short:h-12">
        수량
        <Stepper
          value={draft.quantity}
          unit={menu.unit}
          label="수량"
          onChange={(value) => act({ type: "setQuantity", value }, `quantity:${value}`)}
        />
      </div>

      <Spacer />
      <div className="flex items-end justify-between gap-2.5 rounded-[18px] border-2 border-gray-1 px-4 py-2">
        <span className="flex min-w-0 flex-col">
          <span className="text-16 text-text-sub">고른 옵션</span>
          <b className="text-16">{[chosen, quantityText].filter(Boolean).join(" · ")}</b>
        </span>
        <span className="flex flex-none flex-col items-end">
          <span className="text-16 text-text-sub">총 금액</span>
          <b className="text-22" aria-live="polite">
            {formatWon(itemPrice(draft))}
          </b>
        </span>
      </div>
      <RealBottomBar>
        <button
          type="button"
          onClick={() => {
            act({ type: "addDraftToCart" }, "simple:addToCart");
            backToMenu();
          }}
          className={REAL_PRIMARY_CLASS}
        >
          장바구니에 담기
        </button>
      </RealBottomBar>
    </>
  );
}

function OptionGroup({
  group,
  menuId,
  basePrice,
  selectedId,
  onSelect,
}: {
  group: MenuOptionGroup;
  menuId: FastfoodMenuId;
  basePrice: number;
  selectedId: string | undefined;
  onSelect: (choice: MenuOptionChoice) => void;
}) {
  /* 그림 없는 타일 3개(순살치킨 소스)는 3열, 나머지는 2열 */
  const threeColumns = group.choices.length === 3 && group.choices.every((choice) => !choice.icon);

  return (
    <section role="group" aria-label={group.title} className="flex flex-col gap-1.5 short:gap-1">
      <div className="flex items-center justify-between">
        <b className="text-18">{group.title}</b>
        {group.required && (
          <span className="rounded-full bg-mint-light px-2.5 py-0.5 text-16 font-bold">
            필수 선택
          </span>
        )}
      </div>
      <div className={`grid gap-2 ${threeColumns ? "grid-cols-3" : "grid-cols-2"}`}>
        {group.choices.map((choice) => {
          const note = choice.note ?? formatWon(basePrice + choice.price);
          const selected = selectedId === choice.id;
          return (
            <button
              key={choice.id}
              type="button"
              aria-pressed={selected}
              aria-label={`${choice.name} ${note}`}
              onClick={() => onSelect(choice)}
              className={`flex h-14 min-w-0 items-center gap-2.5 rounded-2xl px-3 text-left text-17 font-bold short:h-12 ${
                selected ? "border-3 border-primary bg-white-pure" : "bg-gray-1"
              }`}
            >
              {choice.icon && <ChoiceIcon icon={choice.icon} menuId={menuId} />}
              <span className="flex min-w-0 flex-col leading-tight">
                {choice.name}
                <span className="text-16 font-medium text-text-sub">{note}</span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

const SAUCE_TONE: Partial<Record<MenuOptionIcon, string>> = {
  sauceOrange: "#F5A65B",
  sauceCream: "#FDEBD9",
};
const SHAKER_TONE: Partial<Record<MenuOptionIcon, string>> = {
  shakerMint: "#B9E6E8",
  shakerOrange: "#F5A65B",
  shakerDark: "#3D3531",
};

function ChoiceIcon({ icon, menuId }: { icon: MenuOptionIcon; menuId: FastfoodMenuId }): ReactNode {
  if (icon === "menu") return <FastfoodMenuIcon menuId={menuId} size={34} />;
  const sauce = SAUCE_TONE[icon];
  if (sauce) return <SauceCupIcon size={34} tone={sauce} />;
  return <ShakerIcon size={34} tone={SHAKER_TONE[icon] ?? "#B9E6E8"} />;
}
