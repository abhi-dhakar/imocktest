import { requireAdmin } from "@/lib/session";
import { db } from "@/lib/db";
import BulkUploadClient from "@/components/admin/BulkUploadClient";

export const metadata = {
  title: "Bulk Upload Questions | Admin",
};

export default async function BulkUploadPage() {
  await requireAdmin();

  const exams = await db.exam.findMany({
    where: { isActive: true },
    orderBy: [{ category: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      icon: true,
      category: true,
    },
  });

  return <BulkUploadClient exams={exams} />;
}
