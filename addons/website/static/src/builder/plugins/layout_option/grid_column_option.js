import { BaseOptionComponent } from "@html_builder/core/utils";

export class GridColumnsOption extends BaseOptionComponent {
    static template = "website.GridColumnsOption";
    static selector = ".row:not(.s_col_no_resize).o_grid_mode > div";
}
