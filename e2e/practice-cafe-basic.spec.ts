import { expect, test, type Page } from "@playwright/test";
import {
  expectSeniorFriendly,
  practiceAlert,
  pressDimmed,
  startMission,
  target,
} from "./practice-helpers";

/** 카페 기본 미션(PC01~PC12)에서 차례로 누를 곳과 그 화면의 안내 문구 */
const WALKTHROUGH = [
  { guide: "포장해서 갈래요를 눌러 보세요", press: "포장해서 갈래요" },
  { guide: "아메리카노를 눌러 보세요", press: "아메리카노 3,200원" },
  { guide: "따뜻하게(HOT)를 눌러 보세요", press: "따뜻하게 HOT" },
  { guide: "선택 완료를 눌러 보세요", press: "선택 완료 · 3,200원" },
  { guide: "결제하기를 눌러 보세요", press: "결제하기" },
  { guide: "주문 내역을 확인하고 다음을 눌러 보세요", press: "다음" },
  { guide: "적립·쿠폰 없이 진행을 눌러 보세요", press: "적립·쿠폰 없이 진행" },
  { guide: "신용·체크카드를 눌러 보세요", press: "신용·체크카드" },
  { guide: "카드를 넣었어요를 눌러 보세요", press: "카드를 넣었어요" },
  { guide: "대기번호를 확인하고 확인을 눌러 보세요", press: "확인" },
];

async function startBasic(page: Page) {
  await startMission(page, "/cafe/practice/basic");
}

test("모드 선택에서 연습모드 → 미션 선택 → 카페 기본 미션으로 들어간다", async ({ page }) => {
  await page.goto("/cafe");
  await page.getByRole("link", { name: "연습모드 시작하기" }).click();
  await expect(page).toHaveURL("/cafe/practice");
  await expect(page.getByRole("heading", { name: "어떤 연습을 해볼까요?" })).toBeVisible();

  await page.getByRole("link", { name: /아메리카노 1잔 담기/ }).click();
  await expect(page).toHaveURL("/cafe/practice/basic");
  await expect(page.getByText("카드로 결제하기")).toBeVisible();

  await page.getByRole("link", { name: "이전으로" }).click();
  await expect(page).toHaveURL("/cafe/practice");
});

test("안내를 따라 처음부터 끝까지 완주하고 3,200원을 결제한다", async ({ page }) => {
  await startBasic(page);

  for (const [index, { guide, press }] of WALKTHROUGH.entries()) {
    await expect(page.getByText(guide)).toBeVisible();
    await expect(target(page)).toHaveCount(1);
    await expect(target(page)).toHaveAccessibleName(press);

    if (index === 5) {
      await expect(page.getByRole("list", { name: "주문 내역" })).toContainText(
        "HOT · Regular · 포장",
      );
      await expect(page.getByText("결제 금액")).toBeVisible();
      await expect(page.locator("main")).toContainText("3,200원");
    }
    if (index === 9) await expect(page.getByText("134")).toBeVisible();

    await target(page).click();
  }

  await expect(page.getByRole("heading", { name: "연습을 마쳤어요!" })).toBeVisible();
  await expect(page.getByRole("list", { name: "연습한 내용" })).toContainText("카드 결제 3,200원");

  await page.getByRole("link", { name: "한 번 더 연습" }).click();
  await expect(page).toHaveURL("/cafe/practice");
});

test("눌러야 할 곳만 강조하고 나머지는 흐리게 보인다", async ({ page }) => {
  await startBasic(page);

  const highlighted = target(page);
  await expect(highlighted).toHaveCSS("outline-style", "solid");
  // 강조 테두리는 1.5초마다 깜빡여서 투명도만 바뀐다. 색은 주황(245, 166, 91)이다
  await expect(highlighted).toHaveCSS("outline-color", /^rgba?\(245, 166, 91/);
  await expect(highlighted).toHaveCSS("outline-width", "4px");

  const dimmed = page.getByRole("button", { name: "매장에서 먹어요" });
  await expect(dimmed).toHaveAttribute("aria-disabled", "true");
  await expect(dimmed).toHaveCSS("opacity", "0.45");
});

test("강조 테두리는 1.5초 간격으로 깜빡인다", async ({ page }) => {
  await startBasic(page);
  await expect(target(page)).toHaveCSS("animation-duration", "1.5s");
  await expect(target(page)).toHaveCSS("animation-iteration-count", "infinite");
});

test("기기의 동작 줄이기 설정이 켜져 있어도 깜빡임과 눌림 효과가 그대로다", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await startBasic(page);
  await expect(target(page)).toHaveCSS("animation-name", "practice-pulse");

  // 누르고 있는 동안 버튼이 살짝 작아진다
  const box = (await target(page).boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await expect(target(page)).toHaveCSS("transform", "matrix(0.97, 0, 0, 0.97, 0, 0)");
  await page.mouse.up();
});

test("다른 곳을 누르면 빨간 안내가 뜨고 선택은 바뀌지 않는다", async ({ page }) => {
  await startBasic(page);

  await pressDimmed(page, "매장에서 먹어요");
  const alert = practiceAlert(page);
  await expect(alert).toContainText(
    "다른 곳을 눌렀어요. 주황 테두리의 포장해서 갈래요를 눌러 보세요",
  );
  await expect(alert).toContainText("선택은 바뀌지 않았어요");
  await expect(page.getByText("1단계 / 총 3단계")).toBeVisible();

  await target(page).click();
  await expect(alert).toHaveCount(0);
  await expect(page.getByText("아메리카노를 눌러 보세요")).toBeVisible();
});

test("이전으로는 한 단계 전으로 돌아가고 그 단계의 선택도 되돌린다", async ({ page }) => {
  await startBasic(page);
  for (const { press } of WALKTHROUGH.slice(0, 4)) {
    await page.getByRole("button", { name: press, exact: true }).click();
  }
  await expect(page.getByText("아메리카노 HOT · Regular × 1")).toBeVisible();

  await page.getByRole("button", { name: "이전으로" }).click();
  await expect(page.getByText("선택 완료를 눌러 보세요")).toBeVisible();

  await page.getByRole("button", { name: "이전으로" }).click();
  await expect(page.getByText("따뜻하게(HOT)를 눌러 보세요")).toBeVisible();
  await expect(page.getByRole("button", { name: "따뜻하게 HOT" })).not.toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test("처음으로를 누르면 확인 창이 뜨고, 계속하거나 홈으로 갈 수 있다", async ({ page }) => {
  await startBasic(page);
  await page.getByRole("button", { name: "처음으로" }).click();

  const dialog = page.getByRole("dialog", { name: "연습을 그만할까요?" });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "계속 연습하기" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByText("포장해서 갈래요를 눌러 보세요")).toBeVisible();

  await page.getByRole("button", { name: "처음으로" }).click();
  await dialog.getByRole("button", { name: "처음으로 가기" }).click();
  await expect(page).toHaveURL("/");
});

test("모든 단계에서 글자는 16px 이상, 터치 영역은 48px 이상이고 가로로 넘치지 않는다", async ({
  page,
}) => {
  await startBasic(page);

  for (const { guide } of WALKTHROUGH) {
    await expect(page.getByText(guide)).toBeVisible();
    await expectSeniorFriendly(page);
    await target(page).click();
  }
});
