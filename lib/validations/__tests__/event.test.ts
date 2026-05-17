import {
  createEventSchema,
  updateEventSchema,
  getEventsQuerySchema,
  registerForEventSchema,
  updateRegistrationSchema,
} from "../event";
import { EventStatus, RegistrationStatus } from "@prisma/client";
import { describe, it, expect } from "@jest/globals";

describe("Event Validation Schemas", () => {
  describe("createEventSchema", () => {
    it("should validate valid event creation", () => {
      const validEvent = {
        title: "Hackathon 2024",
        description: "Annual hackathon event for developers",
        organizerName: "Tech Corp",
        organizerEmail: "contact@techcorp.com",
        startDate: new Date("2024-12-01"),
        endDate: new Date("2024-12-03"),
        city: "San Francisco",
        latitude: 37.7749,
        longitude: -122.4194,
        maxParticipants: 100,
        registrationDeadline: new Date("2024-11-25"),
      };

      const result = createEventSchema?.safeParse(validEvent);
      expect(result?.success)?.toBe(true);
    });

    it("should reject title that is too short", () => {
      const invalidEvent = {
        title: "AB",
        description: "Test event description that is long enough",
        organizerName: "Organizer",
        startDate: new Date("2024-12-01"),
        endDate: new Date("2024-12-03"),
      };

      const result = createEventSchema?.safeParse(invalidEvent);
      expect(result?.success)?.toBe(false);
    });

    it("should reject end date before start date", () => {
      const invalidEvent = {
        title: "Test Event",
        description: "Test description that is long enough",
        organizerName: "Organizer",
        startDate: new Date("2024-12-03"),
        endDate: new Date("2024-12-01"),
      };

      const result = createEventSchema?.safeParse(invalidEvent);
      expect(result?.success)?.toBe(false);
    });

    it("should reject invalid event status", () => {
      const invalidEvent = {
        title: "Test Event",
        description: "Test description that is long enough",
        organizerName: "Organizer",
        startDate: new Date("2024-12-01"),
        endDate: new Date("2024-12-03"),
        status: "INVALID_STATUS",
      };

      const result = createEventSchema?.safeParse(invalidEvent);
      expect(result?.success)?.toBe(false);
    });

    it("should accept event with minimal required fields", () => {
      const minimalEvent = {
        title: "Test Event",
        description: "Test description that is long enough",
        organizerName: "Organizer",
        startDate: new Date("2024-12-01"),
        endDate: new Date("2024-12-03"),
      };

      const result = createEventSchema?.safeParse(minimalEvent);
      expect(result?.success)?.toBe(true);
    });

    it("should reject negative max participants", () => {
      const invalidEvent = {
        title: "Test Event",
        description: "Test description that is long enough",
        organizerName: "Organizer",
        startDate: new Date("2024-12-01"),
        endDate: new Date("2024-12-03"),
        maxParticipants: -10,
      };

      const result = createEventSchema?.safeParse(invalidEvent);
      expect(result?.success)?.toBe(false);
    });

    it("should validate latitude and longitude ranges", () => {
      const invalidEvent = {
        title: "Test Event",
        description: "Test description that is long enough",
        organizerName: "Organizer",
        startDate: new Date("2024-12-01"),
        endDate: new Date("2024-12-03"),
        latitude: 100, // Invalid: > 90
        longitude: -122.4194,
      };

      const result = createEventSchema?.safeParse(invalidEvent);
      expect(result?.success)?.toBe(false);
    });
  });

  describe("updateEventSchema", () => {
    it("should validate partial event update", () => {
      const validUpdate = {
        title: "Updated Event Title",
        description: "Updated description",
      };

      const result = updateEventSchema?.safeParse(validUpdate);
      expect(result?.success)?.toBe(true);
    });

    it("should accept empty update object", () => {
      const result = updateEventSchema?.safeParse({});
      expect(result?.success)?.toBe(true);
    });

    it("should validate date updates", () => {
      const validUpdate = {
        startDate: new Date("2024-12-01"),
        endDate: new Date("2024-12-03"),
      };

      const result = updateEventSchema?.safeParse(validUpdate);
      expect(result?.success)?.toBe(true);
    });
  });

  describe("getEventsQuerySchema", () => {
    it("should validate valid query parameters", () => {
      const validQuery = {
        page: "1",
        limit: "20",
        status: EventStatus?.UPCOMING,
        startDate: "2024-12-01T00:00:00.000Z",
        endDate: "2024-12-31T23:59:59.999Z",
        latitude: "37.7749",
        longitude: "-122.4194",
        radius: "50",
      };

      const result = getEventsQuerySchema?.safeParse(validQuery);
      expect(result?.success)?.toBe(true);
      if (result?.success) {
        expect(result?.data?.page)?.toBe(1);
        expect(result?.data?.limit)?.toBe(20);
        expect(result?.data?.latitude)?.toBe(37.7749);
        expect(result?.data?.longitude)?.toBe(-122.4194);
        expect(result?.data?.radius)?.toBe(50);
      }
    });

    it("should use default values", () => {
      const result = getEventsQuerySchema?.safeParse({});
      expect(result?.success)?.toBe(true);
    });

    it("should reject invalid page number", () => {
      const invalidQuery = {
        page: "invalid",
      };

      const result = getEventsQuerySchema?.safeParse(invalidQuery);
      expect(result?.success)?.toBe(false);
    });

    it("should accept valid coordinates", () => {
      const validQuery = {
        latitude: "37.7749",
        longitude: "-122.4194",
      };

      const result = getEventsQuerySchema?.safeParse(validQuery);
      expect(result?.success)?.toBe(true);
    });
  });

  describe("registerForEventSchema", () => {
    it("should validate valid registration", () => {
      const validRegistration = {
        eventId: "123e4567-e89b-12d3-a456-426614174000",
      };

      const result = registerForEventSchema?.safeParse(validRegistration);
      expect(result?.success)?.toBe(true);
    });

    it("should reject invalid UUID", () => {
      const invalidRegistration = {
        eventId: "not-a-uuid",
      };

      const result = registerForEventSchema?.safeParse(invalidRegistration);
      expect(result?.success)?.toBe(false);
    });
  });

  describe("updateRegistrationSchema", () => {
    it("should validate status update", () => {
      const validUpdate = {
        status: RegistrationStatus?.REGISTERED,
      };

      const result = updateRegistrationSchema?.safeParse(validUpdate);
      expect(result?.success)?.toBe(true);
    });

    it("should reject invalid status", () => {
      const invalidUpdate = {
        status: "INVALID_STATUS",
      };

      const result = updateRegistrationSchema?.safeParse(invalidUpdate);
      expect(result?.success)?.toBe(false);
    });

    it("should accept all valid registration statuses", () => {
      const statuses = [
        RegistrationStatus?.REGISTERED,
        RegistrationStatus?.WAITLISTED,
        RegistrationStatus?.CANCELLED,
        RegistrationStatus?.ATTENDED,
      ];

      statuses?.forEach((status) => {
        const result = updateRegistrationSchema?.safeParse({ status });
        expect(result?.success)?.toBe(true);
      });
    });
  });
});
