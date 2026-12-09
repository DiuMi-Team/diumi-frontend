import {
  getCafeMenu,
  type CafeMenuIcon,
  type CafeMenuId,
  type PaidOptionId,
} from "@/features/cafe/catalog";
import type {
  BurgerId,
  FastfoodMenuId,
  SetDrinkId,
  SideId,
} from "@/features/fastfood/catalog";

/* 키오스크 화면 그림. design/screens의 SVG를 그대로 옮겼다. */

type IconProps = {
  size: number;
};

const SHADOW = { fill: "#3D3531", opacity: ".12" } as const;

type CupColors = { band: string; lid: string };

/** 뚜껑 덮은 종이컵 메뉴 */
const CUP_COLORS: Partial<Record<CafeMenuIcon, CupColors>> = {
  americano: { band: "#F5A65B", lid: "#3D3531" },
  latte: { band: "#F5A65B", lid: "#55A4E3" },
  mocha: { band: "#3D3531", lid: "#F5A65B" },
  blackSesameLatte: { band: "#788086", lid: "#3D3531" },
};

type MenuIconProps = IconProps & {
  menuId: CafeMenuId;
  /** 주문 내역 화면은 바닥 그림자가 없다 */
  shadow?: boolean;
};

/** 카페 메뉴 그림. 메뉴 데이터의 icon 이름으로 고른다 (디카페인은 같은 커피 그림) */
export function MenuIcon({ menuId, size, shadow = true }: MenuIconProps) {
  const icon = getCafeMenu(menuId).icon;
  const cup = CUP_COLORS[icon];

  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="flex-none">
      {cup ? (
        <>
          {shadow && <ellipse cx="32" cy="59" rx="16" ry="3" {...SHADOW} />}
          <path d="M17 21h30l-3 32a4 4 0 0 1-4 3H24a4 4 0 0 1-4-3z" fill="#DFEBEC" />
          <path d="M18 31h28l-1.3 13H19.3z" fill={cup.band} />
          <rect x="14" y="14" width="36" height="8" rx="4" fill={cup.lid} />
          <rect x="20" y="8" width="24" height="8" rx="3.5" fill={cup.lid} />
        </>
      ) : icon === "yujaTea" ? (
        <>
          {shadow && <ellipse cx="30" cy="58" rx="18" ry="3" {...SHADOW} />}
          <path
            d="M24 6c-3 4 3 6 0 10M33 6c-3 4 3 6 0 10"
            stroke="#DFEBEC"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
          <path d="M10 22h40v14a16 16 0 0 1-16 16h-8a16 16 0 0 1-16-16z" fill="#F5A65B" />
          <path d="M50 27h3a7 7 0 0 1 0 14h-5" stroke="#F5A65B" strokeWidth="4" fill="none" />
          <path d="M10 22h40v6H10z" fill="#FDEBD9" />
        </>
      ) : (
        <IcedGlass icon={icon} shadow={shadow} />
      )}
    </svg>
  );
}

/** 얼음 든 투명 잔 음료. [빨대 색, 음료 색, 위에 크림이 있는지] */
const GLASS: Partial<Record<CafeMenuIcon, [straw: string, liquid: string, cream: boolean]>> = {
  coldbrew: ["#F5A65B", "#3D3531", false],
  vanillaColdbrew: ["#F5A65B", "#3D3531", true],
  matchaCreamLatte: ["#55A4E3", "#5AC7C3", true],
  greenTeaLatte: ["#55A4E3", "#7FAE4E", false],
  chocoLatte: ["#F5A65B", "#8B5A3C", false],
};

const GLASS_PATH = "M17 14h30l-4 39a4 4 0 0 1-4 3H25a4 4 0 0 1-4-3z";
const LIQUID_PATH = "M19 28h26l-2.6 25a3 3 0 0 1-3 3H24.6a3 3 0 0 1-3-3z";
const CREAM_PATH = "M18 18c2-6 8-7 14-5 6-2 12-1 14 5z";

