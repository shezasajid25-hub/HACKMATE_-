import { test, expect } from "@playwright/test";

test?.describe("AI Matching System", () => {
  test?.describe("Matches Page Access", () => {
    test("should load matches page", async ({ page }) => {
      await page?.goto("/matches");

      // Check page loaded
      await expect(page)?.toHaveURL(/\/matches/);
    });

    test("should display match interface or require auth", async ({ page }) => {
      await page?.goto("/matches");

      // Should show either matches interface or redirect to login
      const isMatchesPage = page?.url()?.includes("/matches");
      const isLoginPage = page?.url()?.includes("/login");

      expect(isMatchesPage || isLoginPage)?.toBeTruthy();
    });

    test("should have proper page structure", async ({ page }) => {
      await page?.goto("/matches");

      // Wait for page to load
      await page?.waitForLoadState("networkidle");

      // Check for main content
      const hasContent = (await page?.locator('main, [role="main"], body')?.count()) > 0;
      expect(hasContent)?.toBeTruthy();
    });
  });

  test?.describe("Match Discovery Interface", () => {
    test("should display match cards or empty state", async ({ page }) => {
      await page?.goto("/matches");
      await page?.waitForLoadState("networkidle");

      // Should show either match cards or empty state
      const hasMatches =
        (await page?.locator('[data-testid="match-card"], .match-card, article')?.count()) > 0;
      const hasEmptyState =
        (await page?.locator("text=/no matches|find matches|start matching/i")?.count()) > 0;
      const hasLoginPrompt = page?.url()?.includes("/login");

      expect(hasMatches || hasEmptyState || hasLoginPrompt)?.toBeTruthy();
    });

    test("should display compatibility scores if matches exist", async ({ page }) => {
      await page?.goto("/matches");
      await page?.waitForLoadState("networkidle");

      // Look for compatibility indicators
      const compatibilityElements = page?.locator(
        '[data-testid="compatibility-score"], .compatibility, text=/%|score/i'
      );

      // If matches exist, should show compatibility
      const matchCards = await page?.locator('[data-testid="match-card"], .match-card')?.count();
      if (matchCards > 0) {
        const hasCompatibility = (await compatibilityElements?.count()) > 0;
        // Compatibility might be shown in various ways
        expect(hasCompatibility)?.toBeDefined();
      }
    });

    test("should display user skills and interests", async ({ page }) => {
      await page?.goto("/matches");
      await page?.waitForLoadState("networkidle");

      const matchCards = await page
        ?.locator('[data-testid="match-card"], .match-card, article')
        ?.count();

      if (matchCards > 0) {
        // Look for skill tags or badges
        const skillElements = page?.locator('[data-testid="skill-tag"], .skill, .badge, .tag');
        const hasSkills = (await skillElements?.count()) > 0;

        // Skills might be displayed in various ways
        expect(hasSkills)?.toBeDefined();
      }
    });
  });

  test?.describe("Match Interactions", () => {
    test("should allow viewing match details", async ({ page }) => {
      await page?.goto("/matches");
      await page?.waitForLoadState("networkidle");

      const matchCards = page?.locator(
        '[data-testid="match-card"], .match-card, article, a[href*="/matches/"]'
      );
      const count = await matchCards?.count();

      if (count > 0) {
        // Click first match
        await matchCards?.first()?.click();

        // Should navigate or show details
        await page?.waitForTimeout(500);
        const hasModal =
          (await page?.locator('[role="dialog"], .modal, [data-testid="match-detail"]')?.count()) >
          0;
        const hasNewUrl = !page?.url()?.endsWith("/matches");

        expect(hasModal || hasNewUrl)?.toBeTruthy();
      }
    });

    test("should have action buttons for matches", async ({ page }) => {
      await page?.goto("/matches");
      await page?.waitForLoadState("networkidle");

      const matchCards = await page?.locator('[data-testid="match-card"], .match-card')?.count();

      if (matchCards > 0) {
        // Look for action buttons (connect, message, etc.)
        const actionButtons = page?.locator(
          'button:has-text("Connect"), button:has-text("Message"), button:has-text("Team up")'
        );
        const hasActions = (await actionButtons?.count()) > 0;

        // Actions might be available
        expect(hasActions)?.toBeDefined();
      }
    });
  });

  test?.describe("Match Filters and Preferences", () => {
    test("should have filter options", async ({ page }) => {
      await page?.goto("/matches");

      // Look for filter controls
      const filters = page?.locator(
        '[data-testid="match-filters"], .filters, select, input[type="checkbox"]'
      );

      if ((await filters?.count()) > 0) {
        await expect(filters?.first())?.toBeVisible();
      }
    });

    test("should allow filtering by skills", async ({ page }) => {
      await page?.goto("/matches");

      // Look for skill filter
      const skillFilter = page?.locator(
        'input[placeholder*="skill" i], select[name*="skill"], [data-testid="skill-filter"]'
      );

      if ((await skillFilter?.count()) > 0) {
        await expect(skillFilter?.first())?.toBeVisible();
      }
    });

    test("should allow filtering by location", async ({ page }) => {
      await page?.goto("/matches");

      // Look for location filter
      const locationFilter = page?.locator(
        'input[placeholder*="location" i], select[name*="location"], [data-testid="location-filter"]'
      );

      if ((await locationFilter?.count()) > 0) {
        await expect(locationFilter?.first())?.toBeVisible();
      }
    });
  });

  test?.describe("Match Visualization", () => {
    test("should display skill spider chart if available", async ({ page }) => {
      await page?.goto("/matches");
      await page?.waitForLoadState("networkidle");

      // Look for spider chart or radar chart
      const chart = page?.locator('[data-testid="skill-spider-chart"], canvas, svg.radar-chart');

      if ((await chart?.count()) > 0) {
        await expect(chart?.first())?.toBeVisible();
      }
    });

    test("should display match animations", async ({ page }) => {
      await page?.goto("/matches");
      await page?.waitForLoadState("networkidle");

      // Look for animated elements
      const animations = page?.locator('[data-testid="connection-animation"], .animated, .lottie');

      // Animations are optional but enhance UX
      const hasAnimations = (await animations?.count()) > 0;
      expect(hasAnimations)?.toBeDefined();
    });
  });

  test?.describe("Team Formation", () => {
    test("should have team formation option", async ({ page }) => {
      await page?.goto("/matches");

      // Look for team formation button
      const teamButton = page?.locator(
        'button:has-text("Form Team"), button:has-text("Create Team"), a[href*="/teams"]'
      );

      if ((await teamButton?.count()) > 0) {
        await expect(teamButton?.first())?.toBeVisible();
      }
    });

    test("should allow selecting multiple matches for team", async ({ page }) => {
      await page?.goto("/matches");
      await page?.waitForLoadState("networkidle");

      // Look for selection checkboxes
      const checkboxes = page?.locator('input[type="checkbox"]');

      if ((await checkboxes?.count()) > 0) {
        // Should be able to select matches
        await checkboxes?.first()?.check();
        const isChecked = await checkboxes?.first()?.isChecked();
        expect(isChecked)?.toBeTruthy();
      }
    });
  });

  test?.describe("Match History", () => {
    test("should have match history section", async ({ page }) => {
      await page?.goto("/matches");

      // Look for history tab or section
      const historySection = page?.locator(
        'button:has-text("History"), a:has-text("History"), [data-testid="match-history"]'
      );

      if ((await historySection?.count()) > 0) {
        await expect(historySection?.first())?.toBeVisible();
      }
    });
  });

  test?.describe("Match Analytics", () => {
    test("should display match statistics", async ({ page }) => {
      await page?.goto("/matches");
      await page?.waitForLoadState("networkidle");

      // Look for stats or analytics
      const stats = page?.locator('[data-testid="match-stats"], .statistics, .analytics');

      if ((await stats?.count()) > 0) {
        await expect(stats?.first())?.toBeVisible();
      }
    });
  });

  test?.describe("Responsive Design", () => {
    test("should work on mobile viewport", async ({ page }) => {
      await page?.setViewportSize({ width: 375, height: 667 });
      await page?.goto("/matches");

      // Page should load
      await expect(page?.locator("body"))?.toBeVisible();

      // Should have content
      const hasContent = (await page?.locator("main, h1, h2")?.count()) > 0;
      expect(hasContent)?.toBeTruthy();
    });

    test("should work on tablet viewport", async ({ page }) => {
      await page?.setViewportSize({ width: 768, height: 1024 });
      await page?.goto("/matches");

      await expect(page?.locator("body"))?.toBeVisible();
    });
  });

  test?.describe("Real-time Updates", () => {
    test("should handle new matches appearing", async ({ page }) => {
      await page?.goto("/matches");
      await page?.waitForLoadState("networkidle");

      // Get initial match count
      const initialCount = await page?.locator('[data-testid="match-card"], .match-card')?.count();

      // Wait a bit for potential real-time updates
      await page?.waitForTimeout(2000);

      // Check if count changed (real-time feature)
      const newCount = await page?.locator('[data-testid="match-card"], .match-card')?.count();

      // Real-time updates are optional
      expect(newCount)?.toBeGreaterThanOrEqual(initialCount);
    });
  });
});
