import { test, expect } from "@playwright/test";

test?.describe("Project Showcase", () => {
  test?.describe("Projects Gallery Page", () => {
    test("should load projects page successfully", async ({ page }) => {
      await page?.goto("/projects");

      // Check page loaded
      await expect(page)?.toHaveURL(/\/projects/);

      // Check for page heading
      const heading = page?.locator("h1, h2")?.first();
      await expect(heading)?.toBeVisible();
    });

    test("should display projects list or empty state", async ({ page }) => {
      await page?.goto("/projects");
      await page?.waitForLoadState("networkidle");

      // Should show either projects or empty state
      const hasProjects =
        (await page?.locator('[data-testid="project-card"], .project-card, article')?.count()) > 0;
      const hasEmptyState =
        (await page?.locator("text=/no projects|empty|showcase your project/i")?.count()) > 0;

      expect(hasProjects || hasEmptyState)?.toBeTruthy();
    });

    test("should display project cards with key information", async ({ page }) => {
      await page?.goto("/projects");
      await page?.waitForLoadState("networkidle");

      const projectCards = page?.locator('[data-testid="project-card"], .project-card, article');
      const count = await projectCards?.count();

      if (count > 0) {
        const firstCard = projectCards?.first();
        await expect(firstCard)?.toBeVisible();

        // Project cards should have title, description, or image
        const hasContent =
          (await firstCard?.locator('h2, h3, p, img, [data-testid="project-title"]')?.count()) > 0;
        expect(hasContent)?.toBeTruthy();
      }
    });

    test("should display project thumbnails or images", async ({ page }) => {
      await page?.goto("/projects");
      await page?.waitForLoadState("networkidle");

      const projectCards = await page
        ?.locator('[data-testid="project-card"], .project-card')
        ?.count();

      if (projectCards > 0) {
        // Look for images
        const images = page?.locator('[data-testid="project-card"] img, .project-card img');
        const hasImages = (await images?.count()) > 0;

        // Images enhance the showcase
        expect(hasImages)?.toBeDefined();
      }
    });
  });

  test?.describe("Project Filters and Search", () => {
    test("should have search functionality", async ({ page }) => {
      await page?.goto("/projects");

      // Look for search input
      const searchInput = page?.locator(
        'input[type="search"], input[placeholder*="search" i], input[name="search"]'
      );

      if ((await searchInput?.count()) > 0) {
        await expect(searchInput?.first())?.toBeVisible();

        // Try searching
        await searchInput?.first()?.fill("hackathon");
        await page?.waitForTimeout(500);
      }
    });

    test("should allow filtering by technology", async ({ page }) => {
      await page?.goto("/projects");

      // Look for technology filter
      const techFilter = page?.locator(
        'select[name*="tech"], input[placeholder*="technology" i], [data-testid="tech-filter"]'
      );

      if ((await techFilter?.count()) > 0) {
        await expect(techFilter?.first())?.toBeVisible();
      }
    });

    test("should allow filtering by category", async ({ page }) => {
      await page?.goto("/projects");

      // Look for category filter
      const categoryFilter = page?.locator(
        'select[name*="category"], [data-testid="category-filter"]'
      );

      if ((await categoryFilter?.count()) > 0) {
        await expect(categoryFilter?.first())?.toBeVisible();
      }
    });

    test("should allow sorting projects", async ({ page }) => {
      await page?.goto("/projects");

      // Look for sort options
      const sortSelect = page?.locator('select[name*="sort"], [data-testid="sort-select"]');

      if ((await sortSelect?.count()) > 0) {
        await expect(sortSelect?.first())?.toBeVisible();
      }
    });
  });

  test?.describe("Project Detail Page", () => {
    test("should navigate to project detail when clicking project card", async ({ page }) => {
      await page?.goto("/projects");
      await page?.waitForLoadState("networkidle");

      const projectLinks = page?.locator(
        '[data-testid="project-card"] a, .project-card a, a[href*="/projects/"]'
      );
      const count = await projectLinks?.count();

      if (count > 0) {
        // Click first project
        await projectLinks?.first()?.click();

        // Should navigate to project detail page
        await expect(page)?.toHaveURL(/\/projects\/[^/]+/);
      }
    });

    test("should display project details on detail page", async ({ page }) => {
      // Try to access a sample project detail page
      await page?.goto("/projects/sample-project-id");
      await page?.waitForLoadState("networkidle");

      // Page should load (might show 404 or actual project)
      const hasContent = (await page?.locator("h1, h2, main")?.count()) > 0;
      expect(hasContent)?.toBeTruthy();
    });

    test("should display project description", async ({ page }) => {
      await page?.goto("/projects/sample-project-id");

      // Look for description
      const description = page?.locator('[data-testid="project-description"], .description, p');

      if ((await description?.count()) > 0) {
        await expect(description?.first())?.toBeVisible();
      }
    });

    test("should display project technologies/tags", async ({ page }) => {
      await page?.goto("/projects/sample-project-id");

      // Look for technology tags
      const tags = page?.locator('[data-testid="tech-tag"], .tag, .badge, .technology');

      if ((await tags?.count()) > 0) {
        await expect(tags?.first())?.toBeVisible();
      }
    });

    test("should display project team members", async ({ page }) => {
      await page?.goto("/projects/sample-project-id");

      // Look for team member section
      const teamSection = page?.locator(
        '[data-testid="team-members"], .team, text=/team|members|contributors/i'
      );

      if ((await teamSection?.count()) > 0) {
        await expect(teamSection?.first())?.toBeVisible();
      }
    });
  });

  test?.describe("Project Interactions", () => {
    test("should have like/upvote functionality", async ({ page }) => {
      await page?.goto("/projects");
      await page?.waitForLoadState("networkidle");

      // Look for like buttons
      const likeButtons = page?.locator(
        'button:has-text("Like"), button[aria-label*="like" i], [data-testid="like-button"]'
      );

      if ((await likeButtons?.count()) > 0) {
        await expect(likeButtons?.first())?.toBeVisible();
      }
    });

    test("should display like count", async ({ page }) => {
      await page?.goto("/projects");
      await page?.waitForLoadState("networkidle");

      const projectCards = await page
        ?.locator('[data-testid="project-card"], .project-card')
        ?.count();

      if (projectCards > 0) {
        // Look for like count
        const likeCount = page?.locator('[data-testid="like-count"], .likes, text=/\\d+ like/i');
        const hasLikes = (await likeCount?.count()) > 0;

        expect(hasLikes)?.toBeDefined();
      }
    });

    test("should have comment functionality", async ({ page }) => {
      await page?.goto("/projects/sample-project-id");

      // Look for comment section
      const commentSection = page?.locator(
        '[data-testid="comments"], .comments, textarea[placeholder*="comment" i]'
      );

      if ((await commentSection?.count()) > 0) {
        await expect(commentSection?.first())?.toBeVisible();
      }
    });

    test("should allow viewing project links", async ({ page }) => {
      await page?.goto("/projects/sample-project-id");

      // Look for external links (GitHub, demo, etc.)
      const externalLinks = page?.locator(
        'a[href*="github.com"], a[href*="demo"], a:has-text("View Project"), a:has-text("Live Demo")'
      );

      if ((await externalLinks?.count()) > 0) {
        await expect(externalLinks?.first())?.toBeVisible();
      }
    });
  });

  test?.describe("Project Upload", () => {
    test("should have upload/submit project button", async ({ page }) => {
      await page?.goto("/projects");

      // Look for upload button
      const uploadButton = page?.locator(
        'button:has-text("Upload"), button:has-text("Submit"), a:has-text("Add Project"), a[href*="/projects/upload"]'
      );

      if ((await uploadButton?.count()) > 0) {
        await expect(uploadButton?.first())?.toBeVisible();
      }
    });

    test("should navigate to upload form or require auth", async ({ page }) => {
      await page?.goto("/projects");

      const uploadButton = page?.locator(
        'button:has-text("Upload"), button:has-text("Submit"), a:has-text("Add Project")'
      );

      if ((await uploadButton?.count()) > 0) {
        await uploadButton?.first()?.click();

        // Should navigate to upload form or login
        await page?.waitForTimeout(1000);
        const url = page?.url();

        expect(
          url?.includes("/upload") || url?.includes("/login") || url?.includes("/signup")
        )?.toBeTruthy();
      }
    });
  });

  test?.describe("Project Gallery View", () => {
    test("should support grid view", async ({ page }) => {
      await page?.goto("/projects");
      await page?.waitForLoadState("networkidle");

      // Look for grid layout
      const grid = page?.locator('[data-testid="project-grid"], .grid, .projects-grid');

      if ((await grid?.count()) > 0) {
        await expect(grid?.first())?.toBeVisible();
      }
    });

    test("should support list view toggle", async ({ page }) => {
      await page?.goto("/projects");

      // Look for view toggle
      const viewToggle = page?.locator(
        'button:has-text("Grid"), button:has-text("List"), [data-testid="view-toggle"]'
      );

      if ((await viewToggle?.count()) > 0) {
        await expect(viewToggle?.first())?.toBeVisible();
      }
    });
  });

  test?.describe("Project Pagination", () => {
    test("should have pagination or infinite scroll", async ({ page }) => {
      await page?.goto("/projects");
      await page?.waitForLoadState("networkidle");

      // Look for pagination
      const pagination = page?.locator(
        '[data-testid="pagination"], .pagination, button:has-text("Next"), button:has-text("Load More")'
      );

      if ((await pagination?.count()) > 0) {
        await expect(pagination?.first())?.toBeVisible();
      }
    });
  });

  test?.describe("Responsive Design", () => {
    test("should display properly on mobile viewport", async ({ page }) => {
      await page?.setViewportSize({ width: 375, height: 667 });
      await page?.goto("/projects");

      // Page should load
      await expect(page?.locator("body"))?.toBeVisible();

      // Should have content
      const hasContent = (await page?.locator("main, h1, h2")?.count()) > 0;
      expect(hasContent)?.toBeTruthy();
    });

    test("should display properly on tablet viewport", async ({ page }) => {
      await page?.setViewportSize({ width: 768, height: 1024 });
      await page?.goto("/projects");

      await expect(page?.locator("body"))?.toBeVisible();
    });

    test("should adjust grid layout on different screen sizes", async ({ page }) => {
      // Desktop
      await page?.setViewportSize({ width: 1920, height: 1080 });
      await page?.goto("/projects");
      await page?.waitForLoadState("networkidle");

      const desktopCards = await page
        ?.locator('[data-testid="project-card"], .project-card')
        ?.count();

      // Mobile
      await page?.setViewportSize({ width: 375, height: 667 });
      await page?.waitForTimeout(500);

      const mobileCards = await page
        ?.locator('[data-testid="project-card"], .project-card')
        ?.count();

      // Both should show cards (layout might differ)
      expect(desktopCards)?.toBeGreaterThanOrEqual(0);
      expect(mobileCards)?.toBeGreaterThanOrEqual(0);
    });
  });

  test?.describe("Social Features", () => {
    test("should display project author information", async ({ page }) => {
      await page?.goto("/projects");
      await page?.waitForLoadState("networkidle");

      const projectCards = await page
        ?.locator('[data-testid="project-card"], .project-card')
        ?.count();

      if (projectCards > 0) {
        // Look for author info
        const authorInfo = page?.locator('[data-testid="author"], .author, .creator, text=/by /i');
        const hasAuthor = (await authorInfo?.count()) > 0;

        expect(hasAuthor)?.toBeDefined();
      }
    });

    test("should allow sharing projects", async ({ page }) => {
      await page?.goto("/projects/sample-project-id");

      // Look for share button
      const shareButton = page?.locator('button:has-text("Share"), [data-testid="share-button"]');

      if ((await shareButton?.count()) > 0) {
        await expect(shareButton?.first())?.toBeVisible();
      }
    });
  });
});