function IcedGlass({ icon, shadow }: { icon: CafeMenuIcon; shadow: boolean }) {
  const straw = (color: string) => (
    <path d="M38 3l-4 20" stroke={color} strokeWidth="3.5" strokeLinecap="round" />
  );
  const base = (color: string) => (
    <>
      {shadow && <ellipse cx="32" cy="59" rx="15" ry="3" {...SHADOW} />}
      {straw(color)}
      <path d={GLASS_PATH} fill="#B9E6E8" />
    </>
  );

  if (icon === "lemonade") {
    return (
      <>
        {base("#55A4E3")}
        <path d={LIQUID_PATH} fill="#FDEBD9" />
        <circle cx="44" cy="17" r="9" fill="#F5A65B" />
        <circle cx="44" cy="17" r="5.5" fill="#FDEBD9" />
        <path d="M44 11.5v11M38.5 17h11" stroke="#F5A65B" strokeWidth="1.6" />
        <rect x="24" y="34" width="8" height="8" rx="2" fill="#FDFDFD" />
        <rect x="32" y="42" width="7" height="7" rx="2" fill="#FDFDFD" />
      </>
    );
  }
  if (icon === "strawberryLatte") {
    return (
      <>
        {base("#55A4E3")}
        <path d="M19 28h26l-1.6 15H20.6z" fill="#FDFDFD" />
        <path d="M20.6 43h22.8l-1 10a3 3 0 0 1-3 3H24.6a3 3 0 0 1-3-3z" fill="#E5484D" />
        <path
          d="M20.6 43c4 3 8-2 11.4 1s7-2 11.4-1"
          fill="none"
          stroke="#FDE4E4"
          strokeWidth="2"
        />
        <circle cx="26" cy="49" r="1.6" fill="#FDE4E4" />
        <circle cx="33" cy="51" r="1.6" fill="#FDE4E4" />
        <circle cx="38" cy="48" r="1.6" fill="#FDE4E4" />
        <rect x="24" y="22" width="9" height="9" rx="2" fill="#FDFDFD" opacity=".9" />
        <rect x="34" y="27" width="8" height="8" rx="2" fill="#FDFDFD" opacity=".9" />
      </>
    );
  }

  const [strawColor, liquid, cream] = GLASS[icon] ?? GLASS.coldbrew!;
  return (
    <>
      {base(strawColor)}
      <path d={LIQUID_PATH} fill={liquid} />
      {cream && <path d={CREAM_PATH} fill="#FDFDFD" />}
      <rect x="24" y="22" width="9" height="9" rx="2" fill="#FDFDFD" />
      <rect x="34" y="27" width="8" height="8" rx="2" fill="#FDFDFD" />
    </>
  );
}

const COUPON_PATH =
  "M6 19a5 5 0 0 1 5-5h42a5 5 0 0 1 5 5v6a6 6 0 0 0 0 12v6a5 5 0 0 1-5 5H11a5 5 0 0 1-5-5v-6a6 6 0 0 0 0-12z";

/** 미션 선택 카드는 주황, 멤버십·쿠폰 화면은 파랑 */
export function CouponIcon({
  size,
  tone,
  shadow = false,
}: IconProps & { tone: "orange" | "blue"; shadow?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="flex-none">
      {shadow && <ellipse cx="32" cy="57" rx="20" ry="3" {...SHADOW} />}
      <path d={COUPON_PATH} fill={tone === "orange" ? "#F5A65B" : "#55A4E3"} />
      <path
        d="M41 19v24"
        stroke="#FDFDFD"
        strokeWidth="3"
        strokeDasharray="3 5"
        strokeLinecap="round"
      />
      <circle cx="24" cy="31" r="7" fill="#FDFDFD" />
    </svg>
  );
}

