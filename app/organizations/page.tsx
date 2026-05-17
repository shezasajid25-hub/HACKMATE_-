"use client";
import { useState, useEffect } from "react";
import Link from "next/link";

interface Organization {
  id: string;
  name: string;
  type: string;
  email: string;
  website?: string;
  description?: string;
  logo?: string;
  city?: string;
  country?: string;
  isVerified: boolean;
  createdAt: string;
  _count: {
    events: number;
  };
}

export default function OrganizationsPage() {
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const fetchOrganizations = async () => {
    try {
      const params = new URLSearchParams();
      if (searchTerm) params.append("search", searchTerm);
      if (typeFilter) params.append("type", typeFilter);

      const response = await fetch(`/api/organizations?${params}`);
      const data = await response.json();

      if (data.success) {
        setOrganizations(data.data);
      }
    } catch (error) {
      console.error("Error fetching organizations:", error);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchOrganizations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm, typeFilter]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0A0A1A] via-[#1a1a2e] to-[#0A0A1A] text-white">
      <div className="container mx-auto px-4 py-12">
        {/* Header */}
        <div className="mb-12">
          <h1 className="mb-4 bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-5xl font-bold text-transparent">
            Organizations & Colleges
          </h1>
          <p className="text-xl text-gray-400">
            Discover organizations hosting hackathons and tech events
          </p>
        </div>

        {/* Filters */}
        <div className="mb-8 flex flex-col gap-4 md:flex-row">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search organizations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-gray-500 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 focus:outline-none"
            />
          </div>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white focus:border-purple-500 focus:ring-1 focus:ring-purple-500 focus:outline-none"
          >
            <option value="">All Types</option>
            <option value="COLLEGE">College</option>
            <option value="UNIVERSITY">University</option>
            <option value="COMPANY">Company</option>
            <option value="COMMUNITY">Community</option>
            <option value="OTHER">Other</option>
          </select>
          <Link
            href="/organizations/create"
            className="rounded-xl bg-gradient-to-r from-purple-600 to-cyan-600 px-6 py-3 font-semibold whitespace-nowrap transition-all hover:shadow-lg hover:shadow-purple-500/50"
          >
            + Add Organization
          </Link>
        </div>

        {/* Organizations Grid */}
        {loading ? (
          <div className="py-12 text-center">
            <div className="inline-block h-12 w-12 animate-spin rounded-full border-t-2 border-b-2 border-purple-500"></div>
            <p className="mt-4 text-gray-400">Loading organizations...</p>
          </div>
        ) : organizations.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-xl text-gray-400">No organizations found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {organizations.map((org) => (
              <Link
                key={org.id}
                href={`/organizations/${org.id}`}
                className="group rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm transition-all hover:border-purple-500/50 hover:bg-white/10 hover:shadow-xl hover:shadow-purple-500/20"
              >
                <div className="mb-4 flex items-start gap-4">
                  {org.logo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={org.logo}
                      alt={org.name}
                      className="h-16 w-16 rounded-xl object-cover"
                    />
                  ) : (
                    <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 to-cyan-500 text-2xl font-bold">
                      {org.name.charAt(0)}
                    </div>
                  )}
                  <div className="flex-1">
                    <div className="mb-1 flex items-center gap-2">
                      <h3 className="text-xl font-semibold transition-colors group-hover:text-purple-400">
                        {org.name}
                      </h3>
                      {org.isVerified && (
                        <span className="text-cyan-400" title="Verified">
                          ✓
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-400">{org.type}</p>
                  </div>
                </div>

                {org.description && (
                  <p className="mb-4 line-clamp-2 text-sm text-gray-400">{org.description}</p>
                )}

                <div className="flex items-center justify-between text-sm">
                  <div className="text-gray-400">
                    {org.city && org.country && (
                      <span>
                        📍 {org.city}, {org.country}
                      </span>
                    )}
                  </div>
                  <div className="font-semibold text-purple-400">{org._count.events} Events</div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
