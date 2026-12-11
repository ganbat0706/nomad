import { ShieldAlert } from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";

/**
 * Permissions хүрэхгүй хуудасны нэг хэв маяг. Цэс нь аль хэдийн нуугддаг тул энэ нь
 * зөвхөн шууд холбоосоор орж ирсэн хүнд зориулагдсан — эцсийн шалгалтыг
 * backend хийнэ.
 */
export function PermissionDenied({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <>
      <PageHeader title={title} />
      <div className="panel">
        <EmptyState
          icon={ShieldAlert}
          title="No access"
          description={description}
        />
      </div>
    </>
  );
}