export function ClockIcon({ size }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="flex-none">
      <circle cx="32" cy="31" r="26" fill="#F5A65B" />
      <circle cx="32" cy="31" r="19" fill="#FDFDFD" />
      <path
        d="M32 19v12l8 5"
        stroke="#3D3531"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

export function GuideBookIcon({ size }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="flex-none">
      <path d="M6 14c8-3 17-3 26 2v38c-9-5-18-5-26-2z" fill="#FDFDFD" />
      <path d="M58 14c-8-3-17-3-26 2v38c9-5 18-5 26-2z" fill="#DFEBEC" />
      <path
        d="M12 24c5-1 10-.5 14 1M12 32c5-1 10-.5 14 1M38 25c4-1.5 9-2 14-1M38 33c4-1.5 9-2 14-1"
        stroke="#F5A65B"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

export function DineInIcon({ size }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <ellipse cx="32" cy="58" rx="20" ry="3" {...SHADOW} />
      <circle cx="32" cy="30" r="20" fill="#F5A65B" />
      <circle cx="32" cy="30" r="13" fill="#FDFDFD" />
      <path
        d="M6 6v16M3 6v9a3 3 0 0 0 6 0V6M6 22v32"
        stroke="#3D3531"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M58 6c-4 3-5 11-1 16h1v32"
        stroke="#3D3531"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

export function TakeoutIcon({ size }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <ellipse cx="32" cy="60" rx="18" ry="2.5" {...SHADOW} />
      <path
        d="M24 20v-5a8 8 0 0 1 16 0v5"
        stroke="#3D3531"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
      <path d="M12 20h40l-3 34a4 4 0 0 1-4 4H19a4 4 0 0 1-4-4z" fill="#F5A65B" />
      <path d="M32 20h20l-3 34a4 4 0 0 1-4 4H32z" fill="#3D3531" opacity=".08" />
      <circle cx="32" cy="36" r="7" fill="#FDFDFD" />
    </svg>
  );
}

export function HotIcon({ size }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <path
        d="M32 4c4 12 18 18 18 34a18 18 0 0 1-36 0c0-8 4-13 8-16 0 6 3 9 6 9-2-12 0-20 4-27z"
        fill="#F5A65B"
      />
      <path d="M32 32c3 6 9 9 9 16a9 9 0 0 1-18 0c0-6 5-9 9-16z" fill="#FDFDFD" opacity=".7" />
    </svg>
  );
}

export function IceIcon({ size }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <path d="M32 6l22 12v26L32 58 10 44V18z" fill="#B9E6E8" />
      <path d="M32 30l22-12v26L32 58z" fill="#55A4E3" opacity=".5" />
      <path
        d="M10 18l22 12 22-12M32 30v28"
        fill="none"
        stroke="#FDFDFD"
        strokeWidth="3"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function MembershipStarIcon({ size }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <ellipse cx="32" cy="60" rx="16" ry="2.5" {...SHADOW} />
      <path
        d="M32 6l7.8 16 17.7 2.5-12.8 12.4 3.1 17.6L32 46l-15.8 8.5 3.1-17.6L6.5 24.5 24.2 22z"
        fill="#F5A65B"
        stroke="#F5A65B"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path d="M32 6l7.8 16 17.7 2.5-12.8 12.4 3.1 17.6L32 46z" fill="#3D3531" opacity=".08" />
    </svg>
  );
}

export function MobilePayIcon({ size }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="flex-none">
      <rect x="18" y="3" width="28" height="55" rx="7" fill="#3D3531" />
      <rect x="21" y="8" width="22" height="41" rx="3" fill="#B9E6E8" />
      <circle cx="32" cy="28" r="8" fill="#F5A65B" />
      <path
        d="M28 28l3 3 5-6"
        stroke="#FDFDFD"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

export function CreditCardIcon({ size }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="flex-none">
      <ellipse cx="32" cy="57" rx="20" ry="3" {...SHADOW} />
      <rect x="6" y="13" width="52" height="37" rx="8" fill="#55A4E3" />
      <rect x="6" y="21" width="52" height="8" fill="#3D3531" />
      <rect x="13" y="35" width="12" height="9" rx="2.5" fill="#F5A65B" />
      <rect x="31" y="38" width="20" height="4" rx="2" fill="#FDFDFD" opacity=".7" />
    </svg>
  );
}

export function GiftCardIcon({ size }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="flex-none">
      <rect x="9" y="26" width="46" height="30" rx="5" fill="#5AC7C3" />
      <rect x="6" y="18" width="52" height="10" rx="4" fill="#55A4E3" />
      <rect x="29" y="18" width="6" height="38" fill="#F5A65B" />
      <path
        d="M32 18c-4-10-16-10-12-2 2 3 8 2 12 2zM32 18c4-10 16-10 12-2-2 3-8 2-12 2z"
        fill="#F5A65B"
      />
    </svg>
  );
}

export function CardInsertIcon({ size }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect
        x="14"
        y="4"
        width="36"
        height="30"
        rx="5"
        fill="#55A4E3"
        transform="rotate(90 32 19)"
      />
      <rect x="24" y="8" width="8" height="10" rx="2" fill="#F5A65B" />
      <path d="M8 44h48v12H8z" fill="#3D3531" />
      <rect x="16" y="48" width="32" height="4" rx="2" fill="#FDFDFD" opacity=".6" />
    </svg>
  );
}

