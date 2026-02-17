import { Component, onWillStart } from "@odoo/owl";
import { browser } from "@web/core/browser/browser";
import { Dialog } from "@web/core/dialog/dialog";
import { _t } from "@web/core/l10n/translation";
import { rpc } from "@web/core/network/rpc";
import { registry } from "@web/core/registry";
import { sortBy } from "@web/core/utils/arrays";
import { useService } from "@web/core/utils/hooks";
import { session } from "@web/session";
import { SelectCreateDialog } from "@web/views/view_dialogs/select_create_dialog";

function runUnitTestsItem() {
    const href = "/web/tests?debug=assets";
    return {
        type: "item",
        description: _t("Run Unit Tests"),
        href,
        callback: () => browser.open(href),
        sequence: 450,
        section: "testing",
    };
}

export function openViewItem({ env }) {
    async function onSelected(records) {
        const views = await env.services.orm.searchRead(
            "ir.ui.view",
            [["id", "=", records[0]]],
            ["name", "model", "type"],
            { limit: 1 }
        );
        const view = views[0];
        env.services.action.doAction({
            type: "ir.actions.act_window",
            name: view.name,
            res_model: view.model,
            views: [[view.id, view.type]],
        });
    }

    return {
        type: "item",
        description: _t("Open View"),
        callback: () => {
            env.services.dialog.add(SelectCreateDialog, {
                resModel: "ir.ui.view",
                title: _t("Select a view"),
                multiSelect: false,
                domain: [
                    ["type", "!=", "qweb"],
                    ["type", "!=", "search"],
                ],
                onSelected,
            });
        },
        sequence: 540,
        section: "tools",
    };
}

class ClocReport extends Component {
    static components = { Dialog };
    static template = "web.ClocReport";
    static props = {
        close: Function,
    };
    setup() {
        this.action = useService("action");
        onWillStart(async () => {
            const data = await this.fetchCloc();
            this.records = this.sortRecords(data.records);
        });
    }

    sortRecords(records) {
        records = sortBy(records, "module");
        records = sortBy(records, "model");
        records = sortBy(records, "billable", "desc");
        return sortBy(records, "cloc_lines", "desc");
    }

    fetchCloc() {
        return rpc("/web/database/cloc");
    }

    viewRecord(record) {
        this.action.doAction({
            type: "ir.actions.act_window",
            views: [[false, "form"]],
            res_id: record.id,
            res_model: record.model,
            target: "new",
        });
    }
}

function clocReport({ env }) {
    if ((session.server_version || "").endsWith("+e")) {
        return {
            type: "item",
            description: "Count LoC",
            sequence: 541,
            section: "tools",
            callback: () => {
                env.services.dialog.add(ClocReport, {});
            },
        };
    }
}

registry
    .category("debug")
    .category("default")
    .add("runUnitTestsItem", runUnitTestsItem)
    .add("openViewItem", openViewItem)
    .add("clocReport", clocReport);
