import { PrismaClient } from "@prisma/client";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import dotenv from "dotenv";
import path from "path";
import { randomUUID } from "crypto";

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

const connectionString = process.env.DATABASE_URL!;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("-------- Adding test data --------");

  const testUser = await prisma.users.findFirst({
    where: { email: "admin@nextcrm.local" },
  });

  if (!testUser) {
    console.error("Test user not found");
    return;
  }

  console.log(`Test user ID: ${testUser.id}`);

  const leadSources = await prisma.crm_Lead_Sources.findMany();
  const leadStatuses = await prisma.crm_Lead_Statuses.findMany();
  const leadTypes = await prisma.crm_Lead_Types.findMany();

  console.log(`Lead Sources: ${leadSources.length}`);
  console.log(`Lead Statuses: ${leadStatuses.length}`);
  console.log(`Lead Types: ${leadTypes.length}`);

  const existingLeads = await prisma.crm_Leads.findMany();
  if (existingLeads.length > 0) {
    console.log(`Existing leads found: ${existingLeads.length}, skipping lead creation`);
  } else {
    const testLeads = [
      {
        firstName: "John",
        lastName: "Smith",
        company: "Acme Corporation",
        email: "john.smith@acme.com",
        phone: "+1-555-0101",
        description: "Interested in enterprise solutions",
      },
      {
        firstName: "Sarah",
        lastName: "Johnson",
        company: "TechStart Inc",
        email: "sarah.j@techstart.io",
        phone: "+1-555-0102",
        description: "Looking for CRM integration",
      },
      {
        firstName: "Michael",
        lastName: "Williams",
        company: "Global Systems",
        email: "mwilliams@globalsys.com",
        phone: "+1-555-0103",
        description: "Need migration assistance",
      },
      {
        firstName: "Emily",
        lastName: "Brown",
        company: "Acme Corporation",
        email: "emily.brown@acme.com",
        phone: "+1-555-0104",
        description: "Follow up from meeting",
      },
      {
        firstName: "David",
        lastName: "Davis",
        company: "Innovation Labs",
        email: "ddavis@innovationlabs.com",
        phone: "+1-555-0105",
        description: "New project inquiry",
      },
    ];

    for (let i = 0; i < testLeads.length; i++) {
      const lead = testLeads[i];
      await prisma.crm_Leads.create({
        data: {
          id: randomUUID(),
          firstName: lead.firstName,
          lastName: lead.lastName,
          company: lead.company,
          email: lead.email,
          phone: lead.phone,
          description: lead.description,
          assigned_to: testUser.id,
          lead_source_id: leadSources[i % leadSources.length]?.id,
          lead_status_id: leadStatuses[i % leadStatuses.length]?.id,
          lead_type_id: leadTypes[i % leadTypes.length]?.id,
          v: 0,
        },
      });
      console.log(`Created Lead: ${lead.firstName} ${lead.lastName} (${lead.company})`);
    }
  }

  const existingAccounts = await prisma.crm_Accounts.findMany();
  if (existingAccounts.length > 0) {
    console.log(`Existing accounts found: ${existingAccounts.length}, skipping account creation`);
  } else {
    const testAccounts = [
      {
        name: "Acme Corporation",
        email: "info@acme.com",
        phone: "+1-555-1001",
        website: "https://acme.com",
        description: "Global manufacturing company",
        employees: "500-1000",
      },
      {
        name: "TechStart Inc",
        email: "contact@techstart.io",
        phone: "+1-555-1002",
        website: "https://techstart.io",
        description: "Startup technology company",
        employees: "50-100",
      },
      {
        name: "Global Systems",
        email: "support@globalsys.com",
        phone: "+1-555-1003",
        website: "https://globalsys.com",
        description: "Enterprise software provider",
        employees: "1000+",
      },
      {
        name: "Innovation Labs",
        email: "hello@innovationlabs.com",
        phone: "+1-555-1004",
        website: "https://innovationlabs.com",
        description: "Research and development firm",
        employees: "100-500",
      },
    ];

    for (let i = 0; i < testAccounts.length; i++) {
      const account = testAccounts[i];
      await prisma.crm_Accounts.create({
        data: {
          id: randomUUID(),
          name: account.name,
          email: account.email,
          office_phone: account.phone,
          website: account.website,
          description: account.description,
          employees: account.employees,
          assigned_to: testUser.id,
          v: 0,
        },
      });
      console.log(`Created Account: ${account.name}`);
    }
  }

  console.log("-------- Test data added successfully --------");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