/** 유료 옵션 그림 (샷·시럽·휘핑크림·흑임자 토핑·레몬·꿀·탄산) */
export function PaidOptionIcon({ option, size }: IconProps & { option: PaidOptionId }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="flex-none">
      {option === "blackSesame" && (
        <>
          <path d="M10 34h44a22 18 0 0 1-44 0z" fill="#55A4E3" />
          <ellipse cx="32" cy="32" rx="20" ry="6" fill="#3D3531" />
          <g fill="#FDFDFD">
            <ellipse cx="24" cy="31" rx="2" ry="1" />
            <ellipse cx="32" cy="33" rx="2" ry="1" />
            <ellipse cx="39" cy="30" rx="2" ry="1" />
            <ellipse cx="29" cy="29" rx="2" ry="1" />
          </g>
        </>
      )}
      {option === "lemon" && (
        <>
          <circle cx="32" cy="32" r="22" fill="#F5A65B" />
          <circle cx="32" cy="32" r="16" fill="#FDEBD9" />
          <path
            d="M32 16v32M16 32h32M21 21l22 22M43 21L21 43"
            stroke="#F5A65B"
            strokeWidth="2.5"
          />
        </>
      )}
      {option === "honey" && (
        <>
          <rect x="22" y="6" width="20" height="8" rx="3" fill="#3D3531" />
          <path d="M16 18h32v32a8 8 0 0 1-8 8H24a8 8 0 0 1-8-8z" fill="#F5A65B" />
          <path d="M22 30h20v10H22z" fill="#FDEBD9" />
        </>
      )}
      {option === "sparkling" && (
        <>
          <circle cx="22" cy="40" r="9" fill="#B9E6E8" />
          <circle cx="40" cy="30" r="12" fill="#5AC7C3" />
          <circle cx="36" cy="52" r="5" fill="#B9E6E8" />
          <circle cx="46" cy="12" r="5" fill="#B9E6E8" />
        </>
      )}
      {(option === "shot" || option === "decafShot") && (
        <>
          <path d="M16 22h28v22a12 12 0 0 1-12 12h-4a12 12 0 0 1-12-12z" fill="#3D3531" />
          <path d="M44 28h4a7 7 0 0 1 0 14h-4" stroke="#3D3531" strokeWidth="4" fill="none" />
          <path
            d="M24 8c-3 4 3 6 0 10M34 8c-3 4 3 6 0 10"
            stroke="#F5A65B"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
        </>
      )}
      {(option === "vanilla" || option === "hazelnut") && (
        <>
          <rect x="26" y="4" width="12" height="10" rx="3" fill="#3D3531" />
          <path
            d="M24 14h16l6 10v30a5 5 0 0 1-5 5H23a5 5 0 0 1-5-5V24z"
            fill={option === "vanilla" ? "#B9E6E8" : "#F5A65B"}
          />
          <rect x="22" y="32" width="20" height="12" rx="3" fill="#FDFDFD" />
        </>
      )}
      {option === "whip" && (
        <>
          <path
            d="M14 36c-2-10 6-14 12-12 0-10 12-14 18-6 8 0 10 10 6 18z"
            fill="#FDFDFD"
            stroke="#DFEBEC"
            strokeWidth="3"
          />
          <path d="M12 36h40l-5 20a4 4 0 0 1-4 3H21a4 4 0 0 1-4-3z" fill="#F5A65B" />
        </>
      )}
    </svg>
  );
}

/** 휴대폰 쿠폰 바코드를 스캐너에 대는 그림 */
export function BarcodeScanIcon({ size }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true">
      <ellipse cx="60" cy="112" rx="34" ry="5" {...SHADOW} />
      <rect x="22" y="96" width="76" height="10" rx="5" fill="#3D3531" />
      <rect x="34" y="99" width="52" height="4" rx="2" fill="#F5A65B" />
      <rect x="36" y="8" width="48" height="84" rx="10" fill="#3D3531" />
      <rect x="41" y="15" width="38" height="68" rx="5" fill="#FDFDFD" />
      <rect x="45" y="20" width="30" height="10" rx="3" fill="#F5A65B" />
      <path
        d="M47 40v26M50 40v26M54 40v26M56 40v26M60 40v26M63 40v26M65 40v26M69 40v26M71 40v26M73 40v26"
        stroke="#3D3531"
        strokeWidth="2"
      />
      <rect x="47" y="70" width="26" height="4" rx="2" fill="#B9E6E8" />
      <path
        d="M30 88h60"
        stroke="#F5A65B"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray="4 4"
      />
    </svg>
  );
}

/** 버거 그림. 위 빵·채소·패티·아래 빵 색이 버거마다 조금씩 다르다 */
export function BurgerIcon({
  burgerId,
  size,
  shadow = true,
}: IconProps & { burgerId: BurgerId; shadow?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="flex-none">
      {shadow && <ellipse cx="32" cy="59" rx="20" ry="3" {...SHADOW} />}
      <BurgerLayers burgerId={burgerId} />
    </svg>
  );
}

