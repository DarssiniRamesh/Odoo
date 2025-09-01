import { components } from "@odoo/o-spreadsheet";
import { patch } from "@web/core/utils/patch";

const { ChartDashboardMenu, Select } = components;

patch(ChartDashboardMenu.components, {
    Select,
});

patch(ChartDashboardMenu.prototype, {
    get granularityOptions() {
        return this.env.model.getters.getAvailableChartGranularities(this.props.chartId);
    },

    onGranularitySelected(ev) {
        this.env.model.dispatch("UPDATE_CHART_GRANULARITY", {
            chartId: this.props.chartId,
            granularity: ev.target.value,
        });
    },

    get regionOptions() {
        return this.env.model.getters
            .getAvailableChartRegions(this.props.chartId)
            .map((region) => ({
                label: region.label,
                value: region.id,
            }));
    },

    onRegionSelected(value) {
        this.env.model.dispatch("UPDATE_CHART_REGION", {
            chartId: this.props.chartId,
            region: value,
        });
    },
});
