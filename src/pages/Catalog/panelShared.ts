import {
  fieldErrorsFromPublishError,
  formErrorFromPublishError,
} from '../../lib/catalogPublishErrors';
import type { useCatalogWorkspace } from './useCatalogWorkspace';

export type CatalogWorkspace = ReturnType<typeof useCatalogWorkspace>;

export interface DraftListProps {
  isDraft: true;
  selectedIndex: number | null;
  onAdd: () => void;
  onRequestDelete: (id: string, index: number, displayName: string) => void;
}

export function publishFieldErrors(workspace: CatalogWorkspace) {
  return fieldErrorsFromPublishError(
    workspace.publishCatalog.error,
    workspace.selectedIndex,
    workspace.selectedEntityId,
  );
}

export function publishFormError(workspace: CatalogWorkspace) {
  return formErrorFromPublishError(
    workspace.publishCatalog.error,
    workspace.selectedIndex,
    workspace.selectedEntityId,
  );
}

export function draftListProps(
  workspace: CatalogWorkspace,
): DraftListProps | Record<string, never> {
  return workspace.draft
    ? {
        isDraft: true,
        selectedIndex: workspace.selectedIndex,
        onAdd: workspace.handleRequestAdd,
        onRequestDelete: workspace.handleRequestDelete,
      }
    : {};
}