function BurgerLayers({ burgerId }: { burgerId: BurgerId }) {
  if (burgerId === "shrimp") {
    return (
      <>
        <path d="M10 28a22 16 0 0 1 44 0z" fill="#F5A65B" />
        <circle cx="24" cy="20" r="1.6" fill="#FDFDFD" />
        <circle cx="32" cy="16" r="1.6" fill="#FDFDFD" />
        <circle cx="40" cy="20" r="1.6" fill="#FDFDFD" />
        <rect x="8" y="29" width="48" height="5" rx="2.5" fill="#5AC7C3" />
        <rect x="9" y="35" width="46" height="8" rx="4" fill="#F5A65B" />
        <path d="M10 45h44v4a7 7 0 0 1-7 7H17a7 7 0 0 1-7-7z" fill="#F5A65B" />
      </>
    );
  }
  return (
    <>
      <path d="M10 30a22 18 0 0 1 44 0z" fill="#F5A65B" />
      {burgerId !== "spicy" && (
        <>
          <circle cx="30" cy="21" r="1.7" fill="#FDFDFD" />
          <circle cx="38" cy="18" r="1.7" fill="#FDFDFD" />
        </>
      )}
      {burgerId === "bulgogi" && <circle cx="43" cy="24" r="1.7" fill="#FDFDFD" />}
      <rect
        x="8"
        y="30"
        width="48"
        height="7"
        rx="3.5"
        fill={burgerId === "chicken" ? "#B9E6E8" : "#5AC7C3"}
      />
      {burgerId === "chicken" ? (
        <rect
          x="11"
          y="37"
          width="42"
          height="8"
          rx="4"
          fill="#F5A65B"
          stroke="#3D3531"
          strokeWidth="2"
        />
      ) : (
        <rect x="11" y="37" width="42" height="8" rx="4" fill="#3D3531" />
      )}
      {burgerId === "cheese" && (
        <path
          d="M10 36h44l-7 8-8-5-7 6-7-6-8 5z"
          fill="#F5A65B"
          stroke="#FDFDFD"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      )}
      <rect x="10" y="45" width="44" height="11" rx="5.5" fill="#F5A65B" />
      {burgerId === "spicy" && (
        <>
          <circle cx="52" cy="14" r="10" fill="#FDFDFD" />
          <path d="M52 6c2 4 6 6 6 10a6 6 0 0 1-12 0c0-3 3-6 6-10z" fill="#F5A65B" />
        </>
      )}
    </>
  );
}

export function FriesIcon({ size }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="flex-none">
      <FriesLayers />
    </svg>
  );
}

function FriesLayers() {
  return (
    <>
      <rect x="20" y="8" width="5" height="26" rx="2" fill="#F5A65B" />
      <rect x="27" y="5" width="5" height="28" rx="2" fill="#F5A65B" />
      <rect x="34" y="7" width="5" height="26" rx="2" fill="#F5A65B" />
      <rect x="41" y="10" width="5" height="24" rx="2" fill="#F5A65B" />
      <path d="M16 24h32l-4 30a3 3 0 0 1-3 3H23a3 3 0 0 1-3-3z" fill="#55A4E3" />
      <circle cx="32" cy="38" r="6" fill="#FDFDFD" />
    </>
  );
}

/** 세트 그림 (버거 + 감자튀김 + 콜라). 가로로 긴 그림이라 width만 받는다 */
export function SetMealIcon({ burgerId, width }: { burgerId: BurgerId; width: number }) {
  return (
    <svg
      width={width}
      height={(width * 64) / 120}
      viewBox="0 0 120 64"
      aria-hidden="true"
      className="flex-none"
    >
      <ellipse cx="60" cy="60" rx="52" ry="3" {...SHADOW} />
      <g transform="translate(70 2) scale(.9)">
        <path d="M38 2l-4 14" stroke="#3D3531" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M17 21h30l-3 32a4 4 0 0 1-4 3H24a4 4 0 0 1-4-3z" fill="#3D3531" />
        <rect x="14" y="14" width="36" height="8" rx="4" fill="#DFEBEC" />
        <circle cx="32" cy="37" r="7" fill="#FDFDFD" />
      </g>
      <g transform="translate(38 6) scale(.85)">
        <FriesLayers />
      </g>
      <g transform="translate(0 8) scale(.85)">
        <BurgerLayers burgerId={burgerId} />
      </g>
    </svg>
  );
}

/** 세트 사이드 그림 (감자튀김·샐러드·치킨너겟) */
export function SideIcon({ sideId, size }: IconProps & { sideId: SideId }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="flex-none">
      {sideId === "fries" && <FriesLayers />}
      {sideId === "salad" && (
        <>
          <circle cx="21" cy="28" r="9" fill="#5AC7C3" />
          <circle cx="32" cy="23" r="10" fill="#B9E6E8" />
          <circle cx="43" cy="28" r="9" fill="#5AC7C3" />
          <circle cx="31" cy="29" r="4" fill="#F5A65B" />
          <path d="M8 32h48a24 22 0 0 1-48 0z" fill="#55A4E3" />
        </>
      )}
      {sideId === "nuggets" && (
        <>
          <rect x="12" y="16" width="16" height="16" rx="7" fill="#F5A65B" />
          <rect x="26" y="12" width="16" height="18" rx="7" fill="#F5A65B" />
          <rect x="38" y="17" width="15" height="15" rx="7" fill="#F5A65B" />
          <path d="M8 28h48l-4 26a3 3 0 0 1-3 3H15a3 3 0 0 1-3-3z" fill="#3D3531" />
        </>
      )}
    </svg>
  );
}

