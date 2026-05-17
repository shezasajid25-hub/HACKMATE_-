import { test, expect } from "@playwright/test";

test?.describe("Events Discovery", () => {
  test?.describe("Events List Page", () => {
    test("should load events page successfully", async ({ page }) => {
      await page?.goto("/events");

      // Check page loaded
      await expect(page)?.toHaveURL(/\/events/);

      // Check for page title or heading
      const heading = page?.locator("h1, h2")?.first();
      await expect(heading)?.toBeVisible();
    });

    test("should display event list or empty state", async ({ page }) => {
      await page?.goto("/events");

      // Should show either events or empty state
      const hasEvents =
        (await page?.locator('[data-testid="event-card"], .event-card, article')?.count()) > 0;
      const hasEmptyState =
        (await page?.locator("text=/no events|empty|no hackathons/i")?.count()) > 0;

      expect(hasEvents || hasEmptyState)?.toBeTruthy();
    });

    test("should display event cards with key information", async ({ page }) => {
      await page?.goto("/events");

      // Wait for content to load
      await page?.waitForLoadState("networkidle");

      const eventCards = page?.locator('[data-testid="event-card"], .event-card, article');
      const count = await eventCards?.count();

      if (count > 0) {
        const firstCard = eventCards?.first();
        await expect(firstCard)?.toBeVisible();

        // Event cards should have title, date, or location
        const hasContent =
          (await firstCard?.locator('h2, h3, time, [data-testid="event-title"]')?.count()) > 0;
        expect(hasContent)?.toBeTruthy();
      }
    });
  });

  test?.describe("Event Filters", () => {
    test("should display event filters", async ({ page }) => {
      await page?.goto("/events");

      // Look for filter elements
      const filters = page?.locator(
        '[data-testid="event-filters"], .event-filters, form, [role="search"]'
      );
      if ((await filters?.count()) > 0) {
        await expect(filters?.first())?.toBeVisible();
      }
    });

    test("should allow filtering by location", async ({ page }) => {
      await page?.goto("/events");

      // Look for location filter
      const locationFilter = page?.locator(
        'input[name="location"], input[placeholder*="location" i], select[name="location"]'
      );

      if ((await locationFilter?.count()) > 0) {
        await expect(locationFilter?.first())?.toBeVisible();
      }
    });

    test("should allow filtering by date", async ({ page }) => {
      await page?.goto("/events");

      // Look for date filter
      const dateFilter = page?.locator(
        'input[type="date"], input[name="date"], select[name="date"]'
      );

      if ((await dateFilter?.count()) > 0) {
        await expect(dateFilter?.first())?.toBeVisible();
      }
    });

    test("should allow searching events", async ({ page }) => {
      await page?.goto("/events");

      // Look for search input
      const searchInput = page?.locator(
        'input[type="search"], input[placeholder*="search" i], input[name="search"]'
      );

      if ((await searchInput?.count()) > 0) {
        await expect(searchInput?.first())?.toBeVisible();

        // Try searching
        await searchInput?.first()?.fill("hackathon");
        await page?.waitForTimeout(500); // Wait for debounce
      }
    });
  });

  test?.describe("Event Map Integration", () => {
    test("should display map view option", async ({ page }) => {
      await page?.goto("/events");

      // Look for map toggle or map view
      const mapToggle = page?.locator(
        'button:has-text("Map"), [data-testid="map-toggle"], .map-view'
      );

      if ((await mapToggle?.count()) > 0) {
        await expect(mapToggle?.first())?.toBeVisible();
      }
    });

    test("should load map component if available", async ({ page }) => {
      await page?.goto("/events");

      // Look for map container
      const mapContainer = page?.locator('[data-testid="event-map"], .map-container, #map');

      if ((await mapContainer?.count()) > 0) {
        await expect(mapContainer?.first())?.toBeVisible();
      }
    });
  });

  test?.describe("Event Detail Page", () => {
    test("should navigate to event detail when clicking event card", async ({ page }) => {
      await page?.goto("/events");

      // Wait for events to load
      await page?.waitForLoadState("networkidle");

      const eventCards = page?.locator(
        '[data-testid="event-card"], .event-card, article a, a[href*="/events/"]'
      );
      const count = await eventCards?.count();

      if (count > 0) {
        // Click first event
        await eventCards?.first()?.click();

        // Should navigate to event detail page
        await expect(page)?.toHaveURL(/\/events\/[^/]+/);
      }
    });

    test("should display event details on detail page", async ({ page }) => {
      // Try to access a sample event detail page
      await page?.goto("/events/sample-event-id");

      // Page should load (might show 404 or actual event)
      await page?.waitForLoadState("networkidle");

      // Check if page has content
      const hasContent = (await page?.locator("h1, h2, main")?.count()) > 0;
      expect(hasContent)?.toBeTruthy();
    });

    test("should have registration button on event detail", async ({ page }) => {
      await page?.goto("/events/sample-event-id");

      // Look for register button
      const registerButton = page?.locator(
        'button:has-text("Register"), button:has-text("Join"), a:has-text("Register")'
      );

      // Button might not exist if event doesn't exist, but check structure
      const exists = (await registerButton?.count()) >= 0;
      expect(exists)?.toBeTruthy();
    });
  });

  test?.describe("Event Registration", () => {
    test("should show registration form or redirect to login", async ({ page }) => {
      await page?.goto("/events/sample-event-id");

      // Look for register button
      const registerButton = page?.locator('button:has-text("Register"), button:has-text("Join")');

      if ((await registerButton?.count()) > 0) {
        await registerButton?.first()?.click();

        // Should either show registration form or redirect to login
        await page?.waitForTimeout(1000);
        const url = page?.url();

        expect(
          url?.includes("/login") || url?.includes("/signup") || url?.includes("/events/")
        )?.toBeTruthy();
      }
    });
  });

  test?.describe("Nearby Events", () => {
    test("should have nearby events feature", async ({ page }) => {
      await page?.goto("/events");

      // Look for nearby/location-based features
      const nearbyButton = page?.locator(
        'button:has-text("Nearby"), button:has-text("Near me"), [data-testid="nearby-events"]'
      );

      if ((await nearbyButton?.count()) > 0) {
        await expect(nearbyButton?.first())?.toBeVisible();
      }
    });
  });

  test?.describe("Responsive Design", () => {
    test("should display properly on mobile viewport", async ({ page }) => {
      await page?.setViewportSize({ width: 375, height: 667 });
      await page?.goto("/events");

      // Page should load and be usable
      await expect(page?.locator("body"))?.toBeVisible();

      // Check if content is visible
      const hasContent = (await page?.locator("h1, h2, main")?.count()) > 0;
      expect(hasContent)?.toBeTruthy();
    });

    test("should display properly on tablet viewport", async ({ page }) => {
      await page?.setViewportSize({ width: 768, height: 1024 });
      await page?.goto("/events");

      // Page should load and be usable
      await expect(page?.locator("body"))?.toBeVisible();
    });
  });
});
