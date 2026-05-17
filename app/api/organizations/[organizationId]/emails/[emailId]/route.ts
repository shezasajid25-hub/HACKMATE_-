import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import { formatErrorResponse, successResponse } from "@/lib/api-error";
import { rateLimiters } from "@/lib/rate-limit";

/**
 * DELETE /api/organizations/[organizationId]/emails/[emailId]
 * Delete a registered email
 */
export async function DELETE(request: NextRequest, context: { params?: unknown }) {
  return rateLimiters.write(async (request: NextRequest, context: { params?: unknown }) => {
    try {
      await requireAuth();
      const params = context?.params;
      const resolvedParams =
        params && typeof (params as { then?: () => void }).then === "function"
          ? await params
          : (params ?? {});
      const { organizationId, emailId } = resolvedParams as {
        organizationId?: string;
        emailId?: string;
      };

      // Verify the email belongs to this organization
      const email = await prisma.organizationEmail.findFirst({
        where: {
          id: emailId,
          organizationId,
        },
      });

      if (!email) {
        return formatErrorResponse(new Error("Email not found"));
      }

      await prisma.organizationEmail.delete({
        where: { id: emailId },
      });

      return successResponse({ message: "Email deleted successfully" });
    } catch (error) {
      return formatErrorResponse(error);
    }
  })(request, context);
}