/** 세트 음료 그림 (콜라·제로콜라·오렌지) */
export function SetDrinkIcon({ drinkId, size }: IconProps & { drinkId: SetDrinkId }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="flex-none">
      <path d="M38 2l-4 14" stroke="#3D3531" strokeWidth="3.5" strokeLinecap="round" />
      <path
        d="M17 21h30l-3 32a4 4 0 0 1-4 3H24a4 4 0 0 1-4-3z"
        fill={drinkId === "orange" ? "#F5A65B" : "#3D3531"}
      />
      <rect x="14" y="14" width="36" height="8" rx="4" fill="#DFEBEC" />
      {drinkId === "zero" ? (
        <>
          <circle cx="32" cy="37" r="7" fill="#5AC7C3" />
          <circle cx="32" cy="37" r="3.5" fill="none" stroke="#FDFDFD" strokeWidth="2" />
        </>
      ) : (
        <circle cx="32" cy="37" r="7" fill="#FDFDFD" />
      )}
    </svg>
  );
}

const DRUMSTICK_PATH =
  "M22 14c8-8 22-4 24 6s-6 18-14 18l-6 8a5 5 0 1 1-6-1 5 5 0 1 1 2-7l7-7c-6-5-11-13-7-17z";

function Drumstick({ transform }: { transform: string }) {
  return (
    <g transform={transform}>
      <path d={DRUMSTICK_PATH} fill="#F5A65B" />
      <path
        d="M28 18c4-3 10-2 12 2"
        stroke="#FDEBD9"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
    </g>
  );
}

/** 컵 음료 (콜라·제로콜라·사이다) */
function CupDrink({ body, zero = false }: { body: string; zero?: boolean }) {
  return (
    <>
      <path d="M38 2l-4 14" stroke="#3D3531" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M17 21h30l-3 32a4 4 0 0 1-4 3H24a4 4 0 0 1-4-3z" fill={body} />
      <rect x="14" y="14" width="36" height="8" rx="4" fill="#DFEBEC" />
      {zero ? (
        <>
          <circle cx="32" cy="37" r="7" fill="#5AC7C3" />
          <circle cx="32" cy="37" r="3.5" fill="none" stroke="#FDFDFD" strokeWidth="2" />
        </>
      ) : (
        <circle cx="32" cy="37" r="7" fill="#FDFDFD" />
      )}
    </>
  );
}

const SUNDAE_CREAM = "M18 30c-3-8 3-13 9-12 1-8 13-9 15-1 6 1 7 9 4 13z";

/** 선데 컵 (선데·쿠키 선데·초코 선데). topping은 크림 위에 얹는 것 */
function SundaeCup({ topping }: { topping?: "cookie" | "choco" }) {
  return (
    <>
      <path d={SUNDAE_CREAM} fill="#FDFDFD" stroke="#DFEBEC" strokeWidth="3" />
      {topping === "cookie" && (
        <>
          <circle cx="25" cy="18" r="3" fill="#3D3531" />
          <circle cx="38" cy="16" r="2.5" fill="#3D3531" />
          <circle cx="32" cy="22" r="2" fill="#3D3531" />
        </>
      )}
      {topping === "choco" && <path d="M19 28c4-4 8 2 13-2s9 2 13-1v3H19z" fill="#3D3531" />}
      <path d="M14 30h36l-5 16a6 6 0 0 1-6 4H25a6 6 0 0 1-6-4z" fill="#55A4E3" />
      <rect x="26" y="50" width="12" height="6" rx="2" fill="#55A4E3" />
    </>
  );
}

/** 바닥 그림자가 없는 그림 (시안 그대로) */
const NO_SHADOW: readonly FastfoodMenuId[] = ["fries", "coleslaw", "cola", "zeroCola", "cider", "softCone"];

