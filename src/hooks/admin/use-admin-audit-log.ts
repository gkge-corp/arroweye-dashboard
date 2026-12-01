import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getAdminAuditLog } from "@/services/api/admin";

const PAGE_SIZE = 20;

/** Audit entries for one record, or every admin change when no entity is given. */
export function useAdminAuditLog(entity?: string, entityId?: string | number) {
  const [page, setPage] = useState(1);
  const params = {
    entity,
    entity_id: entityId === undefined ? undefined : String(entityId),
    page,
    page_size: PAGE_SIZE,
  };

  const query = useQuery({
    queryKey: ["admin", "audit-log", params],
    queryFn: () => getAdminAuditLog(params),
    placeholderData: keepPreviousData,
  });

  return { data: query.data, isLoading: query.isLoading, page, setPage };
}
