import "server-only";

import {
  listProviderDocumentsByProviderId,
  type ProviderDocumentRecord,
} from "@/lib/firebase/provider-documents";
import { getProviderByOwnerUid } from "@/lib/firebase/providers";
import {
  providerDocumentCategoryLabels,
  requiredProviderDocumentCategories,
  type RequiredProviderDocumentCategory,
} from "@/lib/validations/provider-document";

export function missingRequiredProviderCategories(
  documents: Pick<ProviderDocumentRecord, "category">[],
): RequiredProviderDocumentCategory[] {
  const present = new Set(documents.map((doc) => doc.category));
  return requiredProviderDocumentCategories.filter(
    (category) => !present.has(category),
  );
}

export function providerDocumentsComplete(
  documents: Pick<ProviderDocumentRecord, "category">[],
) {
  return missingRequiredProviderCategories(documents).length === 0;
}

export async function getContractorDocumentGate(ownerUid: string) {
  const provider = await getProviderByOwnerUid(ownerUid);
  if (!provider) {
    return {
      provider: null,
      documents: [] as ProviderDocumentRecord[],
      missing: [...requiredProviderDocumentCategories],
      complete: false,
      missingLabels: requiredProviderDocumentCategories.map(
        (category) => providerDocumentCategoryLabels[category],
      ),
    };
  }

  const documents = await listProviderDocumentsByProviderId(provider.id);
  const missing = missingRequiredProviderCategories(documents);

  return {
    provider,
    documents,
    missing,
    complete: missing.length === 0,
    missingLabels: missing.map(
      (category) => providerDocumentCategoryLabels[category],
    ),
  };
}