/** 패스트푸드 단품 메뉴 그림 (치킨·사이드·음료·디저트, FC02~FC05) */
export function FastfoodMenuIcon({
  menuId,
  size,
  shadow = true,
}: IconProps & { menuId: FastfoodMenuId; shadow?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="flex-none">
      {shadow && !NO_SHADOW.includes(menuId) && (
        <ellipse cx="32" cy="59" rx="18" ry="3" {...SHADOW} />
      )}
      {menuId === "wing2" && (
        <>
          <Drumstick transform="translate(-8 4) rotate(-12 32 32)" />
          <Drumstick transform="translate(8 6) rotate(14 32 32)" />
        </>
      )}
      {menuId === "drumstick" && <Drumstick transform="translate(0 4)" />}
      {menuId === "tender2" && (
        <>
          <rect
            x="9"
            y="18"
            width="30"
            height="16"
            rx="8"
            fill="#F5A65B"
            transform="rotate(-12 24 26)"
          />
          <rect
            x="24"
            y="32"
            width="32"
            height="16"
            rx="8"
            fill="#F5A65B"
            transform="rotate(8 40 40)"
          />
          <path
            d="M15 25h16M30 40h18"
            stroke="#FDEBD9"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </>
      )}
      {menuId === "boneless" && (
        <>
          <circle cx="20" cy="24" r="8" fill="#F5A65B" />
          <circle cx="32" cy="20" r="9" fill="#F5A65B" />
          <circle cx="44" cy="24" r="8" fill="#F5A65B" />
          <path d="M8 28h48l-5 26a3 3 0 0 1-3 3H16a3 3 0 0 1-3-3z" fill="#55A4E3" />
          <rect x="20" y="36" width="24" height="8" rx="4" fill="#FDFDFD" />
        </>
      )}
      {menuId === "fries" && <FriesLayers />}
      {menuId === "seasonedFries" && (
        <>
          <path d="M14 26l12-14 6 16z" fill="#F5A65B" />
          <path d="M30 24l14-12 4 18z" fill="#F5A65B" />
          <path d="M24 22l10-14 6 16z" fill="#F5A65B" />
          <path d="M8 28h48l-5 26a3 3 0 0 1-3 3H16a3 3 0 0 1-3-3z" fill="#3D3531" />
          <circle cx="24" cy="40" r="2" fill="#F5A65B" />
          <circle cx="34" cy="44" r="2" fill="#F5A65B" />
          <circle cx="42" cy="38" r="2" fill="#F5A65B" />
        </>
      )}
      {menuId === "cheeseStick" && (
        <>
          <rect
            x="8"
            y="18"
            width="40"
            height="11"
            rx="5.5"
            fill="#F5A65B"
            transform="rotate(-10 28 24)"
          />
          <rect
            x="14"
            y="32"
            width="42"
            height="11"
            rx="5.5"
            fill="#F5A65B"
            transform="rotate(6 35 37)"
          />
          <rect
            x="44"
            y="18"
            width="10"
            height="9"
            rx="4"
            fill="#FDEBD9"
            transform="rotate(-10 49 22)"
          />
          <rect x="50" y="33" width="9" height="9" rx="4" fill="#FDEBD9" />
        </>
      )}
      {menuId === "coleslaw" && (
        <>
          <circle cx="21" cy="28" r="9" fill="#5AC7C3" />
          <circle cx="32" cy="23" r="10" fill="#B9E6E8" />
          <circle cx="43" cy="28" r="9" fill="#5AC7C3" />
          <circle cx="31" cy="29" r="4" fill="#F5A65B" />
          <path d="M8 32h48a24 22 0 0 1-48 0z" fill="#55A4E3" />
        </>
      )}
      {menuId === "cola" && <CupDrink body="#3D3531" />}
      {menuId === "zeroCola" && <CupDrink body="#3D3531" zero />}
      {menuId === "cider" && <CupDrink body="#B9E6E8" />}
      {menuId === "orangeJuice" && (
        <>
          <rect x="26" y="4" width="12" height="7" rx="2" fill="#55A4E3" />
          <path
            d="M26 11h12v6l5 7v30a4 4 0 0 1-4 4H25a4 4 0 0 1-4-4V24l5-7z"
            fill="#F5A65B"
          />
          <rect x="21" y="30" width="22" height="14" fill="#FDEBD9" />
          <circle cx="32" cy="37" r="4" fill="#F5A65B" />
        </>
      )}
      {menuId === "softCone" && (
        <>
          <path d="M22 30h20L32 60z" fill="#F5A65B" />
          <path d="M25 36l12 6M27 44l8 4" stroke="#FDEBD9" strokeWidth="2" />
          <path
            d="M20 30c-4-8 2-14 8-13 0-8 10-11 14-4 6 1 8 9 2 17z"
            fill="#FDFDFD"
            stroke="#DFEBEC"
            strokeWidth="3"
          />
          <path
            d="M32 6c2 2 2 5 0 7"
            stroke="#DFEBEC"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
          />
        </>
      )}
      {menuId === "sundae" && <SundaeCup />}
      {menuId === "cookieSundae" && <SundaeCup topping="cookie" />}
      {menuId === "chocoSundae" && <SundaeCup topping="choco" />}
    </svg>
  );
}

