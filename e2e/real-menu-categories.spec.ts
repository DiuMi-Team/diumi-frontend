import { expect, test, type Page } from "@playwright/test";

/* 메뉴 카테고리 (CN·CD·CB·FC): 분류를 누르면 카드 목록만 바뀌고, 담은 뒤에도 그 분류가 열려 있다 */

const board = (page: Page) => page.getByRole("region", { name: "메뉴판" });
const category = (page: Page, name: string) =>
  page.getByRole("group", { name: "메뉴 분류" }).getByRole("button", { name, exact: true });

test("카페 음료 탭: ICE 전용 음료는 HOT을 누를 수 없고, 담은 뒤에도 음료 탭이 열려 있다", async ({
  page,
}) => {
  await page.goto("/cafe/real/free");
  await page.getByRole("button", { name: "매장에서 먹어요" }).click();

  // 카페 메뉴판은 신메뉴부터 열린다
  await expect(category(page, "신메뉴")).toHaveAttribute("aria-pressed", "true");
  await category(page, "음료").click();
  await expect(category(page, "음료")).toHaveAttribute("aria-pressed", "true");
  await expect(board(page).getByText("ICE 전용")).toBeVisible();

  await page.getByRole("button", { name: "ICE 전용 레몬에이드 4,800원" }).click();
  await expect(page.getByRole("heading", { name: "레몬에이드 옵션" })).toBeVisible();
  await expect(page.getByRole("button", { name: "HOT 선택할 수 없음" })).toBeDisabled();
  await expect(page.getByRole("button", { name: "ICE" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("이 음료는 차갑게만 가능해요")).toBeVisible();

  await page.getByRole("button", { name: /유료 옵션/ }).click();
  await expect(page.getByRole("group", { name: "레몬 슬라이스 추가" })).toBeVisible();
  await expect(page.getByRole("group", { name: "샷 추가" })).toHaveCount(0);
  await page.getByRole("button", { name: "유료 옵션 선택 완료" }).click();

  await page.getByRole("button", { name: /무료 옵션/ }).click();
  await expect(page.getByRole("group", { name: "단맛" })).toBeVisible();
  await expect(page.getByRole("group", { name: "커피 농도" })).toHaveCount(0);
  await page.getByRole("button", { name: "무료 옵션 선택 완료" }).click();

  // ICE가 미리 골라져 있어 바로 담을 수 있다
  await page.getByRole("button", { name: "선택 완료" }).click();
  await expect(page.getByRole("heading", { name: "메뉴를 더 담아 보세요" })).toBeVisible();
  await expect(category(page, "음료")).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("아이스 레몬에이드 Large × 1")).toBeVisible();
});

test("카페 신메뉴·디카페인 탭: 신메뉴는 다른 분류와 같은 옵션 화면, 디카페인은 안내를 보여 준다", async ({
  page,
}) => {
  await page.goto("/cafe/real/free");
  await page.getByRole("button", { name: "매장에서 먹어요" }).click();

  await page.getByRole("button", { name: "NEW 바닐라 콜드브루 5,500원" }).click();
  await expect(page.getByRole("heading", { name: "바닐라 콜드브루 옵션" })).toBeVisible();
  // 제목 바로 아래가 수량이다 (소개 줄 없음)
  await expect(page.locator("main h2 + div")).toContainText("수량");
  await page.getByRole("button", { name: "이전으로" }).click();

  await category(page, "디카페인").click();
  // 카드에는 기본 이름, 옵션 제목에는 디카페인 전체 이름
  await page.getByRole("button", { name: "디카페인 카페라떼 4,700원" }).click();
  await expect(page.getByRole("heading", { name: "디카페인 카페라떼 옵션" })).toBeVisible();
  await expect(page.getByText("카페인을 뺀 커피예요 · 일반 커피 +500원")).toBeVisible();
  await page.getByRole("button", { name: /유료 옵션/ }).click();
  await expect(page.getByRole("group", { name: "디카페인 샷 추가" })).toBeVisible();
});

test("패스트푸드 사이드 탭: 옵션이 없는 메뉴는 옵션 페이지에서 수량만 정해 담고 주문 확인에 나온다", async ({
  page,
}) => {
  await page.goto("/fastfood/real/free");
  await page.getByRole("button", { name: "매장에서 먹기" }).click();

  await expect(category(page, "추천")).toHaveAttribute("aria-pressed", "true");
  await category(page, "버거").click();
  await expect(page.getByRole("button", { name: "새우버거 4,800원" })).toBeVisible();

  await category(page, "디저트").click();
  for (const name of ["소프트콘", "선데아이스크림 플레인", "토네이도 초코쿠키", "선데 허쉬초코"]) {
    await expect(board(page).getByRole("button", { name: new RegExp(`^${name} `) })).toBeVisible();
  }

  await category(page, "사이드").click();
  await page.getByRole("button", { name: "치즈스틱 2,900원" }).click();
  await expect(page.getByRole("heading", { name: "옵션을 골라 주세요" })).toBeVisible();
  // 옵션이 없는 메뉴는 묶음 없이 수량만
  await expect(page.getByText("필수 선택")).toHaveCount(0);
  await page.getByRole("button", { name: "수량 더하기" }).click();
  await expect(page.getByText("2개", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("5,800원")).toBeVisible();
  await page.getByRole("button", { name: "장바구니에 담기" }).click();

  await expect(category(page, "사이드")).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "주문 내역 확인 후 결제하기" }).click();
  await expect(page.getByText("치즈스틱 × 2")).toBeVisible();
});

test("패스트푸드 치킨 탭: 옵션 페이지에서 조각 수·소스를 고르면 총 금액이 바로 바뀐다 (FO05)", async ({
  page,
}) => {
  await page.goto("/fastfood/real/free");
  await page.getByRole("button", { name: "매장에서 먹기" }).click();
  await category(page, "치킨").click();
  await page.getByRole("button", { name: "휠레 3,300원" }).click();

  await expect(page.getByText("3,300원부터")).toBeVisible();
  await expect(page.getByText("필수 선택")).toHaveCount(2);
  await expect(page.getByRole("button", { name: "2조각 3,300원" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.getByRole("button", { name: "스위트앤사워 기본" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  await page.getByRole("button", { name: "4조각 5,500원" }).click();
  await page.getByRole("button", { name: "허니머스타드 +0원" }).click();
  await expect(page.getByText("4조각 · 허니머스타드 · 1개")).toBeVisible();
  await expect(page.getByText("5,500원", { exact: true }).last()).toBeVisible();

  // 이전으로는 치킨 메뉴판으로 돌아간다
  await page.getByRole("button", { name: "이전으로" }).click();
  await expect(category(page, "치킨")).toHaveAttribute("aria-pressed", "true");

  await page.getByRole("button", { name: "순살치킨 11,300원" }).click();
  await page.getByRole("button", { name: "수량 더하기" }).click();
  await expect(page.getByText("R · 크리미양념 · 2팩")).toBeVisible();
  await page.getByRole("button", { name: "장바구니에 담기" }).click();
  await page.getByRole("button", { name: "주문 내역 확인 후 결제하기" }).click();
  await expect(page.getByText("순살치킨 × 2")).toBeVisible();
  await expect(page.getByText("R · 크리미양념")).toBeVisible();
});
