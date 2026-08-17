/**
 * Compatibilidad temporal para los widgets pendientes de migración.
 * Los nuevos componentes usan directamente el registro tipado.
 */
export {
  DASHBOARD_WIDGET_REGISTRY as DASHBOARD_WIDGET_CATALOG,
  type DashboardWidgetDefinition,
} from '../dashboard-widgets/dashboard-widget.registry';
