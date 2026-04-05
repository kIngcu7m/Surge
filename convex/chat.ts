import { action } from "./_generated/server";
import { v } from "convex/values";

export const sendMessage = action({
  args: {
    message: v.string(),
  },
  handler: async (_ctx, args) => {
    const message = args.message.toLowerCase();

    // Pricing keywords
    if (message.includes("pricing") || message.includes("cost") || message.includes("price")) {
      return {
        response:
          "We offer three plans to fit your needs:\n\n" +
          "**Starter - $99/month**\n" +
          "Perfect for small teams. Includes AI Earnings Auditor, basic reporting, and email support.\n\n" +
          "**Pro - $299/month**\n" +
          "For growing businesses. Adds Incident Ledger, Dispute Resolution Hub, priority support, and advanced analytics.\n\n" +
          "**Enterprise - Custom Pricing**\n" +
          "Full platform access with dedicated account manager, custom integrations, SLA guarantees, and on-premise options.\n\n" +
          "Would you like to schedule a demo to see which plan fits your workforce?",
      };
    }

    // Audit/earnings keywords
    if (message.includes("audit") || message.includes("earnings") || message.includes("pay")) {
      return {
        response:
          "Our **AI Earnings Auditor** automatically reviews every payment to your gig workers, ensuring accuracy and compliance.\n\n" +
          "Key features:\n" +
          "- Real-time pay verification against hours worked\n" +
          "- Automatic detection of underpayments and overpayments\n" +
          "- Compliance checks for minimum wage and overtime rules\n" +
          "- Detailed audit trails for every transaction\n\n" +
          "Companies using our Earnings Auditor have reduced payroll disputes by 73%. Would you like to see it in action?",
      };
    }

    // Dispute/incident keywords
    if (
      message.includes("dispute") ||
      message.includes("incident") ||
      message.includes("ledger") ||
      message.includes("resolution")
    ) {
      return {
        response:
          "We offer two powerful tools for managing workforce issues:\n\n" +
          "**Incident Ledger**\n" +
          "A tamper-proof record of all workplace incidents, safety reports, and compliance events. Every entry is timestamped and immutable for legal protection.\n\n" +
          "**Dispute Resolution Hub**\n" +
          "Streamlined workflow for handling worker disputes:\n" +
          "- Automated intake and categorization\n" +
          "- AI-suggested resolutions based on similar cases\n" +
          "- Built-in mediation tools and escalation paths\n" +
          "- Full documentation for compliance audits\n\n" +
          "Together, these tools help you resolve issues 60% faster while maintaining complete records. Want to learn more?",
      };
    }

    // Default response
    return {
      response:
        "Hi! I'm the Surge AI assistant. I can answer questions about our Earnings Auditor, Incident Ledger, Dispute Resolution, or Pricing. How can I help you protect your workforce today?",
    };
  },
});
