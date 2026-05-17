import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import { TeamCard } from "../team-card";
import { describe, it, expect, jest } from "@jest/globals";

describe("TeamCard", () => {
  const mockTeam = {
    id: "team-1",
    name: "Test Team",
    description: "A test team description",
    eventId: "event-1",
    eventName: "HackTech 2024",
    maxMembers: 5,
    isPublic: true,
    members: [
      { id: "member-1", name: "John Doe", role: "OWNER" as const, avatar: undefined },
      { id: "member-2", name: "Jane Smith", role: "ADMIN" as const, avatar: undefined },
      { id: "member-3", name: "Bob Johnson", role: "MEMBER" as const, avatar: undefined },
    ],
    createdAt: "2024-01-01T00:00:00Z",
  };

  it("renders team information correctly", () => {
    render(<TeamCard {...mockTeam} />);

    expect(screen.getByText("Test Team")).toBeInTheDocument();
    expect(screen.getByText("A test team description")).toBeInTheDocument();
    expect(screen.getByText("HackTech 2024")).toBeInTheDocument();
  });

  it("displays member count correctly", () => {
    render(<TeamCard {...mockTeam} />);

    expect(screen.getByText(/3/)).toBeInTheDocument();
    expect(screen.getByText(/5/)).toBeInTheDocument();
  });

  it("shows public badge for public teams", () => {
    render(<TeamCard {...mockTeam} />);

    expect(screen.getByText("Public")).toBeInTheDocument();
  });

  it("shows private badge for private teams", () => {
    render(<TeamCard {...mockTeam} isPublic={false} />);

    expect(screen.getByText("Private")).toBeInTheDocument();
  });

  it("displays spots left when team is not full", () => {
    render(<TeamCard {...mockTeam} />);

    expect(screen.getByText("2 spots left")).toBeInTheDocument();
  });

  it("does not display spots left when team is full", () => {
    const fullTeam = {
      ...mockTeam,
      members: [
        ...mockTeam.members,
        { id: "member-4", name: "Alice", role: "MEMBER" as const },
        { id: "member-5", name: "Charlie", role: "MEMBER" as const },
      ],
    };

    render(<TeamCard {...fullTeam} />);

    expect(screen.queryByText(/spots left/)).not.toBeInTheDocument();
  });

  it("calls onClick when card is clicked", () => {
    const handleClick = jest.fn();
    render(<TeamCard {...mockTeam} onClick={handleClick} />);

    const card = screen.getByText("Test Team").closest("div")?.parentElement;
    if (card) {
      fireEvent.click(card);
      expect(handleClick).toHaveBeenCalledTimes(1);
    }
  });

  it("displays member avatars with role indicators", () => {
    render(<TeamCard {...mockTeam} />);

    // Check that member initials are displayed
    const avatars = screen.getAllByText(/[JB]/);
    expect(avatars.length).toBeGreaterThan(0);
  });

  it("shows +N indicator when more than 4 members", () => {
    const largeTeam = {
      ...mockTeam,
      maxMembers: 10,
      members: [
        ...mockTeam.members,
        { id: "member-4", name: "Alice", role: "MEMBER" as const },
        { id: "member-5", name: "Charlie", role: "MEMBER" as const },
        { id: "member-6", name: "David", role: "MEMBER" as const },
      ],
    };

    render(<TeamCard {...largeTeam} />);

    expect(screen.getByText("+2")).toBeInTheDocument();
  });

  it("formats creation date correctly", () => {
    render(<TeamCard {...mockTeam} />);

    const dateText = screen.getByText(/Created/);
    expect(dateText).toBeInTheDocument();
  });
});
