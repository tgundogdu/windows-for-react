import {
  CompassIcon,
  NotebookPenIcon,
  PackageIcon,
  TrashIcon,
  UserRoundIcon,
} from "lucide-react";
import { createWebWindows, defineWebWindowRegistry } from "react-web-windows";
import { tr } from "react-web-windows/locales/tr";
import { ConfirmDeleteWindow } from "@/windows/confirm-delete-window";
import { CustomerWindow } from "@/windows/customer-window";
import { NotesWindow } from "@/windows/notes-window";
import { OrderWindow } from "@/windows/order-window";
import { RouteInspector } from "@/windows/route-inspector";

const registry = defineWebWindowRegistry({
  customer: {
    component: CustomerWindow,
    title: "Müşteri",
    icon: UserRoundIcon,
    defaults: { width: 380, height: 360 },
  },
  order: {
    component: OrderWindow,
    title: "Sipariş",
    icon: PackageIcon,
    defaults: { width: 340, height: 300 },
  },
  notes: {
    component: NotesWindow,
    title: "Notlar",
    icon: NotebookPenIcon,
    defaults: { width: 360, height: 300 },
  },
  "confirm-delete": {
    component: ConfirmDeleteWindow,
    title: "Silme onayı",
    icon: TrashIcon,
    // Modal = overlay behind the window; centered, fixed size, not in the dock.
    defaults: {
      modal: true,
      anchor: "center",
      width: 400,
      height: 190,
      resizable: false,
      maximizable: false,
      showInDock: false,
      closeOnBackdropClick: true,
      animation: "pop",
    },
  },
  "route-inspector": {
    component: RouteInspector,
    title: "Route",
    icon: CompassIcon,
    defaults: {
      anchor: "bottom-right",
      width: 280,
      height: 170,
      alwaysOnTop: true,
      maximizable: false,
    },
  },
});

/**
 * Created once at module level: the window state lives here, not in a page,
 * so open windows survive route changes.
 */
export const webWindows = createWebWindows({
  registry,
  layout: { placement: "cascade", gap: 12 },
  messages: tr,
});

// Unique ids: opening the same customer/order again focuses the existing window.
export const openCustomer = (customerId: string, title?: string) =>
  webWindows.openWindow(
    "customer",
    { customerId },
    { id: `customer-${customerId}`, title },
  );

export const openOrder = (orderId: string) =>
  webWindows.openWindow(
    "order",
    { orderId },
    { id: `order-${orderId}`, title: `Sipariş #${orderId}` },
  );

export const openNotes = () =>
  webWindows.openWindow("notes", {}, { id: "notes" });

export const openRouteInspector = () =>
  webWindows.openWindow("route-inspector", {}, { id: "route-inspector" });

/** Opens the modal confirmation and resolves to `true` only when the user clicks "Sil". */
export const confirmDelete = async (name: string) => {
  const handle = webWindows.openWindow(
    "confirm-delete",
    { name },
    { id: "confirm-delete" },
  );
  return (await handle.result) === true;
};