/** 소스 컵 (휠레 소스, FO05) */
export function SauceCupIcon({ size, tone }: IconProps & { tone: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="flex-none">
      <path d="M12 28h40l-4 22a6 6 0 0 1-6 5H22a6 6 0 0 1-6-5z" fill="#DFEBEC" />
      <ellipse cx="32" cy="28" rx="20" ry="6" fill={tone} />
      <path d="M26 26c3-3 9-3 12 0" stroke="#FDFDFD" strokeWidth="2" fill="none" opacity=".7" />
    </svg>
  );
}

/** 양념 통 (양념감자 맛, FO09) */
export function ShakerIcon({ size, tone }: IconProps & { tone: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="flex-none">
      <rect x="20" y="10" width="24" height="10" rx="4" fill="#788086" />
      <circle cx="28" cy="15" r="1.5" fill="#FDFDFD" />
      <circle cx="36" cy="15" r="1.5" fill="#FDFDFD" />
      <path d="M18 20h28v30a6 6 0 0 1-6 6H24a6 6 0 0 1-6-6z" fill={tone} />
      <rect x="22" y="30" width="20" height="12" rx="3" fill="#FDFDFD" opacity=".8" />
    </svg>
  );
}

/** 얼음 든 커피 잔. 미션 카드는 흰 잔, 장바구니는 민트 잔 */
export function IcedCoffeeIcon({ size, tone = "white" }: IconProps & { tone?: "white" | "mint" }) {
  const glass = tone === "white" ? "#FDFDFD" : "#B9E6E8";
  const ice = tone === "white" ? "#B9E6E8" : "#FDFDFD";
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="flex-none">
      <ellipse cx="32" cy="59" rx="15" ry="3" {...SHADOW} />
      <path d="M38 3l-4 20" stroke="#F5A65B" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M17 14h30l-4 39a4 4 0 0 1-4 3H25a4 4 0 0 1-4-3z" fill={glass} />
      <path d="M19 28h26l-2.6 25a3 3 0 0 1-3 3H24.6a3 3 0 0 1-3-3z" fill="#3D3531" />
      <rect x="24" y="22" width="9" height="9" rx="2" fill={ice} />
      <rect x="34" y="27" width="8" height="8" rx="2" fill={ice} />
    </svg>
  );
}

/** 휴대전화를 리더기에 대는 그림 (실전 모바일페이) */
export function MobilePayTapIcon({ size }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <path
        d="M48 18a14 14 0 0 1 0 20M53 13a21 21 0 0 1 0 30"
        stroke="#55A4E3"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
      <rect x="14" y="3" width="28" height="55" rx="7" fill="#3D3531" />
      <rect x="17" y="8" width="22" height="41" rx="3" fill="#B9E6E8" />
      <circle cx="28" cy="28" r="8" fill="#F5A65B" />
      <path
        d="M24 28l3 3 5-6"
        stroke="#FDFDFD"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

/** 기프트카드 뒷면 바코드를 스캐너에 보여 주는 그림 (실전 기프트카드) */
export function GiftCardScanIcon({ size }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect x="6" y="12" width="52" height="34" rx="6" fill="#5AC7C3" />
      <rect x="12" y="20" width="40" height="18" rx="3" fill="#FDFDFD" />
      <path
        d="M16 23v12M19 23v12M23 23v12M25 23v12M29 23v12M33 23v12M35 23v12M39 23v12M42 23v12M46 23v12M48 23v12"
        stroke="#3D3531"
        strokeWidth="1.6"
      />
      <path d="M4 54h56" stroke="#F5A65B" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

/** 카드를 투입구에 넣는 그림, 화살표 있음 (실전 신용·체크카드) */
export function CardInsertArrowIcon({ size }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect
        x="14"
        y="4"
        width="36"
        height="30"
        rx="5"
        fill="#55A4E3"
        transform="rotate(90 32 19)"
      />
      <rect x="24" y="8" width="8" height="10" rx="2" fill="#F5A65B" />
      <path
        d="M32 38v4M28 40l4 4 4-4"
        stroke="#3D3531"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <path d="M8 46h48v12H8z" fill="#3D3531" />
      <rect x="16" y="50" width="32" height="4" rx="2" fill="#FDFDFD" opacity=".6" />
    </svg>
  );
}
